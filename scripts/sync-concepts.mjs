// Copies the showcase landing pages into public/concepts/<slug>/ and adds a small "Concept design" badge.
// The originals in ISOGUNLABS_STUDIO/showcase_landing_pages are never changed (they are used for screen recordings).
// Usage: node scripts/sync-concepts.mjs [path to showcase_landing_pages]
import { readdirSync, statSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { concepts } from '../src/data/concepts.ts';

const here = dirname(fileURLToPath(import.meta.url));
const src = process.argv[2] || join(here, '..', '..', '..', 'showcase_landing_pages');
const out = join(here, '..', 'public', 'concepts');

// Files and folders that stay behind: working notes, clip recordings, per-site deploy files.
const SKIP = new Set(['BRIEF.md', 'ASSETS.md', 'REPORT.md', 'clip', 'robots.txt', 'vercel.json', '.vercel']);

const BADGE = `
<!-- Isogun Labs concept badge -->
<style>
.il-cb{position:fixed;left:12px;bottom:12px;z-index:2147483000;display:flex;align-items:center;gap:2px;padding:3px;border-radius:999px;background:rgba(17,17,17,.88);color:#fff;font:500 12px/1 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 6px 20px -6px rgba(0,0,0,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.il-cb a{color:#fff;text-decoration:none;padding:8px 10px 8px 12px;border-radius:999px;white-space:nowrap}
.il-cb a:hover{background:rgba(255,255,255,.12)}
.il-cb button{width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:#fff;font:400 16px/1 system-ui,sans-serif;cursor:pointer}
.il-cb button:hover{background:rgba(255,255,255,.12)}
.il-cb :focus-visible{outline:2px solid #fff;outline-offset:1px}
@media print{.il-cb{display:none}}
</style>
<div class="il-cb" id="il-cb"><a href="/concepts/">Concept design by Isogun Labs</a><button type="button" aria-label="Hide this label" onclick="document.getElementById('il-cb').remove()">×</button></div>
`;

const copyDir = (from, to) => {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    if (SKIP.has(name)) continue;
    const a = join(from, name), b = join(to, name);
    if (statSync(a).isDirectory()) copyDir(a, b); else copyFileSync(a, b);
  }
};

if (existsSync(out)) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const c of concepts) {
  const from = join(src, c.folder);
  if (!existsSync(join(from, 'index.html'))) { console.error('missing', c.folder); process.exitCode = 1; continue; }
  const to = join(out, c.slug);
  copyDir(from, to);
  const file = join(to, 'index.html');
  let html = readFileSync(file, 'utf8');
  if (!/name="robots"/.test(html)) html = html.replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">');
  html = html.replace(/<\/body>/i, BADGE + '</body>');
  writeFileSync(file, html);
  console.log('copied', c.folder, '->', `/concepts/${c.slug}/`);
}
