/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    API_URL: process.env.NEXT_PUBLIC_API_URL,
    API_BASE_PATH: process.env.NEXT_PUBLIC_API_BASE_PATH,
  },
}

module.exports = nextConfig
