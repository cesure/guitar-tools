// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import { AstroPWAIntegration } from '@vite-pwa/astro';
import { execSync } from 'node:child_process';

// Version = Datum des letzten Commits + Commit-Kennung (CalVer), z. B. „2026.11.28 · 008ff1c“.
// Entsteht bei jedem Bau automatisch; „-dev“ bei nicht committeten Änderungen.
const git = (args) => {
  try {
    return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
};
const COMMIT = git('rev-parse --short HEAD');
const DATE = git('log -1 --format=%cd --date=format:%Y.%m.%d') || new Date().toISOString().slice(0, 10).replaceAll('-', '.');
const DIRTY = git('status --porcelain') ? '-dev' : '';
const VERSION = COMMIT ? `${DATE} · ${COMMIT}${DIRTY}` : DATE;

// Gehostet auf GitHub Pages unter https://cesure.github.io/guitar-tools/
export default defineConfig({
  site: 'https://cesure.github.io',
  base: '/guitar-tools',
  trailingSlash: 'always',
  // Im Container kommen Dateiänderungen vom Mac nicht als Events an → Polling (siehe ./dc)
  vite: {
    server: { watch: { usePolling: process.env.GT_POLL === '1', interval: 300 } },
    // Bau-Zeitpunkt für die Debug-Anzeige (?debug) – zeigt, ob das Handy schon die neue Version hat
    define: {
      __BUILD__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'),
      __VERSION__: JSON.stringify(VERSION),
      __COMMIT__: JSON.stringify(COMMIT),
    },
  },
  integrations: [
    svelte(),
    AstroPWAIntegration({
      registerType: 'autoUpdate',
      injectRegister: false, // Registrierung in src/layouts/AppLayout.astro
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Guitar Tools',
        short_name: 'Guitar Tools',
        description: 'Tonfinder, Metronom und Skalen für die Gitarre',
        lang: 'de',
        start_url: '/guitar-tools/',
        scope: '/guitar-tools/',
        display: 'standalone',
        background_color: '#1c1d1f',
        theme_color: '#1c1d1f',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      generateSW: {
        // Icons, Manifest und favicon nimmt das Plugin selbst mit (includeAssets/manifest)
        globPatterns: ['**/*.{html,js,css}'],
        navigateFallback: null,
      },
    }),
  ],
});
