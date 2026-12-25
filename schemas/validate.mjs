// data/ 以下の全 YAML を検証します。 使い方: npm run validate
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { parse } from 'yaml';
import { caseSchema, fxSchema, methodSchema, pricingSchema } from './schema.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const yamlFiles = (dir) =>
  fs.readdirSync(path.join(root, dir)).filter((f) => /\.ya?ml$/.test(f)).sort().map((f) => `${dir}/${f}`);
const today = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10); // 時差のため1日の余裕

function load(file, schema) {
  let raw;
  try {
    raw = parse(fs.readFileSync(path.join(root, file), 'utf8'));
  } catch (e) {
    errors.push(`${file}: YAML として読めません — ${e.message}`);
    return null;
  }
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  for (const i of result.error.issues) errors.push(`${file}: ${i.path.join('.') || '(全体)'} — ${i.message}`);
  return null;
}
function unique(rows, key, label) {
  const seen = new Map();
  for (const { file, row } of rows) {
    if (seen.has(row[key])) errors.push(`${file}: ${label} の ${key}「${row[key]}」が ${seen.get(row[key])} と重複しています`);
    else seen.set(row[key], file);
  }
}
const notFuture = (file, d) => d > today && errors.push(`${file}: 確認日 ${d} が未来の日付です`);

const methods = yamlFiles('data/methods').flatMap((file) => {
  const row = load(file, methodSchema);
  return row ? [{ file, row }] : [];
});
const list = (dir, schema) =>
  yamlFiles(dir).flatMap((file) => (load(file, z.array(schema)) ?? []).map((row) => ({ file, row })));
const pricing = list('data/pricing', pricingSchema);
const cases = list('data/cases', caseSchema);
load('data/fx.yaml', fxSchema);

unique(methods, 'id', '手法');
unique(methods, 'no', '手法');
unique(pricing, 'id', '価格');
unique(cases, 'id', '事例');
unique(cases, 'url', '事例');

const playbooks = new Set(
  fs.readdirSync(path.join(root, 'src/content/docs/playbooks')).map((f) => f.replace(/\.md$/, '')),
);
for (const { file, row } of methods) {
  if (path.basename(file, path.extname(file)) !== row.id) errors.push(`${file}: ファイル名と id「${row.id}」が違います`);
  if (row.playbook && !playbooks.has(row.playbook)) errors.push(`${file}: 手順書「${row.playbook}」がありません`);
  // バッジが出典より強く見えることを防ぐ
  if (row.sources.length === 0 && row.evidence !== 'estimate') errors.push(`${file}: 出典がないときの evidence は estimate です`);
  if (row.sources.length > 0 && !row.sources.some((s) => s.evidence === row.evidence))
    errors.push(`${file}: evidence「${row.evidence}」に当たる出典がありません`);
  if (row.sources.length === 0 && (row.price.jp || row.price.global)) errors.push(`${file}: 出典のない価格は載せられません`);
  row.sources.forEach((s) => notFuture(file, s.checked_at));
}
const checkBody = (file, s, id) => {
  if (!s.body_checked && ['official', 'press'].includes(s.evidence))
    errors.push(`${file}: ${id} は本文未確認なので official / press にできません`);
};
for (const { file, row } of [...methods, ...pricing]) row.sources.forEach((s) => (checkBody(file, s, row.id), notFuture(file, s.checked_at)));
for (const { file, row } of cases) (checkBody(file, row, row.id), notFuture(file, row.checked_at));

if (errors.length) {
  console.error(`検証エラー ${errors.length} 件\n` + errors.map((e) => `  ✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`検証OK: 手法 ${methods.length} / 価格 ${pricing.length} / 事例 ${cases.length} 件（エラー 0）`);
