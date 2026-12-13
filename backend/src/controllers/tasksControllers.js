import crypto from "crypto";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import { isMongoConnected } from "../config/db.js";

// In-memory store when MONGO_URI is not configured (starts empty, no sample data)
const memoryTasks = [];

const DEFAULT_TZ = process.env.DEFAULT_TZ || "Asia/Ho_Chi_Minh";

const zoneOffsetMs = (date, zone) => {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
    .formatToParts(date)
    .reduce((o, part) => ((o[part.type] = part.value), o), {});
  const wall = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return wall - Math.floor(date.getTime() / 1000) * 1000;
};

const resolveZone = (tz) => {
  if (typeof tz !== "string" || !tz) return DEFAULT_TZ;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TZ;
  }
};

export const getStartDateForFilter = (filter, tz) => {
  if (filter !== "today" && filter !== "week" && filter !== "month") return null;

  const zone = resolveZone(tz);
  const now = new Date();
  const off = zoneOffsetMs(now, zone);
  const wall = new Date(now.getTime() + off);
  const dayOfWeek = wall.getUTCDay();

  let day = wall.getUTCDate();
  if (filter === "week") day -= dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const isMonth = filter === "month";
  const midnightWall = Date.UTC(
    wall.getUTCFullYear(),
    wall.getUTCMonth(),
    isMonth ? 1 : day
  );
  const guess = midnightWall - off;
  return new Date(midnightWall - zoneOffsetMs(new Date(guess), zone));
};

export const getAllTasks = async (req, res) => {
  const { filter = "today", status = "all", page = "1", limit = "4", tz } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 4));
  const startDate = getStartDateForFilter(filter, tz);

  try {
    if (isMongoConnected()) {
      const baseMatch = {
        user: new mongoose.Types.ObjectId(req.userId),
        ...(startDate ? { createdAt: { $gte: startDate } } : {}),
      };
      const statusQuery =
        status === "active" || status === "complete" ? { status } : {};

      const [result] = await Task.aggregate([
        { $match: baseMatch },
        {
          $facet: {
            tasks: [
              { $match: statusQuery },
              { $sort: { createdAt: -1 } },
              { $skip: (pageNum - 1) * limitNum },
              { $limit: limitNum },
            ],
            filteredCount: [{ $match: statusQuery }, { $count: "count" }],
            activeCount: [{ $match: { status: "active" } }, { $count: "count" }],
            completeCount: [{ $match: { status: "complete" } }, { $count: "count" }],
          },
        },
      ]);

      const tasks = result.tasks || [];
      const totalFiltered = result.filteredCount[0]?.count || 0;
      const activeCount = result.activeCount[0]?.count || 0;
      const completeCount = result.completeCount[0]?.count || 0;
      const totalPages = Math.max(1, Math.ceil(totalFiltered / limitNum));

      return res.status(200).json({
        tasks,
        activeCount,
        completeCount,
        totalCount: activeCount + completeCount,
        page: pageNum,
        totalPages,
      });
    }

    const userTasks = memoryTasks.filter((t) => t.user === req.userId);
    const dateFiltered = userTasks.filter((t) =>
      startDate ? new Date(t.createdAt) >= startDate : true
    );
    const activeCount = dateFiltered.filter((t) => t.status === "active").length;
    const completeCount = dateFiltered.filter((t) => t.status === "complete").length;

    const statusFiltered = dateFiltered
      .filter((t) =>
        status === "active" || status === "complete" ? t.status === status : true
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const totalPages = Math.max(1, Math.ceil(statusFiltered.length / limitNum));
    const offset = (pageNum - 1) * limitNum;
    const tasks = statusFiltered.slice(offset, offset + limitNum);

    return res.status(200).json({
      tasks,
      activeCount,
      completeCount,
      totalCount: activeCount + completeCount,
      page: pageNum,
      totalPages,
    });
  } catch (error) {
    console.error("Lỗi khi gọi getAllTasks:", error);
    return res
      .status(500)
      .json({ message: "Lỗi hệ thống khi lấy danh sách nhiệm vụ" });
  }
};

export const createTask = async (req, res) => {
  try {
    const rawTitle = req.body?.title;
    const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
    if (!title || title.length > 500) {
      return res.status(400).json({
        message: "Vui lòng nhập tiêu đề nhiệm vụ hợp lệ (tối đa 500 ký tự).",
      });
    }

    if (isMongoConnected()) {
      const task = new Task({ title, user: req.userId });
      const newTask = await task.save();
      return res.status(201).json(newTask);
    }

    const timestamp = new Date().toISOString();
    const newTask = {
      _id: crypto.randomUUID(),
      user: req.userId,
      title,
      status: "active",
      completedAt: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    memoryTasks.unshift(newTask);
    return res.status(201).json(newTask);
  } catch (error) {
    console.error("Lỗi khi gọi createTask:", error);
    return res.status(500).json({ message: "Lỗi hệ thống khi tạo nhiệm vụ" });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({ message: "Dữ liệu cập nhật không hợp lệ." });
    }

    const allowedKeys = new Set(["title", "status"]);
    const keys = Object.keys(body);
    if (keys.length === 0 || keys.some((k) => !allowedKeys.has(k))) {
      return res.status(400).json({
        message: "Chỉ được phép cập nhật tiêu đề hoặc trạng thái nhiệm vụ.",
      });
    }

    const { title, status } = body;
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string") {
        return res
          .status(400)
          .json({ message: "Tiêu đề nhiệm vụ không hợp lệ." });
      }
      const trimmed = title.trim();
      if (!trimmed || trimmed.length > 500) {
        return res.status(400).json({
          message: "Tiêu đề nhiệm vụ không được để trống (tối đa 500 ký tự).",
        });
      }
      updates.title = trimmed;
    }

    if (status !== undefined) {
      if (status !== "active" && status !== "complete") {
        return res
          .status(400)
          .json({ message: "Trạng thái nhiệm vụ không hợp lệ." });
      }
      updates.status = status;
      updates.completedAt = status === "complete" ? new Date() : null;
    }

    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
      }
      const updatedTask = await Task.findOneAndUpdate(
        { _id: id, user: req.userId },
        updates,
        { new: true }
      );
      if (!updatedTask) {
        return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
      }
      return res.status(200).json(updatedTask);
    }

    const index = memoryTasks.findIndex(
      (t) => t._id === id && t.user === req.userId
    );
    if (index === -1) {
      return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
    }
    memoryTasks[index] = {
      ...memoryTasks[index],
      ...updates,
      completedAt:
        updates.completedAt instanceof Date
          ? updates.completedAt.toISOString()
          : updates.completedAt !== undefined
          ? updates.completedAt
          : memoryTasks[index].completedAt,
      updatedAt: new Date().toISOString(),
    };
    return res.status(200).json(memoryTasks[index]);
  } catch (error) {
    console.error("Lỗi khi gọi updateTask:", error);
    return res
      .status(500)
      .json({ message: "Lỗi hệ thống khi cập nhật nhiệm vụ" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
      }
      const deletedTask = await Task.findOneAndDelete({
        _id: id,
        user: req.userId,
      });
      if (!deletedTask) {
        return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
      }
      return res
        .status(200)
        .json({ message: "Xóa nhiệm vụ thành công", task: deletedTask });
    }

    const index = memoryTasks.findIndex(
      (t) => t._id === id && t.user === req.userId
    );
    if (index === -1) {
      return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
    }
    const [deletedTask] = memoryTasks.splice(index, 1);
    return res
      .status(200)
      .json({ message: "Xóa nhiệm vụ thành công", task: deletedTask });
  } catch (error) {
    console.error("Lỗi khi gọi deleteTask:", error);
    return res.status(500).json({ message: "Lỗi hệ thống khi xóa nhiệm vụ" });
  }
};
