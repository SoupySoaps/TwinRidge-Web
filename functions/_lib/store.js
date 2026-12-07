// Video storage in Cloudflare KV.
// All videos live under one KV key as a JSON array, in display order.
// A deleted video keeps its place in the list with a deletedAt time, so it can be
// restored; it is removed for good once it has been in the trash for TRASH_DAYS.

export const TRASH_DAYS = 14;
const KEY = 'videos';
const DAY_MS = 24 * 60 * 60 * 1000;

export function hasStore(env) {
  return Boolean(env && env.VIDEOS);
}

// Returns null if nothing has ever been saved (the site then falls back to the Google Sheet).
export async function readAll(env) {
  const raw = await env.VIDEOS.get(KEY);
  if (raw === null) return null;
  let list;
  try { list = JSON.parse(raw); } catch { list = []; }
  if (!Array.isArray(list)) list = [];
  const cutoff = Date.now() - TRASH_DAYS * DAY_MS;
  return list.filter(v => !v.deletedAt || Date.parse(v.deletedAt) > cutoff);
}

export async function writeAll(env, list) {
  await env.VIDEOS.put(KEY, JSON.stringify(list));
}

export function purgeDate(video) {
  if (!video.deletedAt) return null;
  return new Date(Date.parse(video.deletedAt) + TRASH_DAYS * DAY_MS).toISOString();
}

const LIMITS = { title: 200, description: 2000, tag: 60, url: 1000, thumbnail: 1000 };

function cleanUrl(value) {
  const s = String(value || '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
}

// Validates and normalises the editable fields. Returns { video } or { error }.
export function cleanInput(body) {
  if (!body || typeof body !== 'object') return { error: 'Missing video details.' };
  const v = {};
  for (const field of ['title', 'description', 'tag']) {
    v[field] = String(body[field] || '').trim().slice(0, LIMITS[field]);
  }
  if (!v.title) return { error: 'A title is required.' };
  const url = cleanUrl(body.url);
  if (!url) return { error: 'Add a valid video link (YouTube, Vimeo or any https link).' };
  const thumbnail = cleanUrl(body.thumbnail);
  if (thumbnail === null) return { error: 'The thumbnail must be a web link (https://…).' };
  v.url = url.slice(0, LIMITS.url);
  v.thumbnail = thumbnail.slice(0, LIMITS.thumbnail);
  return { video: v };
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });
}

export function notConfigured() {
  return json({ error: 'Video storage is not set up yet. Add the VIDEOS KV binding in Cloudflare Pages settings.' }, 503);
}
