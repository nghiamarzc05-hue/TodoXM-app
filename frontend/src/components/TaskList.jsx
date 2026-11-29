import { ClipboardList } from "lucide-react";
import { TaskCard } from "./TaskCard";
import { Card } from "./ui/primitives";

export function TaskList({ tasks, statusFilter, loading, onTaskChanged }) {
  if (loading) {
    return (
      <Card className="p-10 text-center text-sm text-slate-400">
        Đang tải danh sách nhiệm vụ...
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
