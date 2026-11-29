# TodoXM-app — MERN Stack Todo App

## 概要

MERNスタック（MongoDB / Express / React / Node.js）で開発した、フルスタックのタスク管理アプリです。フロントエンドとAPIを1つのVercelプロジェクトにまとめてデプロイし、データベースはMongoDB Atlasに接続しています。

- **デモ: https://todoxm-app.vercel.app**

### 機能

- タスクのCRUD（追加・編集・削除・完了切替）
- 状態フィルタ（すべて / 進行中 / 完了）と期間フィルタ（今日 / 週間 / 月間 / すべて）
- ページネーション（1ページ4件）
- 件数表示（進行中・完了）

### 使用技術

- フロントエンド: React 19 (Vite) / Tailwind CSS 4 / Axios / Sonner
- バックエンド: Node.js / Express / Mongoose（REST API）
- データベース: MongoDB Atlas
- デプロイ: Vercel（フロントエンド + サーバーレスAPIを同一プロジェクトで運用）

### 工夫した点

- Vercelのサーバーレス構成に合わせ、フロントエンドの静的配信とAPI（`api/index.js`）をリライトで振り分ける単一プロジェクト構成にしました。
- DB接続はリクエストごとに確認する実装にし、コールドスタート時でも安定して応答できるようにしています。

### 構成

```
frontend/   Reactアプリ（Vite + Tailwind CSS 4）
backend/    Express API — routes / controllers / model（src/配下）
api/        Vercelサーバーレス関数のエントリポイント
vercel.json ビルドとリライトの設定
```

---

## Giới thiệu (Tiếng Việt)

App quản lý công việc full-stack MERN: giao diện React và API Express chạy chung trên một project Vercel, dữ liệu lưu thật vào MongoDB Atlas.

### Tính năng

- CRUD công việc đầy đủ (thêm, sửa, xoá, đánh dấu hoàn thành)
- Lọc theo trạng thái (tất cả / đang làm / đã xong) và theo thời gian (hôm nay / tuần này / tháng này / tất cả)
- Phân trang (4 việc mỗi trang)
- Hiển thị số việc đang làm / đã xong

### Cách chạy ở máy local

Backend (tạo file `backend/.env` chứa `MONGO_URI=<chuỗi kết nối MongoDB Atlas>`, mẫu ở `backend/.env.example`):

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
