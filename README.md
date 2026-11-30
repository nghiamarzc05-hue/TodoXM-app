# TodoXM-app — MERN Stack Todo App

## 概要

MERNスタック（MongoDB / Express / React / Node.js）で開発した、フルスタックのタスク管理アプリです。ユーザー登録・ログイン機能を備え、各ユーザーは自分のタスクだけを管理できます。フロントエンドとAPIを1つのVercelプロジェクトにまとめてデプロイし、データベースはMongoDB Atlasに接続しています。

- **デモ: https://todoxm-app.vercel.app**

### 機能

- ユーザー登録・ログイン（JWT認証）
- タスクのCRUD（追加・編集・削除・完了切替）
- 状態フィルタ（すべて / 進行中 / 完了）と期間フィルタ（今日 / 週間 / 月間 / すべて）
- ページネーション（1ページ4件）
- 件数表示（進行中・完了）
- モバイル対応UI（長いタイトルの折り返し表示、40pxのタップ領域、ヘッダーを隠さないトースト配置）と基本PWA（ホーム画面への追加対応）

### 使用技術

- フロントエンド: React 19 (Vite) / Tailwind CSS 4 / Axios / Sonner / Web App Manifest（基本PWA）
- バックエンド: Node.js / Express / Mongoose（REST API）
- 認証: bcryptjs（パスワードのハッシュ化）/ JWT（jsonwebtoken）
- データベース: MongoDB Atlas
- デプロイ: Vercel（フロントエンド + サーバーレスAPIを同一プロジェクトで運用）

### 工夫した点

- 全てのタスクAPIにログイン必須の認証ミドルウェアを付け、検索・追加・更新・削除の全てをログインユーザー本人のデータだけに限定しています。他人のタスクIDを指定した場合は存在しないものとして404を返します。
- パスワードは平文で保存せず、bcryptでハッシュ化して保存します。ログイン状態はJWTで管理し、フロントエンドはトークンをlocalStorageに保持します。
- Vercelのサーバーレス構成に合わせ、フロントエンドの静的配信とAPI（`api/index.js`）をリライトで振り分ける単一プロジェクト構成にしました。
- DB接続はリクエストごとに確認する実装にし、接続できていない場合はサンプルデータでごまかさず、503エラーを正直に返します。
- 起動には環境変数 `JWT_SECRET` が必須で、未設定の場合はエラーを返して処理を続行しません。
- スマートフォン（幅390px前後）での操作性を検証し、長いタスク名の折り返し、編集・削除ボタンの40×40pxタップ領域確保、ヘッダーと重ならない右下トースト表示、`manifest.webmanifest`によるホーム画面追加に対応しました。

### 講座版からの改善点

元の講座プロジェクト（下記「Nguồn học」参照）からの主な変更・改善点です。

- ユーザーアカウント機能を追加しました（メール登録・ログイン、パスワードはbcryptでハッシュ化、認証はJWT）。講座版にアカウント機能はありませんでした。
- 全てのタスクAPIをログイン必須にし、データをユーザーごとに分離しました。他人のタスクに対する更新・削除には404を返します。
- フロントエンドとAPIを1つのVercelプロジェクトに統合し、サーバーレス構成で運用しています。
- DB接続をリクエストごとに確認し、未接続の場合はデータを誤魔化さず503エラーを返します。
- モバイル向けのタップ領域・折り返し表示・トースト配置の調整と、基本PWA（マニフェスト・アイコン）を追加しました。
- React 19 / Mongoose 9など、講座時点より新しいメジャーバージョンを採用しています。

### 構成

```
frontend/          Reactアプリ（Vite + Tailwind CSS 4）
  public/          PWAマニフェスト・アプリアイコン
backend/src/       Express API
  config/          DB接続
  models/          User / Task
  controllers/     auth / tasks
  routes/          auth / tasks
  middleware/      認証（requireAuth）
backend/scripts/   既存タスクの所有者割り当てスクリプト
api/index.js       Vercelサーバーレス用エントリ
vercel.json        ビルドとリライトの設定
```

### 環境変数

| 名前 | 用途 |
|---|---|
| `MONGO_URI` | MongoDB Atlasへの接続文字列 |
| `JWT_SECRET` | JWTの署名に使う秘密鍵（値はリポジトリに含めない） |

---

## Giới thiệu (Tiếng Việt)

App quản lý công việc full-stack MERN có tài khoản người dùng: giao diện React và API Express chạy chung trên một project Vercel, dữ liệu lưu thật vào MongoDB Atlas. Mỗi tài khoản chỉ thấy và quản lý được việc của chính mình.

### Tính năng

- Đăng ký / đăng nhập bằng email (mật khẩu băm bằng bcrypt, phiên đăng nhập bằng JWT)
- CRUD công việc đầy đủ (thêm, sửa, xoá, đánh dấu hoàn thành)
- Lọc theo trạng thái (tất cả / đang làm / đã xong) và theo thời gian (hôm nay / tuần này / tháng này / tất cả)
- Phân trang (4 việc mỗi trang)
- Hiển thị số việc đang làm / đã xong
- Tối ưu giao diện di động (tự xuống dòng tiêu đề dài, vùng bấm nút 40×40px, toast góc dưới phải không che Header) và hỗ trợ PWA cơ bản (thêm vào màn hình chính)

### Cách chạy ở máy local

Backend (tạo file `backend/.env` chứa `MONGO_URI=<chuỗi kết nối MongoDB Atlas>` và `JWT_SECRET=<chuỗi bí mật tự đặt>`, mẫu ở `backend/.env.example`):

```bash
cd backend
npm install
npm run dev        # http://localhost:5001
```

Frontend:

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

### Nguồn học

Dự án học tập theo khoá "Học Cách Làm Dự Án Fullstack MERN 2025: React + Node + MongoDB + Tailwind 4 + Shadcn" của MTikCode:
https://www.youtube.com/watch?v=L3a9c8M55Fo
