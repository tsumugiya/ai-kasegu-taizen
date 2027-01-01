# AIで稼ぐ方法大全

AIで稼ぐ手法を出典つきのデータで比較できる図鑑です。手法・価格・事例は `data/`、検証用の型は `schemas/schema.mjs`、手順書は `src/content/docs/` にあります。出典のURL、確認日、信頼度、本文の確認有無を記録し、公開価格や報告値を収益の保証として扱わないでください。

## 開発と検証

Node.js 22.23.4 以上を使います。推奨版は `.node-version` を参照してください。

- `npm ci` で依存関係を導入し、`npm run dev` で開発サーバーを起動します。
- `npm run validate` でデータ、`npm run check:content` で公開内容、`npm run typecheck` で型を検査します。
- `npm run build` でデータを検証して `dist/` に出力し、`npm run check:links` で内部リンクを検査します。検索機能は `npm run preview` で確認します。

公開リポジトリです。ファイル、コミットメッセージ、PRに個人の絶対パス、APIキー、トークン、その他の秘密値、非公開の社内情報や顧客情報を含めないでください。

## Claude Code・Codex・Antigravity（agy）の共通設定

共通の指示はこのファイルで管理します。スキルは `.agents/skills/<name>/SKILL.md` に追加し、先頭のYAML frontmatterに `name` と `description` を記載してください。

Claude Code から同じスキルを参照するには、Python 3.11 以上で次を実行します。

```sh
python tools/ai_harness.py --setup
python tools/ai_harness.py --check
python tools/test_ai_harness.py
```

`--setup` は `.claude/skills` から `.agents/skills` へのリンクを作成します。Windows ではジャンクションを使います。既存の実ディレクトリや異なるリンクがある場合は上書きせずに停止します。`--check` は確認だけを行います。
