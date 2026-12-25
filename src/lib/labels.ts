import type { Category, Evidence } from './types';

export const CATEGORY: Record<Category, { label: string; short: string }> = {
  'client-work': { label: '法人受託・代行', short: '受託・代行' },
  advisory: { label: '顧問・教育・監査', short: '顧問・教育' },
  development: { label: '開発受託・部品', short: '開発・部品' },
  product: { label: '自社プロダクト', short: 'プロダクト' },
  content: { label: 'コンテンツ・媒体', short: 'コンテンツ' },
  emerging: { label: '特化・新興', short: '特化・新興' },
};
export const CATEGORY_KEYS = Object.keys(CATEGORY) as Category[];

export const EVIDENCE: Record<Evidence, { label: string; description: string }> = {
  official: { label: '公式', description: '売り手・公的機関・掲載元が自分のページで公表している情報' },
  press: { label: '報道', description: '報道機関の記事で確認した情報' },
  self_reported: { label: '自己申告', description: '本人の投稿や発言だけの情報。第三者は確かめていない' },
  secondary: { label: '二次', description: '第三者のまとめ・集計・検索結果の要約で見た情報' },
  estimate: { label: '推定', description: '編集部の見立てや意見。裏づけになる数字はない' },
};
export const EVIDENCE_KEYS = Object.keys(EVIDENCE) as Evidence[];

export const REGION: Record<string, string> = { jp: '日本', us: '米国', uk: '英国', eu: '欧州', cn: '中国', in: 'インド', sea: '東南アジア', au: '豪州', global: '海外' };
export const START_COST: Record<string, string> = { zero: '0円から', under50k: '〜5万円', under300k: '〜30万円', corporate: '30万円超' };
export const DIFFICULTY = ['', 'やさしい', 'ややさしい', 'ふつう', 'むずかしい', '上級'];
export const SATURATION = ['', 'すいている', 'やや余裕', 'ふつう', '混んでいる', '激戦'];
export const KIND: Record<string, string> = {
  self_reported: '自己申告', payment_linked: '決済連携', posting: '案件の掲示', announcement: '告知・発表', listed: '公開情報', reported: '報道', secondary: '二次', opinion: '意見', caution: '注意喚起',
};
