// dist/ の中のリンクと # の行き先がすべてあるかを調べる。外部サイトには接続しない。
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const pages = walk(dist).filter((f) => f.endsWith('.html') && !f.includes(`${path.sep}pagefind${path.sep}`));
const html = new Map(pages.map((f) => [f, fs.readFileSync(f, 'utf8')]));
const problems = new Set();
let count = 0;
for (const [file, body] of html) {
  const from = '/' + path.relative(dist, file).split(path.sep).join('/').replace(/index\.html$/, '');
  for (const [, raw] of body.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const href = raw.replaceAll('&amp;', '&').replaceAll('&#38;', '&');
    const url = new URL(href, `https://site.invalid${from}`);
    if (url.host !== 'site.invalid' || !/^https?:$/.test(url.protocol)) continue;
    count++;
    let target = path.join(dist, decodeURIComponent(url.pathname));
    if (url.pathname.endsWith('/')) target = path.join(target, 'index.html');
    if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) { problems.add(`${from} → ${href}: ページがありません`); continue; }
    const id = decodeURIComponent(url.hash.slice(1));
    if (id && html.has(target) && !html.get(target).includes(`id="${id}"`)) problems.add(`${from} → ${href}: # の行き先がありません`);
  }
}
if (problems.size) {
  console.error([...problems].map((p) => `  ✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log(`リンクOK: ${pages.length} ページ、${count} 個のサイト内リンク`);
