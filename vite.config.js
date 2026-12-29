import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Schreibt nach dem Bauen den Service Worker mit der Liste aller Dateien. Jede Änderung ergibt eine neue Version.
const offline = {
  name: 'offline',
  closeBundle() {
    const dateien = readdirSync('dist', { recursive: true, withFileTypes: true })
      .filter((d) => d.isFile() && d.name !== 'sw.js').map((d) => `${d.parentPath}/${d.name}`.replace(/\\/g, '/').replace(/^dist\//, '')).sort();
    const hash = createHash('sha256');
    for (const d of dateien) hash.update(d).update(readFileSync(`dist/${d}`));
    writeFileSync('dist/sw.js', readFileSync('scripts/sw.js', 'utf8')
      .replace('__VERSION__', hash.digest('hex').slice(0, 12))
      .replace('__DATEIEN__', JSON.stringify(dateien.map((d) => (d === 'index.html' ? './' : d)))));
  },
};

// base './' = relative Pfade: läuft auf GitHub Pages in jedem Unterordner.
export default defineConfig({ base: './', plugins: [offline] });
