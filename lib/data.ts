import { createClient as createPlain } from '@supabase/supabase-js';
import { DEFAULT_SETTINGS } from './defaults';
import type { Item, Settings } from './types';
import { LOCAL_HERO, LOCAL_ITEMS, LOCAL_PORTRAIT } from './localMedia';
import { isOldCloudinary } from './utils';

/** Drop items whose only media sits on the closed Cloudinary account, then add the site's own videos. */
function withLocal(items: Item[], tag: string | undefined, hidden: string[]): Item[] {
  const alive = items.filter((i) => !i.media.length || i.media.some((m) => !isOldCloudinary(m.url)));
  const shown = LOCAL_ITEMS.filter((i) => !hidden.includes(i.id.replace(/^local-/, '')));
  const local = tag ? shown.filter((i) => i.tags.includes(tag)) : shown;
  return [...alive, ...local].sort((a, b) => b.published_at.localeCompare(a.published_at));
}

const configured = () => !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const publicClient = () =>
  createPlain(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });

export async function getSettings(): Promise<Settings> {
  if (!configured()) return { ...DEFAULT_SETTINGS, hero: LOCAL_HERO, portrait: LOCAL_PORTRAIT };
  const { data } = await publicClient().from('settings').select('data').eq('id', 1).maybeSingle();
  const saved = (data?.data ?? {}) as Partial<Settings>;
  const merged = { ...DEFAULT_SETTINGS, ...saved };
  if (!merged.stats?.length) merged.stats = DEFAULT_SETTINGS.stats;
  if (!merged.hero || isOldCloudinary(merged.hero.url)) merged.hero = LOCAL_HERO;
  if (!merged.portrait || isOldCloudinary(merged.portrait.url)) merged.portrait = LOCAL_PORTRAIT;
  return merged;
}

export async function getItems(opts: { tag?: string } = {}): Promise<Item[]> {
  if (!configured()) return withLocal([], opts.tag, []);
  const hidden = (await getSettings()).hiddenMedia ?? [];
  let q = publicClient()
    .from('content')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .order('created_at', { ascending: false });
  if (opts.tag) q = q.contains('tags', [opts.tag]);
  const { data, error } = await q;
  if (error) console.error(error.message);
  return withLocal((data ?? []) as Item[], opts.tag, hidden);
}

export async function getItem(slug: string): Promise<Item | null> {
  const local = LOCAL_ITEMS.find((i) => i.slug === slug);
  if (local) return ((await getSettings()).hiddenMedia ?? []).includes(local.id.replace(/^local-/, '')) ? null : local;
  if (!configured()) return null;
  const { data } = await publicClient().from('content').select('*').eq('slug', slug).eq('status', 'published').maybeSingle();
  return (data as Item) ?? null;
}
