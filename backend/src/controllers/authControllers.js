import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { isMongoConnected } from "../config/db.js";

// In-memory users when MONGO_URI is not configured (local dev without DB)
const memoryUsers = [];

export const findMemoryUserById = (id) =>
  memoryUsers.find((u) => u._id === id) || null;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("MISSING_JWT_SECRET");
  }
  return jwt.sign({ userId: String(userId) }, secret, {
    algorithm: "HS256",
    expiresIn: "7d",
  });
};

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
});

export const register = async (req, res) => {
  try {
    const rawName = req.body?.name;
    const rawEmail = req.body?.email;
    const password = req.body?.password;

    const name = typeof rawName === "string" ? rawName.trim() : "";
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    if (!name || name.length > 100) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập họ tên hợp lệ (tối đa 100 ký tự)." });
    }
    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: "Email không đúng định dạng." });
    }
    if (
      typeof password !== "string" ||
      password.length < 6 ||
      password.length > 128
    ) {
      return res
        .status(400)
        .json({ message: "Mật khẩu phải từ 6 đến 128 ký tự." });
    }

    if (isMongoConnected()) {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: "Email đã được sử dụng." });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, passwordHash });
      const token = signToken(user._id);
      return res.status(201).json({ token, user: formatUser(user) });
    }

    if (memoryUsers.some((u) => u.email === email)) {
      return res.status(409).json({ message: "Email đã được sử dụng." });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      _id: crypto.randomUUID(),
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    memoryUsers.push(newUser);
    const token = signToken(newUser._id);
    return res.status(201).json({ token, user: formatUser(newUser) });
  } catch (error) {
    if (error.message === "MISSING_JWT_SECRET") {
      return res
        .status(500)
        .json({ message: "Thiếu cấu hình JWT_SECRET trên máy chủ." });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email đã được sử dụng." });
    }
    console.error("Lỗi khi đăng ký:", error?.message || "Unknown");
    return res.status(500).json({ message: "Lỗi hệ thống khi đăng ký." });
  }
};

export const login = async (req, res) => {
  try {
    const rawEmail = req.body?.email;
    const password = req.body?.password;
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    if (
      !email ||
      email.length > 254 ||
      typeof password !== "string" ||
      !password ||
      password.length > 128
    ) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ email và mật khẩu." });
    }

    const user = isMongoConnected()
      ? await User.findOne({ email })
      : memoryUsers.find((u) => u.email === email);

    const valid = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

    if (!user || !valid) {
      return res
        .status(401)
        .json({ message: "Email hoặc mật khẩu không đúng" });
    }

    const token = signToken(user._id);
    return res.status(200).json({ token, user: formatUser(user) });
  } catch (error) {
    if (error.message === "MISSING_JWT_SECRET") {
      return res
        .status(500)
        .json({ message: "Thiếu cấu hình JWT_SECRET trên máy chủ." });
    }
    console.error("Lỗi khi đăng nhập:", error);
    return res.status(500).json({ message: "Lỗi hệ thống khi đăng nhập." });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = isMongoConnected()
      ? await User.findById(req.userId).select("-passwordHash")
      : findMemoryUserById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng." });
    }

    return res.status(200).json({ user: formatUser(user) });
  } catch (error) {
    console.error("Lỗi khi gọi getMe:", error);
    return res
      .status(500)
      .json({ message: "Lỗi hệ thống khi lấy thông tin tài khoản." });
  }
};
