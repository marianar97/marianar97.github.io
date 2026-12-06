import type { Metadata } from 'next';
import { site } from '@/lib/content';

// The title and description a page shows in a browser tab, in search results, and in link previews.
export function pageMetadata(title: string, description?: string): Metadata {
  return {
    title: `${title} · ${site.name}`,
    description,
    openGraph: { title, description, siteName: site.name, type: 'article' },
    twitter: { card: 'summary', title, description },
  };
}
