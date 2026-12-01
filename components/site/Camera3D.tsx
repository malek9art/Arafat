"use client";

import * as React from "react";
import { Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  ContactShadows,
  Float,
  Html,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";

const MODEL_URL = "/models/camera.glb";

/** كشف إعداد "تقليل الحركة" لدى المستخدم. */
function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** نموذج الكاميرا المحمّل من GLB، مع دوران تلقائي ورفع خفيف. */
function CameraModel({ reduced }: { reduced: boolean }) {
  const { scene } = useGLTF(MODEL_URL);
  const spin = React.useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    // دوران تدريجي حول المحور الرأسي (يُلغى عند تقليل الحركة)
    if (spin.current && !reduced) {
      spin.current.rotation.y += delta * 0.28;
    }
  });

  return (
    <group ref={spin} rotation={[0.12, 0, 0.12]}>
      <group scale={20} position={[0, 0.15, 0]}>
        <primitive object={scene} dispose={null} />
      </group>
    </group>
  );
}

/** مؤشر تحميل بسيط داخل مساحة Canvas. */
function LoadingIndicator() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3">
        <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ffa84d]/30" />
          <span className="relative h-4 w-4 animate-spin rounded-full border-2 border-[#ffa84d]/30 border-t-[#ffa84d]" />
        </span>
        <span className="text-[10px] uppercase tracking-[0.3em] text-white/40">
          loading camera
        </span>
      </div>
    </Html>
  );
}

/**
 * الكاميرا ثلاثية الأبعاد بأسلوب احترافي وعصري.
 * - إضاءة احترافية (ضوء أساسي + كهرمريّ + تيل + أرجواني كحواف).
 * - Environment لانعكاسات معدنية واقعية.
 * - دوران تلقائي + رفع خفيف (Float) + ظل تماس أرضي.
 * - قرص توهّج كهرمريّ ناعم أسفل الكاميرا.
 * - يُلغى التحريك عند تقليل الحركة، والخلفية شفافة لتظهر shader خلفها.
 */
export function Camera3D() {
  const reduced = useReducedMotion();

  return (
    <Canvas
      className="h-full w-full"
      dpr={[1, 2]}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      }}
      camera={{ position: [0, 0.3, 6.2], fov: 35 }}
      style={{ background: "transparent" }}
    >
      <Suspense fallback={<LoadingIndicator />}>
        {/* الإضاءة */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[5, 7, 5]}
          intensity={1.4}
          color="#fff4e0"
        />
        <directionalLight
          position={[-6, 2, -3]}
          intensity={0.55}
          color="#9fd8ff"
        />
        <pointLight
          position={[-3.5, 1.5, 3]}
          intensity={8}
          color="#ffa84d"
          distance={14}
          decay={2}
        />
        <pointLight
          position={[4, -1, 2.5]}
          intensity={5}
          color="#ff66b3"
          distance={11}
          decay={2}
        />
        <pointLight
          position={[2, 3, -2]}
          intensity={5}
          color="#66ebd6"
          distance={12}
          decay={2}
        />

        {/* الكاميرا برفع خفيف ودوران (أو ثابت عند تقليل الحركة) */}
        {reduced ? (
          <CameraModel reduced={reduced} />
        ) : (
          <Float
            speed={2}
            rotationIntensity={0.15}
            floatIntensity={0.6}
            floatingRange={[-0.12, 0.12]}
          >
            <CameraModel reduced={reduced} />
          </Float>
        )}

        {/* قرص توهّج كهرمريّ ناعم */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.0, 0]}>
          <circleGeometry args={[2.4, 64]} />
          <meshBasicMaterial
            color="#ffa84d"
            transparent
            opacity={0.1}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.98, 0]}>
          <circleGeometry args={[1.3, 64]} />
          <meshBasicMaterial
            color="#66ebd6"
            transparent
            opacity={0.08}
            depthWrite={false}
          />
        </mesh>

        {/* ظل تماس أرضي لتثبيت الكاميرا بصريًا */}
        <ContactShadows
          position={[0, -0.95, 0]}
          opacity={0.45}
          scale={10}
          blur={2.4}
          far={4.2}
          color="#030712"
        />

        {/* انعكاسات معدنية واقعية */}
        <Environment preset="city" />
      </Suspense>
    </Canvas>
  );
}
