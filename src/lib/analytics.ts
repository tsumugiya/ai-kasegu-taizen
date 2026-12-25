/**
 * Google アナリティクス 4。
 * PUBLIC_GA_MEASUREMENT_ID が空なら、タグは出力せず、イベントも送りません（フォークは何も送信しません）。
 * イベントには、選択肢のコードや件数など、決まった値だけを入れます。検索語や入力した数値は送りません。
 */
const raw = import.meta.env.PUBLIC_GA_MEASUREMENT_ID ?? '';

/** 形式が正しいときだけ使う */
export const GA_ID = /^G-[A-Z0-9]+$/.test(raw) ? raw : '';

interface Events {
  diagnosis_select: { question: 'budget' | 'skill' | 'time'; value: string };
  filter_change: { list: 'methods' | 'cases'; filter_name: 'category' | 'region' | 'evidence' | 'sort' | 'start_cost'; filter_value: string };
  share_filter_copy: { filter_count: number };
  simulator_preset: { preset: string };
  playbook_check: { playbook: string; checked: boolean; step_number: number; done_count: number; total_count: number };
  // method_open と outbound_click は、src/components/Analytics.astro がリンクのクリックから送ります。
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent<K extends keyof Events>(name: K, params: Events[K]): void {
  if (!GA_ID || typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', name, params);
}

/**
 * 条件や入力値をアドレスに反映する。
 * GA4 は history.replaceState を監視して、呼ぶたびにページ閲覧を送る（検索では1文字ごと）。
 * 画面は移動していないので、監視される前の標準の関数を直接呼ぶ。
 */
export function replaceUrl(url: string): void {
  History.prototype.replaceState.call(history, history.state, '', url);
}
