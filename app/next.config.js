/** @type {import('next').NextConfig} */

const imageHost = process.env.NEXT_PUBLIC_BLOB_URI ? new URL(process.env.NEXT_PUBLIC_BLOB_URI) : "";
module.exports = {
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  reactStrictMode: true,
  experimental: {
    outputStandalone: true,
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: ['@svgr/webpack'],
    })

    return config
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: imageHost.hostname, // or the exact one
      },
    ],
    domains: [
      "https://blob.play.medeintegra.dev/",
      process.env.NEXT_PUBLIC_BLOB_URI,
      imageHost?.hostname,
      "blob.play.medeintegra.dev",
    ],
    dangerouslyAllowSVG: true,
    rewrites: async () => [
      {
        source: "/public/invoice.html",
        destination: "/pages/api/invoice.js",
      },
    ],
  },
  compiler:{
    removeConsole:true
  }
};
