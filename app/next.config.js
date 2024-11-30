/** @type {import('next').NextConfig} */
module.exports = {
  eslint: {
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
  compiler: {
    removeConsole: true,
  },
  webpack(config, options) {
    // Add SVGR loader for SVG files
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });

    return config;
  },
};
