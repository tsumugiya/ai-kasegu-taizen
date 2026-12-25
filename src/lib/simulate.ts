export interface Inputs {
  /** 1件（1社・1人）の売上 */ price: number;
  /** 契約中の数、または1か月の件数 */ count: number;
  /** 1件あたりの原価 */ variable: number;
  /** 毎月の固定費 */ fixed: number;
  /** 1件にかける時間 */ hoursPer: number;
  /** 件数に関係なくかかる時間 */ baseHours: number;
  /** 成約率（%） */ rate: number;
  /** 商談1件の時間 */ leadHours: number;
  /** 平均の継続月数。単発の仕事は1 */ months: number;
  /** 月に使える時間 */ capacity: number;
}
export function simulate(v: Inputs) {
  const revenue = v.price * v.count;
  const gross = revenue - v.variable * v.count;
  const profit = gross - v.fixed;
  // 継続契約は、毎月「契約数÷継続月数」が入れ替わるとみなす
  const leads = v.count / v.months / (v.rate / 100);
  const leadHours = leads * v.leadHours;
  const hours = v.hoursPer * v.count + v.baseHours + leadHours;
  const unitGross = v.price - v.variable;
  return {
    revenue, gross, profit, leads, leadHours, hours,
    margin: revenue > 0 ? profit / revenue : null,
    hourly: hours > 0 ? profit / hours : null,
    breakeven: unitGross > 0 ? Math.ceil(v.fixed / unitGross) : null,
  };
}
