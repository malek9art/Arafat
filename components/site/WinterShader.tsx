"use client";

import * as React from "react";

/* ------------------------------------------------------------------
   Winter Night Photography Tour — WebGL fragment shader background
   يدور حول شواخير الضوء الشاهقة في ليلة شتوية، مع:
   - سماء ليلية متدرجة + نجوم متألقة
   - بلدة ثلجية ظلّية ببيوت مغطّاة ومصابيح كهرمريّة
   - 7 أعمدة ضوئية (برتقالي صوديوم، أبيض بارد، أرجواني، تيل)
   - عمود شعلة يتبع المؤشر، وتوهّج الأعمدة القريبة منه
   - نسمة عند النقر/النقر تُحرّك الأعمدة وتزيد التألق
   - حركة تلقائية للشعلة بعد 2.5s خمول، وثلج متساقط
   يُلتزم بإعدادات تقليل الحركة (يرسم إطاراً واحداً) ويسقط إلى
   خطوط CSS عند غياب WebGL.
------------------------------------------------------------------ */

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

varying vec2 v_uv;

uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_torch;
uniform float u_torchOn;
uniform float u_gust;
uniform float u_spark;
uniform float u_reduced;
uniform float u_frameTime;

/* ---------- helpers ---------- */
float hash(vec2 p){
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.56);
  return fract(p.x * p.y);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i = 0; i < 5; i++){
    v += a * noise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

/* ---------- sky ---------- */
vec3 sky(vec2 uv, float time){
  vec3 horizon = vec3(0.055, 0.110, 0.212); // #0e1c36
  vec3 top    = vec3(0.012, 0.027, 0.071); // #030712
  vec3 c = mix(horizon, top, smoothstep(0.18, 0.85, uv.y));

  float s = 0.0;
  if(uv.y > 0.26){
    vec2 g = floor(uv * vec2(220.0, 120.0));
    float h = hash(g);
    if(h > 0.82){
      vec2 sp = g + vec2(hash(g + 1.3), hash(g + 7.7)) / vec2(220.0, 120.0);
      float d = distance(uv, sp);
      float sz = 0.0035 + 0.003 * hash(g + 3.1);
      float tw = 0.5 + 0.5 * sin(time * 2.5 + h * 40.0);
      s += smoothstep(sz, 0.0, d) * tw;
    }
    // بضع نجوم أكبر وأكثر سطوعاً
    vec2 g2 = floor(uv * vec2(40.0, 24.0));
    float h2 = hash(g2);
    if(h2 > 0.9){
      vec2 sp = g2 + vec2(hash(g2 + 2.0), hash(g2 + 5.0)) / vec2(40.0, 24.0);
      float d = distance(uv, sp);
      s += smoothstep(0.02, 0.0, d) * 0.8;
    }
  }
  return c + vec3(s);
}

/* ---------- snow field ---------- */
vec3 snowField(vec2 uv){
  float n = fbm(vec2(uv.x * 4.0, 0.0));
  float m = fbm(vec2(uv.x * 8.0, uv.y * 20.0));
  return mix(vec3(0.86, 0.90, 0.95), vec3(0.66, 0.73, 0.84), m * 0.6);
}

/* ---------- town silhouette (gabled houses) ---------- */
float town(vec2 uv, float baseY){
  float n = 7.0;
  float i = floor(uv.x * n);
  float fx = uv.x * n - i;
  float h = hash(vec2(i, 1.7));
  float halfW = 0.32;
  float bodyH = 0.05 + 0.045 * h;
  float roofH = 0.035 + 0.03 * hash(vec2(i, 4.2));

  float body = (abs(fx - 0.5) < halfW) && (uv.y > baseY) && (uv.y < baseY + bodyH) ? 1.0 : 0.0;

  float ry = baseY + bodyH;
  float rp = baseY + bodyH + roofH;
  float roof = 0.0;
  if(abs(fx - 0.5) < halfW){
    float t = 1.0 - abs(fx - 0.5) / halfW;
    roof = (uv.y < ry + t * roofH && uv.y > ry) ? 1.0 : 0.0;
  }
  return max(body, roof);
}

/* ---------- amber windows ---------- */
float windows(vec2 uv, float baseY){
  float n = 7.0;
  float i = floor(uv.x * n);
  float fx = uv.x * n - i;
  float h = hash(vec2(i, 1.7));
  float bodyH = 0.05 + 0.045 * h;
  float px = 0.5 + (hash(vec2(i, 2.0)) - 0.5) * 0.3;
  float py = baseY + bodyH * 0.45;
  float ww = 0.025;
  float d = length(vec2((fx - px) / ww, (uv.y - py) / (ww * 0.8)));
  return smoothstep(1.0, 0.2, d);
}

/* ---------- lamp palette ---------- */
vec3 lampColor(float i){
  float m = mod(i, 4.0);
  vec3 amber   = vec3(1.00, 0.66, 0.30);  // #ffa84d
  vec3 white   = vec3(0.85, 0.90, 1.00);  // بارد
  vec3 magenta = vec3(1.00, 0.40, 0.70);  // #ff66b3
  vec3 teal    = vec3(0.40, 0.92, 0.84);  // #66ebd6
  if(m < 0.5)   return amber;
  if(m < 1.5)   return white;
  if(m < 2.5)   return magenta;
  return teal;
}

/* ---------- light pillar ---------- */
vec3 pillar(vec2 uv, float bx, float by, vec3 col, float seed){
  float sway = sin(u_time * 5.0 + seed * 12.0) * u_gust * 0.018
             + sin(u_time * 1.7 + seed * 3.0) * 0.004;
  float dx = uv.x - bx - sway;
  float up = uv.y - by;
  if(up < -0.02) return vec3(0.0);

  float heightFade = exp(-max(up, 0.0) * 2.4);
  float core  = exp(-dx * dx * 900.0) * heightFade;
  float halo  = exp(-dx * dx * 120.0) * heightFade * 0.55;

  float n = fbm(vec2(dx * 28.0 + u_time * 0.4, up * 7.0 - u_time * 0.6 + seed));
  float shimmer = 0.75 + 0.55 * n;

  float sp = pow(hash(floor(vec2(dx * 38.0, up * 16.0) + seed * 5.0)), 18.0);
  sp *= heightFade * u_spark;

  float bright = (core * 0.95 + halo) * shimmer * (1.0 + u_gust) + sp * 0.9;
  return col * bright;
}

/* ---------- faint reflection in snow ---------- */
vec3 reflection(vec2 uv, float bx, float by, vec3 col, float seed){
  float dx = uv.x - bx;
  float down = by - uv.y;
  if(down <= 0.0) return vec3(0.0);
  float fade = exp(-down * 6.0);
  float core = exp(-dx * dx * 600.0) * fade;
  float halo = exp(-dx * dx * 80.0) * fade * 0.3;
  return col * (core * 0.4 + halo) * 0.5;
}

/* ---------- base glow at lamp ---------- */
vec3 baseGlow(vec2 uv, float bx, float by, vec3 col){
  float d = length(vec2((uv.x - bx) * 26.0, (uv.y - by) * 26.0));
  return col * exp(-d * d * 3.0) * 0.5;
}

/* ---------- falling snow ---------- */
float snowParticles(vec2 uvT, float time){
  vec2 p = uvT * vec2(70.0, 50.0) + vec2(0.0, time * 0.5);
  vec2 cell = floor(p);
  float h = hash(cell);
  vec2 fp = fract(p);
  vec2 pp = vec2(fract(h * 7.31), fract(h * 3.17));
  float d = distance(fp, pp);
  return smoothstep(0.06, 0.0, d) * (0.6 + 0.4 * sin(time * 3.0 + h * 20.0));
}

void main(){
  vec2 uv = v_uv;
  float time = u_reduced > 0.5 ? u_frameTime : u_time;

  // 1. sky
  vec3 col = sky(uv, time);

  // 2. snow field at the bottom (rolling)
  float snowTop = 0.20 + 0.02 * fbm(vec2(uv.x * 4.0, 0.0));
  float snowMask = smoothstep(snowTop, snowTop - 0.008, uv.y);
  col = mix(col, snowField(uv), snowMask);

  // 3. town silhouette
  float baseY = 0.20;
  float house = town(uv, baseY);
  if(house > 0.5){
    col = mix(col, vec3(0.02, 0.035, 0.07), 0.92);
  }

  // 4. amber windows (additive)
  col += vec3(1.0, 0.66, 0.30) * windows(uv, baseY) * 1.3;

  // 5. the seven lamps
  vec3 pillars = vec3(0.0);
  float lampY = 0.215;
  for(int i = 0; i < 7; i++){
    float fi = float(i);
    float bx = (fi + 0.5) / 7.0;
    vec3 pc = lampColor(fi);
    float d = abs(bx - u_torch.x);
    float torchBoost = exp(-d * d * 90.0) * u_torchOn * 1.6;
    vec3 p = pillar(uv, bx, lampY, pc, fi);
    p *= (1.0 + torchBoost);
    pillars += p;
    pillars += reflection(uv, bx, lampY, pc, fi);
    pillars += baseGlow(uv, bx, lampY, pc);
  }

  // 6. pointer torch (warm white)
  vec3 torchCol = vec3(1.0, 0.95, 0.82);
  float tbx = u_torch.x + sin(u_time * 3.0) * u_gust * 0.012;
  pillars += pillar(uv, tbx, lampY, torchCol, 99.0) * 1.5;
  pillars += reflection(uv, tbx, lampY, torchCol, 99.0) * 0.8;
  pillars += baseGlow(uv, tbx, lampY, torchCol) * 1.2;

  col += pillars;

  // 7. falling snow
  vec2 uvT = vec2(uv.x, 1.0 - uv.y);
  col += vec3(0.8, 0.85, 0.95) * snowParticles(uvT, time) * 0.8;

  // 8. dim behind the copy (centered radial)
  vec2 c = uv - vec2(0.5, 0.52);
  float dd = length(c);
  col *= mix(0.6, 1.0, smoothstep(0.75, 0.25, dd));

  // 9. gentle vignette
  col *= 0.82 + 0.18 * smoothstep(1.15, 0.35, length(uv - vec2(0.5, 0.5)));

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  src: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("[WinterShader] shader compile error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** خلفية CSS بديلة عند غياب WebGL — خطوط مائلة بلون ليل شتوي. */
function FallbackStripes() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#030712]">
      <div
        className="absolute inset-0 animate-[stripe-pan_14s_linear_infinite]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, #030712 0px, #030712 44px, #0e1c36 44px, #0e1c36 88px)",
        }}
      />
      {/* توهّجات عمودية تذكّر بشواخير الضوء */}
      <div
        className="absolute inset-x-0 bottom-0 h-[55%]"
        style={{
          background:
            "radial-gradient(40% 100% at 14% 100%, rgba(255,168,77,0.30), transparent 70%)," +
            "radial-gradient(34% 100% at 42% 100%, rgba(102,235,214,0.22), transparent 70%)," +
            "radial-gradient(40% 100% at 70% 100%, rgba(255,102,179,0.22), transparent 70%)," +
            "radial-gradient(34% 100% at 88% 100%, rgba(255,168,77,0.26), transparent 70%)",
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-[45%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(3,7,18,0.85), rgba(3,7,18,0.15) 70%, transparent)",
        }}
      />
    </div>
  );
}

export function WinterShader() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [webglOk, setWebglOk] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const gl = (canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      premultipliedAlpha: false,
      failIfMajorPerformanceCaveat: false,
    }) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null)) as
      WebGLRenderingContext | null;

    if (!gl) {
      setWebglOk(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setWebglOk(false);
      return;
    }

    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("[WinterShader] program link error:", gl.getProgramInfoLog(program));
      setWebglOk(false);
      return;
    }
    gl.useProgram(program);

    // full-screen triangle
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const U = {
      res: gl.getUniformLocation(program, "u_res"),
      time: gl.getUniformLocation(program, "u_time"),
      torch: gl.getUniformLocation(program, "u_torch"),
      torchOn: gl.getUniformLocation(program, "u_torchOn"),
      gust: gl.getUniformLocation(program, "u_gust"),
      spark: gl.getUniformLocation(program, "u_spark"),
      reduced: gl.getUniformLocation(program, "u_reduced"),
      frameTime: gl.getUniformLocation(program, "u_frameTime"),
    };

    const RESOLUTION = 0.6; // 60% resolution
    const resize = () => {
      const w = Math.max(2, Math.floor(canvas.clientWidth * RESOLUTION));
      const h = Math.max(2, Math.floor(canvas.clientHeight * RESOLUTION));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // interaction state
    let startTime = performance.now();
    let lastPointer = 0;
    let gustStart = -1;
    let pointerX = 0.5;
    let raf = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      lastPointer = performance.now();
    };
    const onPointerDown = () => {
      gustStart = performance.now();
    };

    if (!reduceMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
    }

    const renderFrame = (t: number) => {
      const time = (t - startTime) / 1000;

      // gust decay over 1.6s, sparkle doubles during gust
      let gust = 0;
      if (gustStart >= 0) {
        gust = Math.max(0, 1 - (t - gustStart) / 1600);
        if (gust <= 0) gustStart = -1;
      }
      const spark = 1 + gust;

      // idle wander after 2.5s
      const idle = (t - lastPointer) > 2500;
      const torchX = idle
        ? 0.5 + 0.28 * Math.sin(time * 0.35)
        : pointerX;
      const torchOn = 1.0;

      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.time, time);
      gl.uniform2f(U.torch, torchX, 0.215);
      gl.uniform1f(U.torchOn, torchOn);
      gl.uniform1f(U.gust, gust);
      gl.uniform1f(U.spark, spark);
      gl.uniform1f(U.reduced, 0);
      gl.uniform1f(U.frameTime, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      raf = requestAnimationFrame(renderFrame);
    };

    setWebglOk(true);

    if (reduceMotion) {
      // single static frame
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.time, 2.5);
      gl.uniform2f(U.torch, 0.5, 0.215);
      gl.uniform1f(U.torchOn, 1.0);
      gl.uniform1f(U.gust, 0);
      gl.uniform1f(U.spark, 1);
      gl.uniform1f(U.reduced, 1);
      gl.uniform1f(U.frameTime, 2.5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      lastPointer = performance.now();
      raf = requestAnimationFrame(renderFrame);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  // يُرسَم الـ canvas دائماً ليتاح ref للـ effect في التشغيل الأولي،
  // ويُستبدل بالإسقاط CSS فقط عند تعذّر WebGL فعليًا.
  if (webglOk === false) {
    return <FallbackStripes />;
  }
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
