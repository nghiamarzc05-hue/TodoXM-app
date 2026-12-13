# フルスタックToDoアプリ「TodoXM-app」

> AIを活用しながら開発し、企画・設計判断と動作確認は自分で行っています。

MERNスタック（MongoDB / Express / React / Node.js）で開発した、フルスタックのタスク管理アプリです。ユーザー登録・ログイン機能を備え、各ユーザーは自分のタスクだけを管理できます。

- **デモ:** https://todoxm-app.vercel.app
- **ポートフォリオ:** https://nghiamarzc05-hue.github.io/portfolio/

## 目的

オンライン講座で学んだMERNスタックの基礎を、実際に公開して使えるアプリに仕上げることが目的です。講座の課題をそのまま写すのではなく、マルチユーザー対応やセキュリティなど、実運用で必要になる要素を自分で追加しました。

## 担当範囲

講座プロジェクトを土台に、以下を自分で設計・実装しました（講座版にアカウント機能はありませんでした）。

- ユーザー登録・ログイン（メール認証、パスワードはbcryptでハッシュ化、セッションはJWT）
- 全タスクAPIの認証必須化と、ユーザーごとのデータ分離
- タスクCRUD、状態フィルタ（すべて / 進行中 / 完了）、期間フィルタ（今日 / 週間 / 月間 / すべて）
- ページネーション（1ページ4件）、進行中・完了の件数表示
- モバイル対応UIと基本PWA（ホーム画面への追加）
- フロントエンドとAPIを1つのVercelプロジェクトに統合したデプロイ構成

## 使用技術

- フロントエンド: React 19 (Vite) / Tailwind CSS 4 / Axios / Sonner
- バックエンド: Node.js / Express / Mongoose（REST API）
- 認証: bcryptjs / JWT（jsonwebtoken）
- データベース: MongoDB Atlas
- デプロイ: Vercel（静的配信 + サーバーレスAPI）

## 工夫した点

- **データ分離の徹底:** 検索・追加・更新・削除の全てをログインユーザー本人のデータだけに限定し、他人のタスクIDを指定した場合は存在しないものとして404を返します。
- **正直なエラー処理:** DB接続はリクエストごとに確認し、接続できていない場合はサンプルデータでごまかさず503エラーを返します。`JWT_SECRET` 未設定時は起動を止めます。
- **モバイルでの操作性:** 幅390px前後で検証し、長いタスク名の折り返し、40×40pxのタップ領域、ヘッダーと重ならないトースト配置に対応しました。

## 今後改善したい点

- 自動テスト（APIの分離・認証まわり）を追加すること
- 入力バリデーションとエラーメッセージをさらに丁寧にすること
- リマインダーなど、タスク管理として便利な機能を足すこと

## ローカル実行

`backend/.env` に `MONGO_URI`（MongoDB Atlas接続文字列）と `JWT_SECRET`（JWT署名用の秘密鍵、値はリポジトリに含めない）を設定してください。

```bash
cd backend && npm install && npm run dev   # http://localhost:5001
cd frontend && npm install && npm run dev  # http://localhost:5173
```

## 学習元

MTikCode「Học Cách Làm Dự Án Fullstack MERN 2025」: https://www.youtube.com/watch?v=L3a9c8M55Fo
