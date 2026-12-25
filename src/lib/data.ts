// ビルド時に data/*.yaml を読み込む。ブラウザには必要な分だけを props で渡す。
import { z } from 'zod';
import { parse } from 'yaml';
import { caseSchema, fxSchema, methodSchema, pricingSchema } from '../../schemas/schema.mjs';
import type { CaseItem, Method, PricingItem } from './types';

const raw = (m: Record<string, unknown>) => Object.entries(m).map(([file, body]) => ({ group: file.split('/').pop()!.replace(/\.yaml$/, ''), body: parse(body as string) }));

export const methods: Method[] = raw(import.meta.glob('/data/methods/*.yaml', { eager: true, query: '?raw', import: 'default' }))
  .map((f) => methodSchema.parse(f.body))
  .sort((a, b) => a.no - b.no);

const groups = <T,>(m: Record<string, unknown>, schema: z.ZodType<T>) =>
  Object.fromEntries(raw(m).map((f) => [f.group, z.array(schema).parse(f.body)])) as Record<string, T[]>;

export const pricing: Record<string, PricingItem[]> = groups(import.meta.glob('/data/pricing/*.yaml', { eager: true, query: '?raw', import: 'default' }), pricingSchema);
export const cases: Record<string, CaseItem[]> = groups(import.meta.glob('/data/cases/*.yaml', { eager: true, query: '?raw', import: 'default' }), caseSchema);
export const fx = fxSchema.parse(raw(import.meta.glob('/data/fx.yaml', { eager: true, query: '?raw', import: 'default' }))[0]!.body);

/** 売り手自身のページで価格を確認した事業者の数（個別の出品・募集は数えない） */
export const officialProviderCount = new Set(
  Object.entries(pricing)
    .filter(([g]) => g !== 'platforms')
    .flatMap(([, items]) => items)
    .filter((i) => i.sources.some((s) => s.evidence === 'official'))
    .map((i) => new URL(i.sources[0]!.url).hostname.replace(/^www\./, '')),
).size;
export const caseCount = Object.values(cases).flat().length;
export const regionCount = new Set([...methods.flatMap((m) => m.regions), ...Object.values(pricing).flat().map((p) => p.market)]).size;
