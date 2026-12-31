import type { Metadata, Viewport } from "next";
import { Archivo, Sora } from "next/font/google";
import { siteUrl, theme } from "@/content/site";
import { share, siteName } from "@/lib/share";
import "./globals.css";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

export const metadata: Metadata = {
  ...share({
    description: "Focus Marketing makes your place the answer. We do the name, the website, the events, the posts and the photos.",
    image: "home",
    alt: "Where are we going tonight? A street with one bright venue on it.",
  }),
  title: { default: siteName, template: `%s | ${siteName}` },
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: { burgundy: "#860f31", blue: "#207de9", purple: "#a858e8" }[theme] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme={theme} data-scroll-behavior="smooth" className={`${sora.variable} ${archivo.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
