import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Huy hiệu Next.js khi chạy dev: để góc trên phải cho khỏi che nút loa
  devIndicators: { position: "top-right" },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "www.mohinhviet.com.vn",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.mohinhviet.com.vn",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
