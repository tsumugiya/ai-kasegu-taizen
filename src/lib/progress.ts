const key = (slug: string) => `ai-taizen:playbook:${slug}`;
export function readProgress(slug: string): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key(slug)) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch { return []; }
}
export function writeProgress(slug: string, ids: string[]): boolean {
  try { localStorage.setItem(key(slug), JSON.stringify(ids)); return true; } catch { return false; }
}
