import type { NextConfig } from "next";

const firebaseAuthOrigin = "https://mokjikimi.firebaseapp.com";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/__/auth/:path*",
          destination: `${firebaseAuthOrigin}/__/auth/:path*`,
        },
        {
          source: "/__/firebase/:path*",
          destination: `${firebaseAuthOrigin}/__/firebase/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
