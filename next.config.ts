import type { NextConfig } from "next";

// Demo build: everything is client-side sample data, so Cache Components is off
// (kept hidden routes mounted, which fights drawers/dialogs in a mock-data demo).
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
