/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
   // Compact server bundle for Azure Static Web Apps (hybrid Next.js) and other Node hosts.
  output: "standalone",
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
