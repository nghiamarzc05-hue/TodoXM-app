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
  const [locked, setLocked] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [unlockError, setUnlockError] = useState(false);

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
      if (error.response?.status === 401) {
        if (localStorage.getItem("todoxm-app-key")) {
          setUnlockError(true);
        }
        setLocked(true);
      } else {
        console.error("Lỗi khi tải danh sách nhiệm vụ:", error);
        toast.error("Không thể kết nối tới máy chủ backend.");
      }
    } finally {
      setLoading(false);
    }
  }, [dateFilter, statusFilter, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const onLocked = () => setLocked(true);
    window.addEventListener("todoxm-locked", onLocked);
    return () => window.removeEventListener("todoxm-locked", onLocked);
  }, []);

  const handleUnlock = (e) => {
    e.preventDefault();
    const value = keyInput.trim();
    if (!value) return;
    localStorage.setItem("todoxm-app-key", value);
    setKeyInput("");
    setUnlockError(false);
    setLocked(false);
    setLoading(true);
    fetchTasks();
  };

  const handleStatusFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleDateFilterChange = (nextDate) => {
    setDateFilter(nextDate);
    setPage(1);
  };

  if (locked) {
    return (
      <>
        <Toaster richColors position="top-right" />
        <main className="mx-auto max-w-md px-4 py-16">
          <form
            onSubmit={handleUnlock}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h1 className="text-center text-2xl font-bold">
              🔒 TodoXM-app đang khoá
            </h1>
            <p className="text-center text-sm text-slate-500">
              Nhập mã mở khoá để tiếp tục.
            </p>
            {unlockError && (
              <p className="text-center text-sm text-red-500">
                Mã mở khoá chưa đúng, thử lại nhé.
              </p>
            )}
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Mã mở khoá"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-violet-500"
              autoFocus
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-violet-600 px-3 py-2 font-medium text-white hover:bg-violet-700"
            >
              Mở khoá
            </button>
          </form>
        </main>
      </>
    );
  }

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
