import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "*.ngrok-free.dev",
    "*.ngrok-free.app",
    "*.ngrok.dev",
    "*.ngrok.app",
    "*.ngrok.io",
  ],
};

export default nextConfig;
