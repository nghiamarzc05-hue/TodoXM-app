import { AlertTriangle, ClipboardList, RotateCcw } from "lucide-react";
import { TaskCard } from "./TaskCard";
import { Button } from "./ui/button";
import { Card } from "./ui/primitives";

export function TaskList({
  tasks,
  statusFilter,
  loading,
  error,
  onRetry,
  onTaskChanged,
}) {
  if (loading) {
    return (
      <Card className="p-10 text-center text-sm text-slate-400">
        Đang tải danh sách nhiệm vụ...
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-8 sm:p-10 text-center space-y-4 border-red-200/80 bg-red-50/40">
        <AlertTriangle className="size-10 mx-auto text-red-500" />
        <div className="space-y-1">
          <p className="text-sm sm:text-base font-semibold text-red-700">
            Không thể tải danh sách nhiệm vụ
          </p>
          <p className="text-xs sm:text-sm text-red-600/90 break-words">
            {error}
          </p>
        </div>
        {onRetry && (
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="border-red-200 text-red-700 hover:bg-red-50"
          >
            <RotateCcw className="size-4" />
            Thử lại
          </Button>
        )}
      </Card>
    );
  }

  if (!tasks || tasks.length === 0) {
    const emptyText =
      statusFilter === "active"
        ? "Không có nhiệm vụ nào đang làm."
        : statusFilter === "complete"
        ? "Chưa có nhiệm vụ nào hoàn thành."
        : "Chưa có nhiệm vụ nào. Hãy thêm nhiệm vụ đầu tiên!";

    return (
      <Card className="p-10 text-center space-y-2">
        <ClipboardList className="size-10 mx-auto text-slate-300" />
        <p className="text-sm font-medium text-slate-600">{emptyText}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard key={task._id} task={task} onTaskChanged={onTaskChanged} />
      ))}
    </div>
  );
}
