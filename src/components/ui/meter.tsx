/** 値の高さで色を決める。低い=Emerald、中=Sky、高い=Amber、最大=Rose */
const LEVEL = ['', 'low', 'low', 'mid', 'high', 'max'];
/** 5段階のメーター。値は文字でも必ず出す。 */
export function Meter({ label, value, text }: { label: string; value: number; text: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs"><span className="text-ink-3">{label}</span><span className="font-bold text-ink">{text}</span></div>
      <div className="mt-2 flex gap-[3px]" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => <span key={i} className="h-1.5 flex-1 rounded-[2px] bg-track" style={i <= value ? { background: `var(--level-${LEVEL[value]})` } : undefined} />)}
      </div>
    </div>
  );
}
