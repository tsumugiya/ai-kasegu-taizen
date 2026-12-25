// 主要画面を実ブラウザで開き、画像を保存しながら表示と操作を確かめる。
// 使い方: npm run build → npm run preview（別の端末）→ npm run screenshots
// 手元の Chromium を使うときは PLAYWRIGHT_CHROMIUM_PATH に実行ファイルを指定する。
import fs from 'node:fs';
import { chromium } from 'playwright';

const base = process.env.BASE_URL ?? 'http://localhost:4321';
const out = process.env.OUT_DIR ?? 'screenshots';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const problems = [];

const DESKTOP = { width: 1440, height: 1000 };
const MOBILE = { width: 390, height: 844 };
const chart = async (p) => p.locator('svg.recharts-surface').first().waitFor();
const shots = [];
for (const [vn, viewport] of [['desktop', DESKTOP], ['mobile', MOBILE]])
  for (const theme of ['light', 'dark'])
    for (const [name, url, ready] of [
      ['home', '/'],
      ['pricing', '/pricing/', chart],
      ['pricing-global', '/pricing/?tab=global', chart],
      ['pricing-platform', '/pricing/?tab=platform', chart],
      ['simulator', '/simulator/', chart],
      ['playbooks', '/playbooks/'],
      ['playbook-ai-adoption', '/playbooks/ai-adoption-partner/'],
      ['cases', '/cases/'],
      ['method', '/methods/ai-back-office/'],
    ]) shots.push({ file: `${name}-${vn}-${theme}`, url, ready, viewport, theme });

async function open({ url, viewport, theme, ready }) {
  const ctx = await browser.newContext({ viewport, colorScheme: theme, reducedMotion: 'reduce', locale: 'ja-JP', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  const where = `${url} (${viewport.width}px ${theme})`;
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`${where}: console ${m.text()}`));
  await page.goto(base + url, { waitUntil: 'networkidle' });
  await ready?.(page);
  await page.evaluate(() => document.fonts.ready);
  const state = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, over: document.documentElement.scrollWidth - innerWidth }));
  if (state.theme !== theme) problems.push(`${where}: data-theme が ${state.theme}`);
  if (state.over > 0) problems.push(`${where}: 横に ${state.over}px はみ出し`);
  return { ctx, page };
}
const expect = (ok, msg) => ok || problems.push(msg);

const queue = [...shots];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s; (s = queue.shift()); ) {
    const { ctx, page } = await open(s);
    await page.screenshot({ path: `${out}/${s.file}.png` });
    await page.screenshot({ path: `${out}/${s.file}-full.png`, fullPage: true });
    await ctx.close();
  }
}));

// ---- 操作の確認 ----
{
  const { ctx, page } = await open({ url: '/', viewport: DESKTOP, theme: 'light' });
  const cards = page.locator('#zukan-list > li');
  const total = await cards.count();
  await page.getByRole('button', { name: '0円', exact: true }).click();
  await page.getByRole('button', { name: '業務・営業' }).click();
  await page.getByRole('button', { name: '10時間', exact: true }).click();
  await page.waitForTimeout(600);
  const n = await cards.count();
  expect(n > 0 && n < total, `診断: 件数が変わらない (${total}→${n})`);
  expect(/b=zero/.test(page.url()) && /e=business/.test(page.url()) && /h=10/.test(page.url()), `診断: URLに残らない ${page.url()}`);
  const scores = (await page.locator('#zukan-list article .num.text-2xl').allInnerTexts()).map(Number);
  expect(scores.length === n && scores.every((x, i) => i === 0 || x <= scores[i - 1]), `診断: おすすめ度順でない ${scores}`);
  await page.screenshot({ path: `${out}/home-diagnosis-desktop-light.png`, fullPage: true });
  const shared = page.url();
  await page.goto('about:blank');
  await page.goto(shared, { waitUntil: 'networkidle' });
  expect((await cards.count()) === n, '共有リンク: 件数が再現しない');
  await page.goto(`${base}/?q=${encodeURIComponent('経理')}`, { waitUntil: 'networkidle' });
  expect((await cards.count()) > 0 && (await cards.count()) < total, '検索が効かない');
  await cards.first().locator('h3 a').click();
  await page.getByRole('dialog').waitFor();
  expect(/m=/.test(page.url()), '詳細: URLに残らない');
  await page.screenshot({ path: `${out}/home-detail-desktop-light.png` });
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'detached' });
  await page.locator('theme-toggle button').first().click();
  expect((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'テーマ切替が効かない');
  await page.reload();
  expect((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'テーマが保存されない');
  await ctx.close();
  console.log(`診断: ${total}件 → ${n}件、共有リンク・検索・詳細・テーマ保存を確認`);
}
{
  const { ctx, page } = await open({ url: '/', viewport: MOBILE, theme: 'dark' });
  await page.getByRole('button', { name: '絞り込み' }).click();
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/home-filter-mobile-dark.png` });
  await ctx.close();
}
{
  const { ctx, page } = await open({ url: '/playbooks/ai-adoption-partner/', viewport: DESKTOP, theme: 'light' });
  await page.locator('ol label').first().click();
  await page.locator('ol label:visible').nth(1).click();
  await page.reload({ waitUntil: 'networkidle' });
  expect((await page.locator('ol input:checked').count()) === 2, 'チェックリスト: 再読み込みで消えた');
  expect(Number(await page.getByRole('progressbar').getAttribute('aria-valuenow')) > 0, '進捗バーが 0 のまま');
  expect(await page.getByText('公開後、ここにコメント欄が開きます').isVisible(), 'コメント欄の案内がない');
  await page.screenshot({ path: `${out}/playbook-progress-desktop-light.png` });
  await page.getByText('公開後、ここにコメント欄が開きます').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${out}/playbook-comments-desktop-light.png` });
  await ctx.close();
  console.log('手順書: チェックの保存・進捗バー・コメント枠を確認');
}
for (const viewport of [DESKTOP, MOBILE]) {
  const { ctx, page } = await open({ url: '/simulator/', viewport, theme: 'light', ready: chart });
  const profit = () => page.locator('[aria-live=polite] .num').first().innerText();
  const before = await profit();
  await page.getByRole('slider').first().focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  expect((await profit()) !== before, 'シミュレーター: 利益が変わらない');
  for (const y of [0, 900, 99999]) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(100);
    const seen = await page.getByText('入力値による試算です').evaluateAll((els) => els.some((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }));
    expect(seen, `シミュレーター: 免責が見えない (${viewport.width}px, y=${y})`);
  }
  for (const name of ['業務自動化の受託', 'AI駆動MVP開発', 'マイクロSaaS', 'GEO・AEO支援']) {
    await page.getByRole('button', { name }).click();
    expect(!/NaN|Infinity/.test(await page.locator('main').innerText()), `シミュレーター: ${name} で計算が壊れた`);
  }
  await ctx.close();
}
console.log('シミュレーター: 5つの型・再計算・免責表示を確認');
{
  const { ctx, page } = await open({ url: '/', viewport: DESKTOP, theme: 'light' });
  await page.locator('button[data-open-modal]').click();
  await page.locator('#starlight__search input').fill('助成金');
  await page.locator('.pagefind-ui__result').first().waitFor({ timeout: 10000 });
  console.log(`検索: 「助成金」で ${await page.locator('.pagefind-ui__result').count()} 件`);
  await ctx.close();
}
await browser.close();
if (problems.length) {
  console.error(`問題 ${problems.length} 件\n${[...new Set(problems)].join('\n')}`);
  process.exit(1);
}
console.log(`OK: 画像 ${fs.readdirSync(out).length} 枚、エラー・横はみ出し 0`);
