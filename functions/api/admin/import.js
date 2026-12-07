// POST /api/admin/import — copy the videos from the published Google Sheet into admin storage.
// Used once, to move from the sheet to the admin page. Skips videos whose link is already saved,
// and rows with no valid link (reported as skipped).
import { hasStore, readAll, writeAll, cleanInput, json, notConfigured } from '../../_lib/store.js';
import { SHEET_CSV_URL, parseCSV } from '../../../js/video-utils.js';

export async function onRequestPost({ env }) {
  if (!hasStore(env)) return notConfigured();
  let res;
  try { res = await fetch(SHEET_CSV_URL); } catch (err) {
    return json({ error: `Couldn't reach the Google Sheet: ${err.message}` }, 502);
  }
  if (!res.ok) return json({ error: `Couldn't read the Google Sheet (HTTP ${res.status}).` }, 502);
  const rows = parseCSV(await res.text());
  const headers = (rows[0] || []).map(h => h.toLowerCase().trim());
  const col = name => headers.indexOf(name);
  const get = (r, name) => (col(name) >= 0 ? r[col(name)] || '' : '');

  const list = (await readAll(env)) || [];
  const known = new Set(list.map(v => v.url));
  let added = 0, skipped = 0;
  const now = new Date().toISOString();
  for (const r of rows.slice(1)) {
    const { video } = cleanInput({
      title: get(r, 'title'),
      description: get(r, 'description'),
      tag: get(r, 'tag'),
      url: get(r, 'embed') || get(r, 'link'),
      thumbnail: get(r, 'thumbnail'),
    });
    if (!video) { if (get(r, 'title')) skipped++; continue; }
    if (known.has(video.url)) continue;
    known.add(video.url);
    list.push({ id: crypto.randomUUID(), ...video, createdAt: now, deletedAt: null });
    added++;
  }
  await writeAll(env, list);
  return json({ added, skipped });
}
