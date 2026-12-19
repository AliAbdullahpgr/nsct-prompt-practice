import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the dev server be opened at 127.0.0.1 as well as localhost. Has no effect in production.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
