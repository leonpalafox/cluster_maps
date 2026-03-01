/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow large files in public directory
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
    };
    return config;
  },
};

module.exports = nextConfig;
