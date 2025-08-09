/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['zustand']
  },
  // Allow service worker in /public
  output: 'standalone'
};

export default nextConfig;
