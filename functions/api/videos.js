// GET /api/videos — public list of videos (trash excluded).
import { hasStore, readAll, json } from '../_lib/store.js';

export async function onRequestGet({ env }) {
  if (!hasStore(env)) return json({ source: 'sheet' });
  const list = await readAll(env);
  if (list === null) return json({ source: 'sheet' }); // nothing saved yet: keep using the Google Sheet
  const videos = list
    .filter(v => !v.deletedAt)
    .map(({ id, title, description, tag, url, thumbnail }) => ({ id, title, description, tag, url, thumbnail }));
  return json({ source: 'admin', videos }, 200, { 'Cache-Control': 'public, max-age=30' });
}
