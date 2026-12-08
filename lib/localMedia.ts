import type { ContentType, Item, MediaItem } from './types';
import list from './local-media.json';

/**
 * Videos and photos stored with the site itself (public/media), served by Vercel.
 * Edit lib/local-media.json to add more. The admin "Portfolio media" tab can hide any of them.
 */
export type LocalEntry = {
  id: string;
  kind: 'video' | 'photo';
  title: string;
  date: string;
  instagram: string;
  tags: string[];
  store: string;
  files: string[];
};

export const LOCAL_ENTRIES = list as LocalEntry[];

const toMedia = (e: LocalEntry): MediaItem[] =>
  e.kind === 'video'
    ? e.files.map((f) => ({ url: `/media/${f}`, kind: 'video' as const, poster: `/media/${f.replace(/\.mp4$/, '.jpg')}` }))
    : e.files.map((f) => ({ url: `/media/${f}`, kind: 'image' as const }));

export const LOCAL_ITEMS: Item[] = LOCAL_ENTRIES.map((e) => ({
  id: `local-${e.id}`,
  type: (e.kind === 'video' ? 'reel' : 'photo') as ContentType,
  title: e.title,
  slug: `${e.kind === 'video' ? 'reel' : 'shoot'}-${e.id.toLowerCase().replace(/_/g, '-')}`,
  brand: e.store || null,
  brand_logo: null,
  tags: e.tags,
  description: null,
  role: null,
  deliverables: null,
  concept: null,
  created_what: null,
  results: null,
  media: toMedia(e),
  instagram_url: e.instagram,
  // Textile / store promotions are the main focus, so they lead "Trending".
  trending: !!e.store || e.tags.includes('textile'),
  status: 'published',
  published_at: `${e.date}T12:00:00.000Z`,
}));

export const LOCAL_HERO: MediaItem = {
  url: '/media/2026-10-21_yellow_ethnic.mp4',
  kind: 'video',
  poster: '/media/2026-10-21_yellow_ethnic.jpg',
};
export const LOCAL_PORTRAIT: MediaItem = { url: '/media/portrait.jpg', kind: 'image' };
