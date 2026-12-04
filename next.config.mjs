/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // الصور تُضغط في المتصفح وتُرفع واحدة لكل طلب؛ حد Vercel للطلب ~4.5MB
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
