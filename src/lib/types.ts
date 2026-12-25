import type { z } from 'zod';
import type { caseSchema, fxSchema, methodSchema, pricingSchema } from '../../schemas/schema.mjs';

export type Method = z.infer<typeof methodSchema>;
export type PricingItem = z.infer<typeof pricingSchema>;
export type CaseItem = z.infer<typeof caseSchema>;
export type Fx = z.infer<typeof fxSchema>;
export type Evidence = Method['evidence'];
export type Category = Method['category'];
export type Currency = Price['currency'];
export type Price = NonNullable<Method['price']['jp']>;
