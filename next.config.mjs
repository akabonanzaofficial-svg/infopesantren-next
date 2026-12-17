/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: '/tentang.html', destination: '/tentang', permanent: true },
      { source: '/admin', destination: '/admin.html', permanent: false },
      { source: '/kontributor', destination: '/kontributor.html', permanent: false },
    ];
  },
};

export default nextConfig;
