#!/usr/bin/env node
// Fails when a page of the built site points at a page, heading, script, style or image that
// does not exist.
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'client');
const base = (process.env.BASE_URL || '/').replace(/\/?$/, '');
const files = new Set(await readdir(out, { recursive: true }));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");

const pages = new Map();
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const html = await readFile(path.join(out, file), 'utf8');
  pages.set(file, {
    ids: new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => decode(m[1]))),
    links: new Set(
      [...html.matchAll(/<(?:a|link|script|img)\s[^>]*?(?:href|src)="([^"]*)"/g)].map((m) => decode(m[1])),
    ),
  });
}

const broken = [];
for (const [file, { links }] of pages) {
  const self = `${base}/${file.replace(/\.html$/, '').replace(/^index$/, '')}`;
  for (const link of links) {
    if (!link.startsWith('/') && !link.startsWith('#')) continue;
    const url = new URL(link, `http://site${self}`);
    const inBase = url.pathname === base || url.pathname.startsWith(`${base}/`);
    const target = decodeURIComponent(url.pathname.slice(base.length)).replace(/^\/|\/$/g, '') || 'index';
    const page = pages.get(`${target}.html`);
    if (!inBase || (!page && !files.has(target))) broken.push(`${file}: ${link}`);
    else if (page && url.hash && !page.ids.has(decodeURIComponent(url.hash.slice(1)))) {
      broken.push(`${file}: ${link} (no such heading)`);
    }
  }
}

if (broken.length) {
  broken.forEach((b) => console.error(`error ${b}`));
  process.exit(1);
}
console.log(`[check-links] ${pages.size} pages, no broken links`);
