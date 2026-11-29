import mongoose from "mongoose";

/**
 * Connect to MongoDB when MONGO_URI is configured; otherwise run with in-memory storage.
 * Safe to call on every request: returns immediately when already connected,
 * shares one in-flight attempt while connecting, and retries after a drop
 * (serverless instances lose their connection when frozen/thawed).
 */
let connectPromise = null;

mongoose.connection.on("disconnected", () => {
  connectPromise = null;
});

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_CONNECTIONSTRING;

  if (!uri) {
    console.log(
      "Chưa cấu hình MONGO_URI trong .env — đang chạy ở chế độ lưu tạm trên bộ nhớ (in-memory)."
    );
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    return true;
  }

  if (connectPromise && mongoose.connection.readyState === 2) {
    return connectPromise;
  }

  connectPromise = (async () => {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      console.log("Liên kết CSDL MongoDB thành công!");
      return true;
    } catch (error) {
      console.error("Lỗi khi kết nối CSDL MongoDB:", error.message);
      connectPromise = null;
      return false;
    }
  })();

  return connectPromise;
};

export const isMongoConnected = () => mongoose.connection.readyState === 1;
