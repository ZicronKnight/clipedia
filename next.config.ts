import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // El túnel de Cloudflare llega con otro host; sin esto Next rechaza
  // los endpoints de desarrollo (HMR) y la hidratación puede fallar.
  allowedDevOrigins: ['*.trycloudflare.com'],
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
