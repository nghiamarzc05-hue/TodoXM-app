import { useState } from "react";
import { Calendar, CheckCircle2, Circle, SquarePen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/axios";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Card, Input } from "./ui/primitives";

export function TaskCard({ task, onTaskChanged }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [busy, setBusy] = useState(false);
  const isComplete = task.status === "complete";

  const handleToggleStatus = async () => {
    if (busy) return;
    const nextStatus = isComplete ? "active" : "complete";
    setBusy(true);
    try {
      await api.put(`/tasks/${task._id}`, { status: nextStatus });
      toast.success(
        nextStatus === "complete"
          ? `Đã hoàn thành "${task.title}"`
          : `Đã chuyển "${task.title}" sang chưa hoàn thành`
      );
      onTaskChanged();
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error("Lỗi khi cập nhật trạng thái:", error);
        toast.error("Không thể cập nhật trạng thái nhiệm vụ.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTitle = async () => {
    if (busy) return;
    const trimmed = editTitle.trim();
    if (!trimmed || trimmed === task.title) {
      setEditTitle(task.title);
      setIsEditing(false);
      return;
    }

    setBusy(true);
    try {
      await api.put(`/tasks/${task._id}`, { title: trimmed });
      toast.success("Đã cập nhật nội dung nhiệm vụ.");
      setIsEditing(false);
      onTaskChanged();
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error("Lỗi khi sửa nhiệm vụ:", error);
        toast.error("Không thể cập nhật nhiệm vụ.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await api.delete(`/tasks/${task._id}`);
      toast.success("Nhiệm vụ đã được xóa.");
      onTaskChanged();
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error("Lỗi khi xóa nhiệm vụ:", error);
        toast.error("Không thể xóa nhiệm vụ.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSaveTitle();
    } else if (e.key === "Escape") {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  return (
    <Card className="group p-4 hover:shadow-md transition-all">
      <div className="flex items-start gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleToggleStatus}
          disabled={busy}
          className={cn(
            "rounded-full shrink-0",
            isComplete
              ? "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              : "text-slate-400 hover:text-violet-600"
          )}
          aria-label="Đổi trạng thái"
        >
          {isComplete ? (
            <CheckCircle2 className="size-5" />
          ) : (
            <Circle className="size-5" />
          )}
        </Button>

        <div className="flex-1 min-w-0 pt-1 sm:pt-0.5">
          {isEditing ? (
            <Input
              autoFocus
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSaveTitle}
              onKeyDown={handleKeyDown}
              className="h-9"
            />
          ) : (
            <p
              className={cn(
                "text-sm sm:text-base font-medium break-words",
                isComplete && "line-through text-slate-400"
              )}
            >
              {task.title}
            </p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
            <Calendar className="size-3 shrink-0" />
            <span>{new Date(task.createdAt).toLocaleString("vi-VN")}</span>
            {task.completedAt && (
              <span>
                • Xong lúc {new Date(task.completedAt).toLocaleString("vi-VN")}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              setIsEditing(true);
              setEditTitle(task.title);
            }}
            disabled={busy}
            aria-label="Chỉnh sửa"
          >
            <SquarePen className="size-4" />
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={handleDelete}
            disabled={busy}
            aria-label="Xóa"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
