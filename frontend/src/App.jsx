import { useCallback, useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import api from "@/lib/axios";
import { Header } from "./components/Header";
import { AddTask } from "./components/AddTask";
import { StatsAndFilters } from "./components/StatsAndFilters";
import { TaskList } from "./components/TaskList";
import { TaskListPagination } from "./components/TaskListPagination";
import { DateTimeFilter } from "./components/DateTimeFilter";
import { Footer } from "./components/Footer";

export function App() {
  const [tasks, setTasks] = useState([]);
  const [activeCount, setActiveCount] = useState(0);
  const [completeCount, setCompleteCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("today");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await api.get("/tasks", {
        params: {
          filter: dateFilter,
          status: statusFilter,
          page,
          limit: 4,
        },
      });

      const data = res.data;
      setTasks(data.tasks || []);
      setActiveCount(data.activeCount || 0);
      setCompleteCount(data.completeCount || 0);
      setTotalPages(data.totalPages || 1);

      if (page > (data.totalPages || 1)) {
        setPage(data.totalPages || 1);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách nhiệm vụ:", error);
      toast.error("Không thể kết nối tới máy chủ backend.");
    } finally {
      setLoading(false);
    }
  }, [dateFilter, statusFilter, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleStatusFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleDateFilterChange = (nextDate) => {
    setDateFilter(nextDate);
    setPage(1);
  };

  return (
    <>
      <Toaster richColors position="top-right" />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:py-14 space-y-6">
        <Header />

        <AddTask onTaskAdded={fetchTasks} />

        <StatsAndFilters
          activeCount={activeCount}
          completeCount={completeCount}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
        />

        <TaskList
          tasks={tasks}
          statusFilter={statusFilter}
          loading={loading}
          onTaskChanged={fetchTasks}
        />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <TaskListPagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
          <div className="sm:ml-auto">
            <DateTimeFilter
              dateFilter={dateFilter}
              onDateFilterChange={handleDateFilterChange}
            />
          </div>
        </div>

        <Footer activeCount={activeCount} completeCount={completeCount} />
      </main>
    </>
  );
}

export default App;
