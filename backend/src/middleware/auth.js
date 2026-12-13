import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import { isMongoConnected } from "../config/db.js";

export const requireAuth = async (req, res, next) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res
      .status(500)
      .json({ message: "Thiếu cấu hình JWT_SECRET trên máy chủ." });
  }

  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Vui lòng đăng nhập để tiếp tục." });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res
      .status(401)
      .json({ message: "Vui lòng đăng nhập để tiếp tục." });
  }

  let payload;
  try {
    payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch (err) {
    if (err?.name !== "TokenExpiredError" && err?.name !== "JsonWebTokenError") {
      console.error("Lỗi xác thực JWT:", err?.message || "Unknown");
    }
    return res
      .status(401)
      .json({ message: "Phiên đăng nhập đã hết hạn hoặc không hợp lệ." });
  }

  const userId = typeof payload?.userId === "string" ? payload.userId : "";
  if (!userId) {
    return res.status(401).json({ message: "Phiên đăng nhập không hợp lệ." });
  }

  if (isMongoConnected()) {
    try {
      const valid =
        mongoose.Types.ObjectId.isValid(userId) &&
        Boolean(await User.exists({ _id: userId }));
      if (!valid) {
        return res
          .status(401)
          .json({ message: "Tài khoản không còn tồn tại, vui lòng đăng nhập lại." });
      }
    } catch (err) {
      console.error("Lỗi kiểm tra người dùng trong DB:", err?.message || "Unknown");
      return res
        .status(503)
        .json({ message: "Không kiểm tra được phiên đăng nhập, vui lòng thử lại." });
    }
  }

  req.userId = userId;
  next();
};
