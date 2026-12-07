// POST /api/admin/login { password } — signs in.
// DELETE /api/admin/login — signs out.
import { makeSessionCookie, clearSessionCookie, safeEqual } from '../../_lib/auth.js';
import { json } from '../../_lib/store.js';

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) {
    return json({ error: 'Admin is not set up yet. Add the ADMIN_PASSWORD secret in Cloudflare Pages settings.' }, 503);
  }
  let body = {};
  try { body = await request.json(); } catch {}
  if (!(await safeEqual(body.password || '', env.ADMIN_PASSWORD))) {
    await new Promise(r => setTimeout(r, 1000)); // slow down password guessing
    return json({ error: 'That password is not right.' }, 401);
  }
  return json({ ok: true }, 200, { 'Set-Cookie': await makeSessionCookie(env) });
}

export async function onRequestDelete() {
  return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie() });
}
