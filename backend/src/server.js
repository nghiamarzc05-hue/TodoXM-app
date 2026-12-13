import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRouter from "./routes/authRouters.js";
import tasksRouter from "./routes/tasksRouters.js";

if (!process.env.JWT_SECRET) {
  console.error("LỖI CẤU HÌNH: Thiếu biến môi trường JWT_SECRET.");
  if (!process.env.VERCEL) {
    process.exit(1);
  }
}

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_CONNECTIONSTRING;
const isProduction =
  Boolean(process.env.VERCEL) || process.env.NODE_ENV === "production";

if (isProduction && !MONGO_URI) {
  console.error(
    "LỖI CẤU HÌNH: production thiếu MONGO_URI/MONGODB_CONNECTIONSTRING — đã tắt chế độ lưu tạm trên bộ nhớ."
  );
}

const app = express();

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "16kb" }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

const ensureDB = () => connectDB();

app.use(async (req, res, next) => {
  if (isProduction && !MONGO_URI) {
    return res
      .status(503)
      .json({ message: "Máy chủ chưa được cấu hình cơ sở dữ liệu." });
  }
  const connected = await ensureDB();
  if (!connected && MONGO_URI) {
    return res
      .status(503)
      .json({ message: "Không kết nối được cơ sở dữ liệu, vui lòng thử lại." });
  }
  next();
});

app.use("/api/auth", authRouter);
app.use("/api/tasks", tasksRouter);

app.use((err, req, res, next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Dữ liệu JSON không hợp lệ." });
  }
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ message: "Dữ liệu gửi lên quá lớn." });
  }
  console.error("Lỗi không xác định:", err?.message || "Unknown");
  return res.status(500).json({ message: "Lỗi hệ thống, vui lòng thử lại." });
});

if (!process.env.VERCEL) {
  ensureDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server bắt đầu trên cổng ${PORT}`);
    });
  });
}

export default app;
