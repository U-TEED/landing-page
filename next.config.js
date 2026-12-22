/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      // 글꼴은 버전 이름 폴더(public/fonts/pretendard-1.3.9)에 있어 내용이 바뀌지 않는다. 버전을 올리면 폴더 이름을 바꾼다
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
}

module.exports = nextConfig
