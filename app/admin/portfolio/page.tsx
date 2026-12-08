'use client';
import { useEffect, useState } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import { createClient } from '@/lib/supabase/client';
import { LOCAL_ENTRIES, type LocalEntry } from '@/lib/localMedia';
import { refreshSite } from '../actions';

const thumb = (e: LocalEntry) => `/media/${e.kind === 'video' ? e.files[0].replace(/\.mp4$/, '.jpg') : e.files[0]}`;

/** Show or hide each of the site's own videos and photos on the public portfolio. */
export default function PortfolioMediaPage() {
  const sb = createClient();
  const [hidden, setHidden] = useState<string[] | null>(null);
  const [filter, setFilter] = useState<'all' | 'video' | 'photo' | 'hidden'>('all');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    const { data } = await sb.from('settings').select('data').eq('id', 1).maybeSingle();
    const d = (data?.data ?? {}) as { hiddenMedia?: string[] };
    return { data: d as Record<string, unknown>, hidden: d.hiddenMedia ?? [] };
  };

  useEffect(() => {
    load().then((r) => setHidden(r.hidden));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggle(id: string) {
    setBusy(id);
    setMsg('');
    // Re-read first so other site settings are never overwritten.
    const cur = await load();
    const next = cur.hidden.includes(id) ? cur.hidden.filter((x) => x !== id) : [...cur.hidden, id];
    const { error } = await sb.from('settings').upsert({ id: 1, data: { ...cur.data, hiddenMedia: next } });
    if (error) setMsg('Could not save: ' + error.message);
    else {
      setHidden(next);
      await refreshSite();
      setMsg(next.includes(id) ? 'Hidden from the site ✓' : 'Showing on the site ✓');
    }
    setBusy('');
  }

  if (!hidden) return (<><AdminNav /><p>Loading…</p></>);
  const list = LOCAL_ENTRIES.filter((e) =>
    filter === 'all' ? true : filter === 'hidden' ? hidden.includes(e.id) : e.kind === filter,
  );
  const count = (k: 'video' | 'photo') => LOCAL_ENTRIES.filter((e) => e.kind === k).length;

  return (
    <>
      <AdminNav />
      <p className="note">
        Videos and photos saved with the site. Tap <b>Hide</b> on anything you don&apos;t want on the portfolio; tap <b>Show</b> to bring it back.
        Changes appear on the site within a minute.
      </p>
      <div className="tabs" role="group" aria-label="Filter">
        {([['all', `All (${LOCAL_ENTRIES.length})`], ['video', `Videos (${count('video')})`], ['photo', `Photos (${count('photo')})`], ['hidden', `Hidden (${hidden.length})`]] as const).map(([k, l]) => (
          <button key={k} type="button" className={`tab${filter === k ? ' on' : ''}`} onClick={() => setFilter(k)}>{l}</button>
        ))}
      </div>
      {msg && <p className="note" role="status">{msg}</p>}
      <div className="pm-grid">
        {list.map((e) => {
          const off = hidden.includes(e.id);
          return (
            <div key={e.id} className={`pm-card${off ? ' off' : ''}`}>
              <div className="pm-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(e)} alt="" loading="lazy" />
                <span className="pm-kind">{e.kind === 'video' ? '▶ Video' : `Photo${e.files.length > 1 ? ` ×${e.files.length}` : ''}`}</span>
              </div>
              <b>{e.title}</b>
              <small>{e.date}{e.store ? ` · ${e.store}` : ''}</small>
              <button type="button" className={`btn sm${off ? ' pink' : ''}`} disabled={busy === e.id} onClick={() => toggle(e.id)}>
                {busy === e.id ? 'Saving…' : off ? 'Hidden — Show' : 'Showing — Hide'}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
