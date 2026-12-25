import { useCallback, useEffect, useRef, useState } from "react";
import { Toaster, toast } from "sonner";
import api, { TOKEN_KEY, USER_KEY } from "@/lib/axios";
import { AuthScreen } from "./components/AuthScreen";
import { Header } from "./components/Header";
import { AddTask } from "./components/AddTask";
import { StatsAndFilters } from "./components/StatsAndFilters";
import { TaskList } from "./components/TaskList";
import { TaskListPagination } from "./components/TaskListPagination";
import { DateTimeFilter } from "./components/DateTimeFilter";
import { Footer } from "./components/Footer";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.warn("Dữ liệu người dùng trong bộ nhớ trình duyệt bị lỗi, đã xoá.", err);
    localStorage.removeItem(USER_KEY);
    return null;
  }
};

const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readStoredUser);
  const [tasks, setTasks] = useState([]);
  const [activeCount, setActiveCount] = useState(0);
  const [completeCount, setCompleteCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("today");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const seq = useRef(0);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setTasks([]);
    setActiveCount(0);
    setCompleteCount(0);
    setPage(1);
    setFetchError(null);
  }, []);

  const fetchTasks = useCallback(async () => {
    if (!token) {
      setLoading(false);
      setFetchError(null);
      return;
    }

    setLoading(true);
    setFetchError(null);
    const id = ++seq.current;
    try {
      const res = await api.get("/tasks", {
        params: {
          filter: dateFilter,
          status: statusFilter,
          page,
          limit: 4,
          tz: TZ,
        },
      });
      if (id !== seq.current) return;

      const data = res.data;
      setTasks(data.tasks || []);
      setActiveCount(data.activeCount || 0);
      setCompleteCount(data.completeCount || 0);
      setTotalPages(data.totalPages || 1);

      if (page > (data.totalPages || 1)) {
        setPage(data.totalPages || 1);
      }
    } catch (error) {
      if (id !== seq.current) return;
      if (error.response?.status !== 401) {
        console.error("Lỗi khi tải danh sách nhiệm vụ:", error);
        const msg =
          error.response?.data?.message ||
          (error.response?.status === 503
            ? "Máy chủ đang tạm thời gián đoạn (503). Vui lòng thử lại."
            : "Không thể kết nối tới máy chủ backend.");
        setFetchError(msg);
        toast.error(msg);
      }
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [token, dateFilter, statusFilter, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (!token || user) return;
    api
      .get("/auth/me")
      .then((res) => {
        if (res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
        }
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          handleLogout();
        } else if (error.response?.status !== 401) {
          console.error("Lỗi khi lấy thông tin tài khoản:", error.message);
        }
      });
  }, [token, user, handleLogout]);

  useEffect(() => {
    const onUnauthorized = () => {
      setToken(null);
      setUser(null);
      setTasks([]);
      setActiveCount(0);
      setCompleteCount(0);
    };
    window.addEventListener("todoxm-unauthorized", onUnauthorized);
    return () =>
      window.removeEventListener("todoxm-unauthorized", onUnauthorized);
  }, []);

  const handleAuthSuccess = (authedUser) => {
    setToken(localStorage.getItem(TOKEN_KEY));
    setUser(authedUser);
    setPage(1);
    setStatusFilter("all");
    setDateFilter("today");
  };

  const handleStatusFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleDateFilterChange = (nextDate) => {
    setDateFilter(nextDate);
    setPage(1);
  };

  if (!token) {
    return (
      <>
        <Toaster richColors position="bottom-right" />
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      </>
    );
  }

  return (
    <>
      <Toaster richColors position="bottom-right" />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:py-14 space-y-6">
        <Header user={user} onLogout={handleLogout} />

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
          error={fetchError}
          onRetry={fetchTasks}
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
