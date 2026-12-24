import {glob} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import {tanstackStart} from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import {getSlugs} from 'fumadocs-core/source';
import {fumadocsMdx} from 'fumadocs-mdx/vite';
import {defineConfig, type Plugin} from 'vite';

// SITE_URL and BASE_URL are set by the GitHub Pages workflow; defaults are for the final domain.
const siteUrl = process.env.SITE_URL || 'https://developers.jubelio.com';
const base = (process.env.BASE_URL || '/').replace(/\/?$/, '/');

// Every page of the site, built to a static HTML file.
const pages = ['/', '/api-testing', '/404', '/api/search'];
for await (const file of glob('**/*.{md,mdx}', {cwd: 'content/docs'})) {
  pages.push(['/docs', ...getSlugs(file)].join('/'));
}
const api: {operations: string[]} = JSON.parse(readFileSync('spec/pages.json', 'utf8'));
pages.push(...api.operations.map((page) => `/docs/api/${page}`));

// The static server functions package always fetches its data from the domain root. Add the
// base path, so client navigation also works under https://<owner>.github.io/<repo>/.
function staticDataBase(): Plugin {
  const target = 'return fetch(url, {';
  return {
    name: 'static-data-base',
    apply: 'build',
    transform(code, id) {
      if (!/start-static-server-functions\/.*staticFunctionMiddleware\.js/.test(id)) return;
      if (!code.includes(target)) this.error('staticFunctionMiddleware changed, update staticDataBase()');
      return {code: code.replace(target, `return fetch(${JSON.stringify(base.slice(0, -1))} + url, {`), map: null};
    },
  };
}

export default defineConfig({
  base,
  define: {
    'import.meta.env.VITE_API_TESTING_BASE_URL': JSON.stringify(process.env.API_TESTING_BASE_URL ?? ''),
  },
  server: {port: 3000},
  plugins: [
    staticDataBase(),
    fumadocsMdx(),
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        autoSubfolderIndex: false,
        autoStaticPathsDiscovery: false,
        crawlLinks: false,
        failOnError: true,
      },
      pages: pages.map((path) => ({
        path,
        sitemap: {exclude: path === '/404' || path === '/api/search'},
      })),
      sitemap: {enabled: true, host: `${siteUrl}${base.slice(0, -1)}`},
    }),
    react(),
  ],
  resolve: {
    // The same alias as in tsconfig.json, which Vite only applies to .ts and .tsx, not to .mdx.
    alias: {'@': fileURLToPath(new URL('./src', import.meta.url))},
  },
});
