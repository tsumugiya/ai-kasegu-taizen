// data/*.yaml の型定義。サイト本体と `npm run validate` の両方がこのファイルを使います。
import { z } from 'zod';

export const EVIDENCE = /** @type {const} */ (['official', 'press', 'self_reported', 'secondary', 'estimate']);
export const CATEGORIES = /** @type {const} */ (['client-work', 'advisory', 'development', 'product', 'content', 'emerging']);
export const CURRENCIES = /** @type {const} */ (['JPY', 'USD', 'EUR', 'GBP', 'CNY', 'INR', 'AUD']);
export const REGIONS = /** @type {const} */ (['jp', 'us', 'uk', 'eu', 'cn', 'in', 'sea', 'au', 'global']);

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, '半角英小文字・数字・ハイフンだけにしてください');
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD で書いてください');
const url = z.url({ protocol: /^https$/, error: 'https の URL を書いてください' });
const text = z.string().trim().min(1);
const evidence = z.enum(EVIDENCE);
const score = z.int().min(1).max(5);

export const sourceSchema = z.strictObject({
  title: text,
  url,
  evidence,
  /** 本文を開いて確認したら true。検索結果の要約だけなら false。 */
  body_checked: z.boolean(),
  checked_at: date,
});

const orderedRange = (v) => v.min === null || v.max === null || v.min <= v.max;
const priceSchema = z
  .strictObject({
    currency: z.enum(CURRENCIES),
    unit: z.enum(['month', 'project', 'hour', 'person', 'item', 'minute', 'rate']),
    min: z.number().nonnegative(),
    /** null は「〜から」（上限の記載なし） */
    max: z.number().nonnegative().nullable(),
    note: text.optional(),
  })
  .refine(orderedRange, 'min は max 以下にしてください');

export const methodSchema = z.strictObject({
  id: slug,
  no: z.int().positive(),
  name: text,
  category: z.enum(CATEGORIES),
  icon: slug,
  summary: text,
  how_it_earns: text,
  price: z.strictObject({ jp: priceSchema.nullable(), global: priceSchema.nullable() }),
  reality: text,
  margin_note: text,
  /** ここは編集部の推定値。調査データではない。 */
  estimates: z.strictObject({
    difficulty: score,
    saturation: score,
    first_revenue: text,
    start_cost: z.enum(['zero', 'under50k', 'under300k', 'corporate']),
    weekly_hours_min: z.union([z.literal(3), z.literal(10), z.literal(20)]),
    experience: z.array(z.enum(['beginner', 'business', 'developer'])).min(1),
  }),
  regions: z.array(z.enum(REGIONS)).min(1),
  evidence,
  suited_for: text,
  risks: z.array(text).min(1),
  playbook: slug.nullable(),
  sources: z.array(sourceSchema),
});

export const pricingSchema = z.strictObject({
  id: slug,
  provider: text,
  market: z.enum(REGIONS),
  segment: slug,
  currency: z.enum(CURRENCIES),
  unit: z.enum(['month', 'project', 'hour', 'person']),
  tax: z.enum(['included', 'excluded', 'exempt', 'unknown']),
  min_term: z.string().nullable(),
  initial_cost: z.string().nullable(),
  plans: z
    .array(
      z
        .strictObject({
          name: text,
          min: z.number().nonnegative(),
          max: z.number().nonnegative().nullable(),
          hours: z.number().positive().optional(),
        })
        .refine(orderedRange, 'min は max 以下にしてください'),
    )
    .min(1),
  note: z.string(),
  sources: z.array(sourceSchema).min(1),
});

export const caseSchema = z.strictObject({
  id: slug,
  title: text,
  note: z.string().optional(),
  kind: z.enum(['self_reported', 'payment_linked', 'posting', 'announcement', 'listed', 'reported', 'secondary', 'opinion', 'caution']),
  evidence,
  region: z.enum(REGIONS),
  channel: z.enum(['x', 'reddit', 'indiehackers', 'news', 'website']),
  posted_at: date.nullable(),
  url,
  body_checked: z.boolean(),
  checked_at: date,
  metrics: z
    .strictObject({
      views: z.int().nonnegative(),
      like_rate: z.number().min(0).max(100),
      bookmark_rate: z.number().min(0).max(100),
    })
    .optional(),
  monthly_revenue: z.strictObject({ amount: z.number().positive(), currency: z.enum(CURRENCIES) }).optional(),
});

export const fxSchema = z.strictObject({
  date,
  source: url,
  rates: z.strictObject(Object.fromEntries(CURRENCIES.map((c) => [c, z.number().positive()]))),
});
