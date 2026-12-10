import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/api/ebooks/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
      {
        source: "/api/community/:path*/media",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ];
  },
  async redirects() {
    return [
      // Marketing legacy URLs
      { source: "/courses", destination: "/learn", permanent: false },
      { source: "/masterclass/raju-khatiwada", destination: "/ebooks/nepse-trading-guide", permanent: false },
      {
        source: "/ebooks/nepse-trading-community",
        destination: "/ebooks/nepse-trading-guide?type=community",
        permanent: false,
      },
      {
        source: "/ebooks/nepse-trading-community/:path*",
        destination: "/ebooks/nepse-trading-guide/:path*",
        permanent: false,
      },
      // Hard-block known public PDF URLs (defense in depth with middleware)
      {
        source: "/rajuimageandqr/e-book.pdf",
        destination: "/login",
        permanent: false,
      },
      {
        source: "/api/assets/e-book.pdf",
        destination: "/login",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
