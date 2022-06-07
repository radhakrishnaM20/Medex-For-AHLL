/** @type {import('next').NextConfig} */
module.exports = {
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
};
