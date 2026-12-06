import type { Metadata } from 'next';
import { loadLinks } from '@/lib/thinking-space-content';
import Links from '../links';
import { pageMetadata } from '../metadata';

export const metadata: Metadata = pageMetadata('Links', 'Links worth returning to.');

export default async function LinksPage() {
  return <Links links={await loadLinks()} />;
}
