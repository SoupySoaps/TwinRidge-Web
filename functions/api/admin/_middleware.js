// Guards every /api/admin/* route: you must be signed in, except to sign in.
import { isSignedIn } from '../../_lib/auth.js';
import { json } from '../../_lib/store.js';

export async function onRequest({ request, env, next }) {
  const path = new URL(request.url).pathname;
  if (path === '/api/admin/login') return next();

  if (!env.ADMIN_PASSWORD) {
    return json({ error: 'Admin is not set up yet. Add the ADMIN_PASSWORD secret in Cloudflare Pages settings.' }, 503);
  }
  if (!(await isSignedIn(request, env))) return json({ error: 'Please sign in.' }, 401);

  // Changes must come as JSON from this site (blocks cross-site form posts).
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const type = request.headers.get('Content-Type') || '';
    const origin = request.headers.get('Origin');
    if (!type.includes('application/json')) return json({ error: 'Expected JSON.' }, 415);
    if (origin && origin !== new URL(request.url).origin) return json({ error: 'Forbidden.' }, 403);
  }
  return next();
}
