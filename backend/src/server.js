import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import tasksRouter from "./routes/tasksRouters.js";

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

app.use("/api", (req, res, next) => {
  const lockKey = process.env.APP_LOCK_KEY;
  if (lockKey && req.headers["x-app-key"] !== lockKey) {
    return res
      .status(401)
      .json({ message: "Ứng dụng đang khoá. Vui lòng nhập mã mở khoá." });
  }
  next();
});

app.use("/api/tasks", tasksRouter);

if (!process.env.VERCEL) {
  ensureDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server bắt đầu trên cổng ${PORT}`);
    });
  });
}

export default app;
