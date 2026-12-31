import type { Metadata } from "next";
import { siteUrl } from "@/content/site";

export const siteName = "Focus Marketing Agency";

/**
 * What a page says about itself in search results and when its link is shared.
 * `image` is a 1200 by 630 picture in public/share. The headlines are part of the pictures,
 * so if one changes on the page its picture has to be made again.
 */
export function share({ title, description, image, alt }: { title?: string; description: string; image: string; alt: string }): Metadata {
  return {
    ...(title && { title }),
    description,
    // "./" is the page's own address. Left out until the site has one.
    ...(siteUrl && { alternates: { canonical: "./" } }),
    openGraph: {
      type: "website",
      siteName,
      locale: "en_US",
      ...(siteUrl && { url: "./" }),
      title: title ?? siteName,
      description,
      images: [{ url: `/share/${image}.jpg`, width: 1200, height: 630, type: "image/jpeg", alt }],
    },
    twitter: { card: "summary_large_image", title: title ?? siteName, description, images: [{ url: `/share/${image}.jpg`, alt }] },
  };
}
