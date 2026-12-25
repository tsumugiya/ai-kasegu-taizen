import { useEffect, useState } from 'react';
import { Card } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { RangeChart, type RangeRow } from './RangeChart';
import { replaceUrl } from '@/lib/analytics';

export interface PricingData {
  advisory: RangeRow[]; projects: RangeRow[]; training: RangeRow[];
  agency: RangeRow[]; caio: RangeRow[]; mvp: RangeRow[];
  hourly: RangeRow[]; gap: RangeRow[]; countryProject: RangeRow[]; countryHour: RangeRow[];
}
const TABS = [['jp', '国内'], ['global', '海外'], ['platform', 'プラットフォーム・他国']] as const;

function Panel({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 md:p-8">
      <h2 className="jp-break text-xl font-extrabold md:text-2xl">{title}</h2>
      <p className="mt-2 mb-6 max-w-3xl">{lead}</p>
      {children}
    </Card>
  );
}

export default function PricingBoard({ data }: { data: PricingData }) {
  const [tab, setTab] = useState('jp');
  useEffect(() => { const t = new URLSearchParams(location.search).get('tab'); if (TABS.some(([k]) => k === t)) setTab(t!); }, []);
  const change = (t: string) => { setTab(t); replaceUrl(t === 'jp' ? location.pathname : `?tab=${t}`); };
  return (
    <Tabs value={tab} onValueChange={change}>
      <TabsList aria-label="比べる範囲" className="mb-6">{TABS.map(([k, l]) => <TabsTrigger key={k} value={k} className="px-5">{l}</TabsTrigger>)}</TabsList>
      <TabsContent value="jp" className="space-y-8 outline-none">
        <Panel title="AI顧問・伴走支援の月額" lead="丸は各プランの掲載価格です。薄い背景は「相談中心」「定着・小さな構築」「常駐・推進」のおおよその層で、編集部の見立てです。税込と税抜が混ざっています。">
          <RangeChart label="国内AI顧問・伴走支援の月額を事業者ごとに比べた横棒グラフ" rows={data.advisory} bands={[{ from: 30000, to: 100000, label: 'ライト' }, { from: 100000, to: 350000, label: 'スタンダード' }, { from: 400000, to: 1200000, label: 'プレミアム' }]} />
        </Panel>
        <Panel title="自動化・開発を1件で頼む価格" lead="1業務の自動化は十数万〜数十万円、本番のシステムは数百万円からです。同じ「AI開発」でも中身が違います。1,000万円を超えるFIXITの中・大規模メニュー（800万〜4,500万円）は、グラフと表から省いています。">
          <RangeChart label="国内の自動化・開発の1件あたり価格" rows={data.projects} />
        </Panel>
        <Panel title="AI研修の1名あたり料金" lead="1名あたりの公開価格だけを並べました。1社あたりの研修は、33万円から200万円以上の例があります。">
          <RangeChart label="国内AI研修の1名あたり料金" rows={data.training} />
        </Panel>
      </TabsContent>
      <TabsContent value="global" className="space-y-8 outline-none">
        <Panel title="AI自動化代行の月額（円換算）" lead="米国の中小企業向けでは、初期費と月額の両方を公開する会社が複数あります。最も安い帯は、作業を定型にしたパッケージです。">
          <RangeChart label="海外のAI自動化代行の月額を円換算で比べた横棒グラフ" rows={data.agency} />
        </Panel>
        <Panel title="兼任AI責任者（Fractional CAIO）の月額" lead="同じ肩書きでも、掲載価格には約16倍の開きがあります。関与する時間と責任の範囲で変わります。">
          <RangeChart label="兼任AI責任者の月額を円換算で比べた横棒グラフ" rows={data.caio} />
        </Panel>
        <Panel title="短期MVP開発の価格" lead="2〜4週間の固定価格が並びます。AIで作ったアプリの点検・修理を、別のメニューにしている会社もあります。">
          <RangeChart label="海外の短期MVP開発の価格を円換算で比べた横棒グラフ" rows={data.mvp} />
        </Panel>
      </TabsContent>
      <TabsContent value="platform" className="space-y-8 outline-none">
        <Panel title="募集サイトと直接契約、1時間あたりの差" lead="直接契約は「月額÷契約時間」で計算した参考値です。打ち合わせを時間に含むかは会社ごとに違い、営業や準備の時間も含まれていません。手取りの時給とは別のものです。">
          <RangeChart label="募集サイトの時給と直接契約の時間単価の比較" rows={data.hourly} legend={['直接契約（月額÷時間）', '募集サイトの時給']} />
        </Panel>
        <Panel title="Dify・n8nの構築、出品価格と直接契約" lead="出品は4,000円台から、直接契約は十数万円からです。納品の範囲と修正対応が違うため、同じ仕事の値段差ではありません。">
          <RangeChart label="スキル出品と直接契約の構築価格の比較" rows={data.gap} legend={['直接契約', 'スキル出品']} />
        </Panel>
        <Panel title="他の国の構築・対応費用" lead="中国の値は投稿型の開発者記事によるもので、公式価格ではありません。欧州はAI規制への対応費用です。">
          <RangeChart label="中国・インド・欧州の1件あたり費用の比較" rows={data.countryProject} />
        </Panel>
        <Panel title="東南アジアのAI開発者、1時間の単価" lead="フィリピンの公開価格と、検索結果の要約で見た各国の中央値です。">
          <RangeChart label="東南アジアのAI開発者の時間単価" rows={data.countryHour} />
        </Panel>
      </TabsContent>
    </Tabs>
  );
}
