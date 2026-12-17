import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: "export",
  basePath: isProduction ? "/pass-kph" : "",
  assetPrefix: isProduction ? "/pass-kph/" : undefined,
  images: { unoptimized: true }
};

export default nextConfig;
