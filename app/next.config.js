/** @type {import('next').NextConfig} */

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
    domains: [
      "https://blob.play.medeintegra.dev/",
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
