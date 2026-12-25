import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        /** 自作画面（図鑑・価格など）で true。Starlight の読み物用の枠を外す。 */
        app: z.boolean().default(false),
        /** 手順書だけが持つ情報。チェックリストは画面側で自動表示する。 */
        playbook: z
          .object({
            method: z.string(),
            icon: z.string(),
            duration: z.string(),
            budget: z.string(),
            goal: z.string(),
            steps: z.array(z.object({ title: z.string(), items: z.array(z.object({ id: z.string(), text: z.string() })).min(1) })).min(1),
          })
          .optional(),
      }),
    }),
  }),
};
