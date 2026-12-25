---
title: コメント欄の設定
description: 運営者向けに、Giscusのコメント欄を有効にする手順をまとめました。
sidebar: { order: 3 }
---

コメント欄には[Giscus](https://giscus.app/ja)を使います。コメントはGitHub Discussionsに保存されます。リポジトリの管理者が次の手順で有効にします。

1. リポジトリを公開し、Settings の Features で Discussions を有効にします。
2. [giscus App](https://github.com/apps/giscus)を、このリポジトリだけに導入します。
3. Discussions に、コメント用のカテゴリを作ります。形式は Announcements がおすすめです。新しいスレッドを作れる人を、管理者とgiscusに限れます。
4. [giscus.app](https://giscus.app/ja)でリポジトリとカテゴリを選び、表示された2つのIDを控えます。
5. ビルドする環境に、次の値を設定します。

```text
PUBLIC_GISCUS_REPO_ID=（data-repo-id の値）
PUBLIC_GISCUS_CATEGORY=（カテゴリ名）
PUBLIC_GISCUS_CATEGORY_ID=（data-category-id の値）
```

IDは公開される識別子で、パスワードではありません。設定してビルドし直すと、手順書と各手法のページにコメント欄が表示されます。
