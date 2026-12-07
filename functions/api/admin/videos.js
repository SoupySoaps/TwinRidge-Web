// GET  /api/admin/videos — every video, including the trash.
// POST /api/admin/videos — add a video (to the top of the list).
// PUT  /api/admin/videos { order: [ids] } — save a new display order.
import { hasStore, readAll, writeAll, cleanInput, purgeDate, json, notConfigured, TRASH_DAYS } from '../../_lib/store.js';

export async function onRequestGet({ env }) {
  if (!hasStore(env)) return notConfigured();
  const list = await readAll(env);
  return json({
    initialized: list !== null,
    trashDays: TRASH_DAYS,
    videos: (list || []).map(v => ({ ...v, purgeAt: purgeDate(v) })),
  });
}

export async function onRequestPost({ request, env }) {
  if (!hasStore(env)) return notConfigured();
  const { video, error } = cleanInput(await request.json().catch(() => null));
  if (error) return json({ error }, 400);
  const list = (await readAll(env)) || [];
  const item = { id: crypto.randomUUID(), ...video, createdAt: new Date().toISOString(), deletedAt: null };
  list.unshift(item);
  await writeAll(env, list);
  return json({ video: item }, 201);
}

export async function onRequestPut({ request, env }) {
  if (!hasStore(env)) return notConfigured();
  const body = await request.json().catch(() => null);
  const order = body && Array.isArray(body.order) ? body.order : null;
  if (!order) return json({ error: 'Missing order.' }, 400);
  const list = (await readAll(env)) || [];
  const rank = new Map(order.map((id, i) => [id, i]));
  list.sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity));
  await writeAll(env, list);
  return json({ ok: true });
}
