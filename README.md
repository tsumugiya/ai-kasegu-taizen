# AIで稼ぐ方法大全

AIで稼ぐ方法を、**出典つきのデータ**で見比べて試せる図鑑です。公開予定のURLは <https://ai-taizen.tsumugiya-it.com> です。

| 画面 | できること |
| --- | --- |
| 図鑑 `/` | 39の手法を検索・絞り込み。3つの質問で、合いそうな順に並び替え |
| 相場 `/pricing/` | 国内、海外、募集サイト、他の国の公開価格をグラフで比較 |
| 試算 `/simulator/` | 単価や件数を動かして、利益・実効時給・損益分岐を計算 |
| 手順書 `/playbooks/` | 6つの始め方。チェックの記録はブラウザに保存 |
| 事例 `/cases/` | 投稿、売却、他国の数字を、出典の信頼度つきで一覧 |

掲載している金額は公開価格や報告値です。収益を保証するものではありません。

## 手元で動かす

Node.js 22.23.4 以上が必要です（推奨版は `.node-version`）。

```bash
npm ci
npm run dev        # http://localhost:4321
npm run validate   # data/ の検証
npm run build      # 検証してから dist/ に書き出し
npm run preview    # 書き出した結果を確認（検索はこちらで動きます）
```

アクセス解析（Google アナリティクス 4）は初期状態で無効です。使う場合だけ、ビルド時の環境変数か `.env` に `PUBLIC_GA_MEASUREMENT_ID` として自分の測定IDを設定してください（[.env.example](./.env.example)）。

| コマンド | 内容 |
| --- | --- |
| `npm run typecheck` | 型の検査 |
| `npm run check:content` | MDXの混入、秘密情報、ローカルの絶対パスの検査 |
| `npm run check:links` | 書き出したサイト内のリンク切れ検査（ビルド後） |
| `npm run screenshots` | 主要画面の撮影と操作の確認（`npm run preview` の起動中に実行） |

## データの形

```text
data/
  methods/<id>.yaml    手法（1ファイルに1件）
  pricing/<種類>.yaml  公開価格
  cases/<種類>.yaml    事例
  fx.yaml              円換算に使うレート
schemas/schema.mjs     型の定義（サイトと検証の両方で使用）
src/content/docs/      手順書と案内（Markdown）
```

すべての出典に、URL、確認日、信頼度、本文を確認したかを記録します。

| `evidence` | 表示 | 意味 |
| --- | --- | --- |
| `official` | 公式 | 売り手、公的機関、掲載元が自分のページで公表 |
| `press` | 報道 | 報道機関の記事 |
| `self_reported` | 自己申告 | 本人の投稿や発言だけ |
| `secondary` | 二次 | 第三者のまとめ、集計、検索結果の要約 |
| `estimate` | 推定 | 編集部の見立て、意見 |

検証では、本文を確認していない出典を `official` / `press` にすると失敗します。手法のバッジが出典より強く見えることも防いでいます。

## 使っている技術

[Astro](https://astro.build/) / [Starlight](https://starlight.astro.build/) / React / Tailwind CSS v4 / Radix UI / Motion / Recharts / Lucide / Zod。ライセンスは [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) にまとめています。

## 参加する

情報の追加や訂正を歓迎します。出典と利害関係の書き方は [CONTRIBUTING.md](./CONTRIBUTING.md) を読んでください。

## 今後の予定

- 手法を2〜4件選んで並べる比較表
- 未収録の候補の調査: SNS運用代行、補助金の活用支援、AI音楽、ホワイトラベル再販
- 価格の再確認と、確認日が古い情報の表示
- 大手コンサルティング会社やシステム会社の公開価格
- 利益率の公開データの収集

## ライセンス

- コード: [MIT](./LICENSE)
- 文章と構造化データ: [CC BY-SA 4.0](./LICENSE-CONTENT)。第三者のページ、商標、事実そのものは対象外です。
