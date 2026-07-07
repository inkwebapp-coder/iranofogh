import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {
  ...(process.env.NODE_ENV === "production"
    ? {
        output: "standalone",
        outputFileTracingIncludes: {
          "/*": [
            "./node_modules/.prisma/client/**/*",
            "./prisma/**/*",
            "./src/data/**/*",
          ],
        },
      }
    : {}),
  reactStrictMode: false,
  images: {
    // Optimization ON (was disabled) — converts to AVIF/WebP and resizes.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    remotePatterns: [
      { protocol: "https", hostname: "iranofogh.site" },
      { protocol: "https", hostname: "www.projectorpoint.co.uk" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  allowedDevOrigins: ["*.space-z.ai", "*.z.ai"],
};

export default withNextIntl(nextConfig);
