export const REPO_URL = 'https://github.com/tsumugiya/ai-kasegu-taizen';

/**
 * Giscus（GitHub Discussions のコメント欄）の設定。
 * repoId と categoryId は https://giscus.app/ja で取得できる公開の識別子です。
 * 空のあいだは「公開後に有効になります」という案内を表示します。
 */
export const GISCUS = {
  repo: 'tsumugiya/ai-kasegu-taizen',
  repoId: import.meta.env.PUBLIC_GISCUS_REPO_ID ?? '',
  category: import.meta.env.PUBLIC_GISCUS_CATEGORY ?? 'Comments',
  categoryId: import.meta.env.PUBLIC_GISCUS_CATEGORY_ID ?? '',
};

export const NAV = [
  { href: '/', label: '図鑑', icon: 'library' },
  { href: '/pricing/', label: '相場', icon: 'chart' },
  { href: '/simulator/', label: '試算', icon: 'calculator' },
  { href: '/playbooks/', label: '手順書', icon: 'map' },
  { href: '/cases/', label: '事例', icon: 'quote' },
] as const;
