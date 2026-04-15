import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    // Keeps Turbopack rooted in this app when a parent folder also has a lockfile
    root: process.cwd(),
  },
};

export default nextConfig;
