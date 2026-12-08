import type { Item, MediaItem } from './types';

/**
 * Videos stored with the site itself (public/media), served by Vercel.
 * Used while the old Cloudinary account is closed. Newest first.
 */
const LIST: [file: string, title: string, date: string, ig: string, tags: string[]][] = [
  ['2026-11-08_diwali_red_glam', 'Diwali glam', '2026-11-08', 'DfdlMIuN9h6', ['fashion', 'saree']],
  ['2026-11-08_MG_car_style', 'Car showroom shoot', '2026-11-08', 'Dfdk2TWoQN2', ['lifestyle', 'product']],
  ['2026-11-04_black_dress', 'Black ensemble', '2026-11-04', 'DfUdV77Ijul', ['fashion', 'western']],
  ['2026-10-21_yellow_ethnic', 'Yellow ethnic', '2026-10-21', 'DewZf0UCxdm', ['fashion']],
  ['2026-07-30_saree_jewellery', 'Saree & jewellery', '2026-07-30', 'Dbatb6GCqUR', ['saree', 'jewellery']],
  ['2026-06-25_red_saree_sunglasses', 'Red saree, city style', '2026-06-25', 'DaAnvRPiElM', ['saree', 'fashion']],
  ['2026-04-26_coat_sunglasses', 'Coat & shades', '2026-04-26', 'DXmYzHkAmli', ['western', 'fashion']],
  ['2025-10-26_blue_gown_event', 'Event diaries', '2025-10-26', 'DQRu3sUkoC1', ['lifestyle']],
  ['2025-10-22_red_dress', 'Red dress', '2025-10-22', 'DQHPQjHEp_J', ['fashion']],
  ['2025-10-18_white_offshoulder_denim', 'White off-shoulder', '2025-10-18', 'DP9JMupCFSv', ['western', 'fashion']],
  ['2024-07-23_red_dupatta_bridal', 'Bridal red', '2024-07-23', 'C9wz_SuvmYU', ['fashion']],
  ['2024-04-30_sunglasses_closeup', 'White & denim', '2024-04-30', 'C6YwvVIv-OV', ['western', 'lifestyle']],
  ['2024-04-14_kasavu_saree_flowers', 'Kasavu saree', '2024-04-14', 'C5uiNCDvwTd', ['saree']],
  ['2023-12-04_red_closeup_portrait', 'Red saree close-up', '2023-12-04', 'C0bvm_qPGnU', ['saree', 'beauty']],
];

const media = (file: string): MediaItem => ({ url: `/media/${file}.mp4`, kind: 'video', poster: `/media/${file}.jpg` });

export const LOCAL_ITEMS: Item[] = LIST.map(([file, title, date, ig, tags], n) => ({
  id: `local-${file}`,
  type: 'reel',
  title,
  slug: `reel-${file.toLowerCase().replace(/_/g, '-')}`,
  brand: null,
  brand_logo: null,
  tags,
  description: null,
  role: null,
  deliverables: null,
  concept: null,
  created_what: null,
  results: null,
  media: [media(file)],
  instagram_url: `https://www.instagram.com/reel/${ig}/`,
  trending: n < 6,
  status: 'published',
  published_at: `${date}T12:00:00.000Z`,
}));

export const LOCAL_HERO = media('2026-10-21_yellow_ethnic');
export const LOCAL_PORTRAIT: MediaItem = { url: '/media/portrait.jpg', kind: 'image' };
