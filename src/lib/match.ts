import type { Method } from './types';

export type Budget = 'zero' | 'under50k' | 'under300k' | 'corporate';
export type Experience = 'beginner' | 'business' | 'developer';
export interface Answers { budget?: Budget; experience?: Experience; hours?: 3 | 10 | 20 }

const COST_ORDER: Budget[] = ['zero', 'under50k', 'under300k', 'corporate'];

/**
 * 診断の「おすすめ度」（0〜100）。合わない手法は null。
 * 元になる難易度・混み具合・必要時間は編集部の推定値。
 */
export function match(m: Method, a: Answers): number | null {
  const e = m.estimates;
  if (a.budget && COST_ORDER.indexOf(e.start_cost) > COST_ORDER.indexOf(a.budget)) return null;
  if (a.hours && e.weekly_hours_min > a.hours) return null;
  if (a.experience && !e.experience.includes(a.experience)) return null;
  let s = 100 - 4 * (e.saturation - 1);
  // 経験に対して難しすぎる分だけ下げる
  const comfortable = a.experience === 'developer' ? 4 : a.experience === 'business' ? 3 : a.experience === 'beginner' ? 1 : 3;
  s -= 9 * Math.max(0, e.difficulty - comfortable);
  // 得意が活きる専門的な手法を少し上に出す
  if (a.experience && e.experience.length > 1) s -= 3 * (e.experience.length - 1);
  // 予算や時間に余裕があるのに小さすぎる手法は少し下げる
  if (a.budget === 'corporate' && !['client-work', 'advisory'].includes(m.category)) s -= 10;
  if (a.hours && a.hours > e.weekly_hours_min) s -= a.hours === 20 && e.weekly_hours_min === 3 ? 8 : 3;
  if (m.evidence === 'estimate') s -= 8;
  return Math.max(10, Math.min(98, Math.round(s)));
}
export const answered = (a: Answers) => Boolean(a.budget || a.experience || a.hours);
