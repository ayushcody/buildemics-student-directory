module.exports = {
  reactStrictMode: true,
  experimental: { serverComponentsExternalPackages: ["unpdf"] },
  // Serve the llms.txt convention paths from route handlers.
  async rewrites() {
    return [
      { source: "/llms.txt", destination: "/api/llms" },
      { source: "/llms-full.txt", destination: "/api/llms-full" },
    ];
  },
};
