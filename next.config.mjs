/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    // Videos/covers in public/media never change under the same name, so let browsers and the CDN keep them.
    return [{ source: '/media/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
};
export default nextConfig;
