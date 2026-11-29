import mongoose from "mongoose";

/**
 * Connect to MongoDB when MONGO_URI is configured; otherwise run with in-memory storage.
 */
export const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_CONNECTIONSTRING;

  if (!uri) {
    console.log(
      "Chưa cấu hình MONGO_URI trong .env — đang chạy ở chế độ lưu tạm trên bộ nhớ (in-memory)."
    );
    return false;
  }

  try {
    await mongoose.connect(uri);
    console.log("Liên kết CSDL MongoDB thành công!");
    return true;
  } catch (error) {
    console.error("Lỗi khi kết nối CSDL MongoDB:", error.message);
    process.exit(1);
  }
};

export const isMongoConnected = () => mongoose.connection.readyState === 1;
