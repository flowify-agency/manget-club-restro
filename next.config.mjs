/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {},
  // Allow GLB and other static imports
  webpack(config) {
    config.module.rules.push({
      test: /\.(glb|gltf)$/,
      type: 'asset/resource',
    });
    return config;
  },
   allowedDevOrigins: ['187.127.164.186','mmagnetclubandrestro.com','quantity-departments-heaven-tvs.trycloudflare.com','wiring-operates-affair-server.trycloudflare.com'],
  // Suppress hydration warnings from browser extensions
  reactStrictMode: false,
};

export default nextConfig;
