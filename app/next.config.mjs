/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  // Self-contained server bundle for VPS deploys (run .next/standalone/server.js)
  output: "standalone",
};

export default nextConfig;
