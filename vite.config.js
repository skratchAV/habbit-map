import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Emits sw.js next to index.html with the list of every built file,
 * so the whole app is cached on first visit and works offline.
 */
function serviceWorker() {
  return {
    name: 'habit-map-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const publicFiles = readdirSync(new URL('./public', import.meta.url));
      const files = [...new Set([...Object.keys(bundle), ...publicFiles, 'index.html'])]
        .filter((f) => !f.endsWith('.map') && f !== 'sw.js');
      const precache = ['./', ...files.map((f) => `./${f}`)];
      const version = createHash('sha256').update(files.sort().join('|')).digest('hex').slice(0, 10);
      const template = readFileSync(new URL('./src/sw/sw-template.js', import.meta.url), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: template
          .replace('__VERSION__', JSON.stringify(version))
          .replace('__PRECACHE__', JSON.stringify(precache, null, 2)),
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), serviceWorker()],
  css: { modules: { localsConvention: 'camelCase' } },
});
