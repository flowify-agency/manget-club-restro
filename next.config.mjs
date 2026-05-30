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
   allowedDevOrigins: ['ocean-overview-healing-trunk.trycloudflare.com',"increasingly-consoles-print-writers.trycloudflare.com",'concentrations-activated-faces-fire.trycloudflare.com'],
  // Suppress hydration warnings from browser extensions
  reactStrictMode: false,
};

export default nextConfig;
