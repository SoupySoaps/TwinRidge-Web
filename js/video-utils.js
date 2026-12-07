/* ===== TwinRidge — video helpers =====
 * Shared by videos.html, admin.html and the import endpoint (functions/api/admin/import.js).
 *
 * Videos are managed on the admin page (/admin). Until the first video is saved there,
 * the Videos page keeps reading the published Google Sheet below.
 */

export const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQeU08atWsiNjSFHtponrpymmgGhrjqelk_q9eDgsHLlJj727jstyllBqrQICcokW6wOrWLtTVqr6Ql/pub?gid=273016419&single=true&output=csv';

// CSV parser (handles quoted fields with commas/newlines)
export function parseCSV(text) {
  const rows = [];
  let row = []; let field = ''; let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { inQuotes = false; }
      else { field += c; }
    } else {
      if (c === '"') { inQuotes = true; }
      else if (c === ',') { row.push(field.trim()); field = ''; }
      else if (c === '\n' || (c === '\r' && text[i + 1] === '\n')) {
        row.push(field.trim()); field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
        if (c === '\r') i++;
      } else { field += c; }
    }
  }
  row.push(field.trim());
  if (row.length > 1 || row[0] !== '') rows.push(row);
  return rows;
}

// Reads the published sheet into the same shape the admin API returns.
export async function loadSheetVideos() {
  const res = await fetch(SHEET_CSV_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = parseCSV(await res.text());
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.toLowerCase().trim());
  const get = (r, name) => { const i = headers.indexOf(name); return i >= 0 ? r[i] || '' : ''; };
  return rows.slice(1)
    .filter(r => get(r, 'title'))
    .map(r => ({
      title: get(r, 'title'),
      description: get(r, 'description'),
      tag: get(r, 'tag'),
      url: get(r, 'embed') || get(r, 'link'),
      thumbnail: get(r, 'thumbnail'),
    }));
}

// YouTube / Vimeo link → embeddable player URL ('' if the link can't be embedded)
export function toEmbedURL(url) {
  if (!url) return '';
  if (/youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\//.test(url)) return url;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return '';
}

// YouTube thumbnail for a link ('' for other sites)
export function ytThumbnail(url) {
  const m = (url || '').match(/(?:youtube\.com\/(?:embed\/|watch\?(?:.*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : '';
}

export function escapeHTML(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Only allow http(s) links into href/src attributes
export function safeURL(url) {
  return /^https?:\/\//i.test(url || '') ? url : '#';
}
