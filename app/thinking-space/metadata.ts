import type { Metadata } from "next";
import { site } from "@/lib/content";

// The address, title, and description a page shows in a browser tab, in search results, and in link previews.
// The path is the page's address on the site, such as "/thinking-space/notes". Every page shares one preview picture.
export function pageMetadata(
  path: string,
  title: string,
  description?: string,
): Metadata {
  return {
    title: `${title} · ${site.name}`,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      type: "article",
      images: [site.preview],
    },
    twitter: { card: "summary", title, description, images: [site.preview] },
  };
}
