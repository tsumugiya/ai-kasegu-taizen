// 直接使っている依存パッケージのライセンス一覧を作る。依存を変えたら: node scripts/notices.mjs
import fs from 'node:fs';
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const row = (n) => { const p = JSON.parse(fs.readFileSync(`node_modules/${n}/package.json`, 'utf8')); return `| [${n}](https://www.npmjs.com/package/${n}) | ${p.version} | ${p.license} |`; };
const table = (o) => ['| パッケージ | 版 | ライセンス |', '| --- | --- | --- |', ...Object.keys(o).map(row)].join('\n');
fs.writeFileSync('THIRD_PARTY_NOTICES.md', `# 使用しているOSS\n\n直接使っているパッケージの一覧です。全文は各パッケージに同梱されています。\n\nフォントの LINE Seed JP と Outfit は SIL Open Font License 1.1、アイコンの Lucide は ISC License です。UI部品は [shadcn/ui](https://ui.shadcn.com/)（MIT）の構成を参考に、Radix UI の上に作っています。\n\n## サイトで使うもの\n\n${table(pkg.dependencies)}\n\n## 開発で使うもの\n\n${table(pkg.devDependencies)}\n`);
