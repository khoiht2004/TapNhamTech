import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  images: {
    // Ảnh sản phẩm (dữ liệu seed lấy từ CellphoneS)
    remotePatterns: [{ protocol: "https", hostname: "cdn2.cellphones.com.vn" }],
  },
  partialPrefetching: true,
  reactCompiler: true,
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
