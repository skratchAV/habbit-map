/**
 * Registers the service worker on a normal https host (Netlify, Vercel,
 * GitHub Pages, localhost). Inside a sandboxed frame, such as the Claude
 * artifact viewer, registration is refused; the app then simply works
 * without offline caching.
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD) return;
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  let inFrame = false;
  try { inFrame = window.self !== window.top; } catch { inFrame = true; }
  if (inFrame) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((e) => {
      console.info('Офлайн-режим недоступен здесь:', e?.message || e);
    });
  });
}
