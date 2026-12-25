// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';

const override = (/** @type {string} */ name) => `./src/components/overrides/${name}.astro`;

export default defineConfig({
  site: 'https://ai-taizen.tsumugiya-it.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'AIで稼ぐ方法大全',
      description: 'AIで稼ぐ方法を、出典つきのデータで見比べて試せる図鑑。',
      favicon: '/favicon.svg',
      locales: { root: { label: '日本語', lang: 'ja' } },
      customCss: ['./src/styles/global.css'],
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/tsumugiya/ai-kasegu-taizen' }],
      editLink: { baseUrl: 'https://github.com/tsumugiya/ai-kasegu-taizen/edit/main/' },
      sidebar: [
        { label: '実践手順書', items: [{ label: '一覧と進み具合', link: '/playbooks/' }, { autogenerate: { directory: 'playbooks' } }] },
        { label: 'このサイトについて', items: [{ autogenerate: { directory: 'guide' } }] },
      ],
      components: {
        Head: override('Head'),
        Header: override('Header'),
        PageFrame: override('PageFrame'),
        ContentPanel: override('ContentPanel'),
        MarkdownContent: override('MarkdownContent'),
        PageTitle: override('PageTitle'),
        Footer: override('Footer'),
        ThemeSelect: override('ThemeToggle'),
      },
    }),
    react(),
  ],
  vite: { plugins: [tailwindcss()] },
});
