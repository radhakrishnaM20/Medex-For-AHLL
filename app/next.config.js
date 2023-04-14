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
  images: {
    domains: [
      "https://blob.play.medeintegra.dev/",
      "blob.play.medeintegra.dev",
    ],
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
