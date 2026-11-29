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
const app = express();

app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

const ensureDB = () => connectDB();

app.use(async (req, res, next) => {
  const connected = await ensureDB();
  const uriConfigured = Boolean(
    process.env.MONGO_URI || process.env.MONGODB_CONNECTIONSTRING
  );
  if (!connected && uriConfigured) {
    return res
      .status(503)
      .json({ message: "Không kết nối được cơ sở dữ liệu, vui lòng thử lại." });
  }
  next();
});

app.use("/api/auth", authRouter);
app.use("/api/tasks", tasksRouter);

if (!process.env.VERCEL) {
  ensureDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server bắt đầu trên cổng ${PORT}`);
    });
  });
}

export default app;
