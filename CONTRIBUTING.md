# 参加のしかた

手法、価格、事例、手順書の追加と訂正を受け付けています。大きな変更は、先にIssueで相談してください。

## 守ること

1. **出典を付ける。** 金額や件数には、`https` のURLと、自分で開いた日を書きます。
2. **作らない。** 想像の事例、推測の利益、実在しない顧客の声は受け付けません。分からない価格は `null` にします。
3. **自己申告を明示する。** 本人の投稿や発言だけの数字は `self_reported` にします。自分の実績を書くときも同じです。
4. **利害関係を書く。** 自分の会社、取引先、紹介料のあるサービスは、Pull Requestに必ず書きます。
5. **転載しない。** 投稿の本文、記事の文章、スクリーンショット、ロゴは入れません。自分の言葉による短い要約とリンクにします。
6. **個人情報と秘密を入れない。** 顧客名、連絡先、APIキー、自分のパソコンの絶対パスは書きません。
7. **保証しない。** 「必ず稼げる」「誰でも月◯万円」と読める表現は使いません。

**MDXは受け付けません。** MDXはビルド時に任意のコードを動かせるため、投稿できる形式はYAMLとMarkdownだけです。

## 手法を追加する

`data/methods/<id>.yaml` を1つ作ります。ファイル名と `id` は同じにし、`no` は最後の番号の次を使います。既存のファイルを写して始めるのが確実です。

```yaml
price:
  jp:
    currency: JPY
    unit: month        # month / project / hour / person / item / minute / rate
    min: 100000
    max: null          # 上限の記載がなければ null（「〜」と表示）
    note: 月額の公開例
  global: null         # 分からなければ null（「不明」と表示）
evidence: official     # sources のどれかと同じ区分
sources:
  - title: 提供元の料金ページ
    url: https://example.com/pricing
    evidence: official # official / press / self_reported / secondary / estimate
    body_checked: true # 検索結果の要約だけなら false
    checked_at: 2026-12-25
```

`estimates` は難易度などの推定値です。調査した数字と混ぜないでください。`icon` に使える名前は `src/components/ui/method-icon.tsx` にあります。

## 価格と事例を追加する

`data/pricing/` と `data/cases/` の、当てはまるファイルの末尾に足します。

- 税込、税抜、免税、不明を `tax` で区別します。
- 自社発表のプレスリリースは、`press` ではなく `official` にします。
- 事例の `kind` で、自己申告、案件の掲示、告知、二次情報などを分けます。

## 手順書を直す

`src/content/docs/playbooks/` のMarkdownを編集します。チェックリストの `id` を変えると、読者の記録が消えます。文章だけを直すときは `id` を残してください。

## 送る前の確認

```bash
npm ci
npm run check:content
npm run typecheck
npm run build
npm run check:links
```

GitHubの画面だけで編集した場合は、Pull Requestの自動検査で確認できます。

## ライセンスへの同意

Pull Requestを送ると、コードを [MIT](./LICENSE)、文章とデータを [CC BY-SA 4.0](./LICENSE-CONTENT) で提供することに同意したものとします。提供する権利がある内容だけを送ってください。

## 掲載内容の訂正・削除

掲載された事業者や投稿者の方は、Issueの「データの訂正」から知らせてください。非公開の情報や個人情報は、Issueに書かないでください。
