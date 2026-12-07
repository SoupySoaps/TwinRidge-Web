/* ===== TwinRidge — Shared JS ===== */

/*
 * SOCIAL LINKS
 * Edit this list to change the social icons shown in the footer of every page
 * (and anywhere else a page has an element with data-socials).
 * Any network with an empty url ('') stays hidden until you fill it in.
 */
const SOCIALS = [
  { name: 'Facebook',  url: 'https://www.facebook.com/TwinRidgeMedia/' },
  { name: 'Instagram', url: '' }, // TODO: paste Instagram profile URL
  { name: 'YouTube',   url: '' }, // TODO: paste YouTube channel URL
  { name: 'TikTok',    url: '' }, // TODO: paste TikTok profile URL
];

const SOCIAL_ICONS = {
  Facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1z"/></svg>',
  Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
  YouTube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1L10 15.1z"/></svg>',
  TikTok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v2.7c-1.4.1-2.6-.3-3.9-1.1v5.9c0 3.6-2.6 5.9-5.8 5.7-3.4-.2-5.6-3.5-4.6-6.7.7-2.2 2.8-3.6 5.3-3.4v2.8c-.4-.1-.8-.1-1.2 0-1.2.3-1.9 1.4-1.6 2.6.3 1.1 1.4 1.8 2.5 1.6 1-.2 1.8-1.1 1.8-2.2V3h3.6z"/></svg>',
};

document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    // Close nav when a link is clicked (mobile)
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        toggle.classList.remove('open');
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Social links
  const active = SOCIALS.filter(s => s.url);
  document.querySelectorAll('[data-socials]').forEach(el => {
    el.innerHTML = active.map(s =>
      `<a class="social-link" href="${s.url}" target="_blank" rel="noopener" aria-label="TwinRidge on ${s.name}" title="${s.name}">${SOCIAL_ICONS[s.name] || s.name}</a>`
    ).join('');
  });

  // Keep the footer year current
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
});
