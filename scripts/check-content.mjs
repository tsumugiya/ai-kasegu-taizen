// 公開してはいけないものが混ざっていないかを調べる簡易検査。依存パッケージなしで動く。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\0').filter((f) => f && fs.existsSync(f));
const SELF = 'scripts/check-content.mjs';
const RULES = [
  ['秘密鍵', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['APIキーらしい文字列', /\b(sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[abprs]-[A-Za-z0-9-]{10,}|eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.)/],
  ['秘密情報の代入', /\b(api[_-]?key|secret|token|password)\b["']?\s*[:=]\s*["'][A-Za-z0-9_\-/+]{16,}["']/i],
  ['ローカルの絶対パス', /(\b[A-Za-z]:[\\/]+(Users|Documents and Settings)[\\/]|\/(Users|home)\/[a-z0-9_.-]+\/|\/c\/Users\/)/i],
  ['メールアドレス', /\b[\w.+-]+@(?!example\.)[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|jp|net|org|io|dev|tech)\b/i],
];
const problems = [];
for (const f of files) {
  if (/\.mdx$/i.test(f)) problems.push(`${f}: MDXは受け付けていません。.md にしてください`);
  if (/(^|\/)\.env(\.|$)/.test(f) && !f.endsWith('.env.example')) problems.push(`${f}: 環境変数のファイルは入れられません`);
  if (f.startsWith('data/') && !/\.yaml$/.test(f)) problems.push(`${f}: data/ に置けるのは .yaml だけです`);
  if (f.startsWith('src/content/') && !/\.md$/.test(f)) problems.push(`${f}: src/content/ に置けるのは .md だけです`);
  if (f === SELF || f === 'package-lock.json' || /\.(png|jpe?g|webp|ico|woff2?)$/i.test(f)) continue;
  const body = fs.readFileSync(f, 'utf8');
  body.split('\n').forEach((line, i) => {
    for (const [name, re] of RULES) if (re.test(line)) problems.push(`${f}:${i + 1}: ${name}`);
    if (f.startsWith('src/content/') && /<(script|iframe|object|embed)\b|\son\w+\s*=|javascript:/i.test(line)) problems.push(`${f}:${i + 1}: Markdownに実行できるHTMLは書けません`);
  });
}
if (problems.length) {
  console.error(`公開前の検査で ${problems.length} 件見つかりました\n` + problems.map((p) => `  ✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log(`検査OK: ${files.length} ファイル（MDX・秘密情報・絶対パス・メールアドレスなし）`);
