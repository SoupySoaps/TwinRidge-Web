// POST /api/admin/videos/:id/restore — take a video out of the trash.
import { hasStore, readAll, writeAll, json, notConfigured } from '../../../../_lib/store.js';

export async function onRequestPost({ env, params }) {
  if (!hasStore(env)) return notConfigured();
  const list = (await readAll(env)) || [];
  const item = list.find(v => v.id === params.id);
  if (!item) return json({ error: 'That video is no longer in the trash.' }, 404);
  item.deletedAt = null;
  await writeAll(env, list);
  return json({ video: item });
}
