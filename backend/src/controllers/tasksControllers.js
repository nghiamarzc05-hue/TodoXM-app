import crypto from "crypto";
import Task from "../models/Task.js";
import { isMongoConnected } from "../config/db.js";

// In-memory store used when MONGO_URI is not configured
const now = Date.now();
let memoryTasks = [
  {
    _id: crypto.randomUUID(),
    title: "Hoàn thành API CRUD với Express & MongoDB",
    status: "complete",
    completedAt: new Date(now - 3600 * 1000).toISOString(),
    createdAt: new Date(now - 7200 * 1000).toISOString(),
    updatedAt: new Date(now - 3600 * 1000).toISOString(),
  },
  {
    _id: crypto.randomUUID(),
    title: "Xây dựng giao diện TodoX với React & Tailwind CSS 4",
    status: "active",
    completedAt: null,
    createdAt: new Date(now - 1800 * 1000).toISOString(),
    updatedAt: new Date(now - 1800 * 1000).toISOString(),
  },
  {
    _id: crypto.randomUUID(),
    title: "Kiểm tra tính năng lọc theo ngày và phân trang",
    status: "active",
    completedAt: null,
    createdAt: new Date(now - 600 * 1000).toISOString(),
    updatedAt: new Date(now - 600 * 1000).toISOString(),
  },
];

const getStartDateForFilter = (filter) => {
  const current = new Date();
  switch (filter) {
    case "today":
      return new Date(current.getFullYear(), current.getMonth(), current.getDate());
    case "week": {
      const mondayOffset = current.getDay() === 0 ? 6 : current.getDay() - 1;
      const monday = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() - mondayOffset
      );
      return monday;
    }
    case "month":
      return new Date(current.getFullYear(), current.getMonth(), 1);
    case "all":
    default:
      return null;
  }
};

export const getAllTasks = async (req, res) => {
  const { filter = "today", status = "all", page = "1", limit = "4" } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 4));
  const startDate = getStartDateForFilter(filter);

  try {
    if (isMongoConnected()) {
      const dateQuery = startDate ? { createdAt: { $gte: startDate } } : {};
      const statusQuery =
        status === "active" || status === "complete" ? { status } : {};

      const [result] = await Task.aggregate([
        { $match: dateQuery },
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

    // In-memory fallback
    const dateFiltered = memoryTasks.filter((t) =>
      startDate ? new Date(t.createdAt) >= startDate : true
    );
    const activeCount = dateFiltered.filter((t) => t.status === "active").length;
    const completeCount = dateFiltered.filter((t) => t.status === "complete").length;

    const statusFiltered = dateFiltered
      .filter((t) => (status === "active" || status === "complete" ? t.status === status : true))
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
    return res.status(500).json({ message: "Lỗi hệ thống khi lấy danh sách nhiệm vụ" });
  }
};

export const createTask = async (req, res) => {
  try {
    const title = req.body?.title?.trim();
    if (!title) {
      return res.status(400).json({ message: "Vui lòng nhập tiêu đề nhiệm vụ" });
    }

    if (isMongoConnected()) {
      const task = new Task({ title });
      const newTask = await task.save();
      return res.status(201).json(newTask);
    }

    const timestamp = new Date().toISOString();
    const newTask = {
      _id: crypto.randomUUID(),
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
    const { title, status } = req.body || {};

    const updates = {};
    if (typeof title === "string") {
      const trimmed = title.trim();
      if (!trimmed) {
        return res.status(400).json({ message: "Tiêu đề nhiệm vụ không được để trống" });
      }
      updates.title = trimmed;
    }
    if (status === "active" || status === "complete") {
      updates.status = status;
      updates.completedAt = status === "complete" ? new Date() : null;
    }

    if (isMongoConnected()) {
      const updatedTask = await Task.findByIdAndUpdate(id, updates, { new: true });
      if (!updatedTask) {
        return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
      }
      return res.status(200).json(updatedTask);
    }

    const index = memoryTasks.findIndex((t) => t._id === id);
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
    return res.status(500).json({ message: "Lỗi hệ thống khi cập nhật nhiệm vụ" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      const deletedTask = await Task.findByIdAndDelete(id);
      if (!deletedTask) {
        return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
      }
      return res.status(200).json({ message: "Xóa nhiệm vụ thành công", task: deletedTask });
    }

    const index = memoryTasks.findIndex((t) => t._id === id);
    if (index === -1) {
      return res.status(404).json({ message: "Nhiệm vụ không tồn tại" });
    }
    const [deletedTask] = memoryTasks.splice(index, 1);
    return res.status(200).json({ message: "Xóa nhiệm vụ thành công", task: deletedTask });
  } catch (error) {
    console.error("Lỗi khi gọi deleteTask:", error);
    return res.status(500).json({ message: "Lỗi hệ thống khi xóa nhiệm vụ" });
  }
};
