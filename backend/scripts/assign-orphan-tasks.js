import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import User from "../src/models/User.js";
import Task from "../src/models/Task.js";

const run = async () => {
  const emailArg = process.argv[2]?.trim().toLowerCase();
  if (!emailArg) {
    console.error(
      "Cách dùng: node scripts/assign-orphan-tasks.js <email-nguoi-dung>"
    );
    process.exit(1);
  }

  const connected = await connectDB();
  if (!connected) {
    console.error("Không thể kết nối MongoDB. Kiểm tra MONGO_URI trong .env.");
    process.exit(1);
  }

  try {
    const user = await User.findOne({ email: emailArg });
    if (!user) {
      console.error(`Không tìm thấy tài khoản với email: ${emailArg}`);
      process.exit(1);
    }

    const result = await Task.updateMany(
      { $or: [{ user: { $exists: false } }, { user: null }] },
      { $set: { user: user._id } }
    );

    console.log(
      `Đã gán ${result.modifiedCount} nhiệm vụ cũ cho tài khoản ${user.email} (${user.name}).`
    );
  } finally {
    await mongoose.disconnect();
  }
};

run().catch((err) => {
  console.error("Lỗi khi chạy script:", err);
  process.exit(1);
});
