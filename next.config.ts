import type { NextConfig } from "next";

const config: NextConfig = {
  // `npm run dev` only: lets a phone on the same network open the site. Without this, no script on the page starts there.
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "10.*.*.*", "*.local"],
  // While working on the site, a picture saved over an old one shows up straight away.
  images: process.env.NODE_ENV === "development" ? { minimumCacheTTL: 0 } : {},
};

export default config;
