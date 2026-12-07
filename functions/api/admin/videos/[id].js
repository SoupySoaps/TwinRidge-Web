// PUT    /api/admin/videos/:id — edit a video.
// DELETE /api/admin/videos/:id — move it to the trash.
// DELETE /api/admin/videos/:id?forever=1 — remove it for good (only from the trash).
import { hasStore, readAll, writeAll, cleanInput, json, notConfigured } from '../../../_lib/store.js';

export async function onRequestPut({ request, env, params }) {
  if (!hasStore(env)) return notConfigured();
  const { video, error } = cleanInput(await request.json().catch(() => null));
  if (error) return json({ error }, 400);
  const list = (await readAll(env)) || [];
  const item = list.find(v => v.id === params.id);
  if (!item) return json({ error: 'Video not found.' }, 404);
  Object.assign(item, video, { updatedAt: new Date().toISOString() });
  await writeAll(env, list);
  return json({ video: item });
}

export async function onRequestDelete({ request, env, params }) {
  if (!hasStore(env)) return notConfigured();
  const forever = new URL(request.url).searchParams.get('forever') === '1';
  let list = (await readAll(env)) || [];
  const item = list.find(v => v.id === params.id);
  if (!item) return json({ error: 'Video not found.' }, 404);
  if (forever) {
    if (!item.deletedAt) return json({ error: 'Move the video to the trash first.' }, 400);
    list = list.filter(v => v.id !== params.id);
  } else {
    item.deletedAt = new Date().toISOString();
  }
  await writeAll(env, list);
  return json({ ok: true });
}
