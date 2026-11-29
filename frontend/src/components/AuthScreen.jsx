import { useState } from "react";
import { LogIn, UserPlus } from "lucide-react";
import { toast } from "sonner";
import api, { TOKEN_KEY, USER_KEY } from "@/lib/axios";
import { Button } from "./ui/button";
import { Card, Input } from "./ui/primitives";

export function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === "register" && !trimmedName) {
      setErrorMessage("Vui lòng nhập họ tên.");
      return;
    }
    if (!trimmedEmail || !password) {
      setErrorMessage("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login"
          ? { email: trimmedEmail, password }
          : { name: trimmedName, email: trimmedEmail, password };

      const res = await api.post(endpoint, payload);
      const { token, user } = res.data;

      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));

      toast.success(
        mode === "login"
          ? `Chào mừng ${user.name} quay lại!`
          : `Đăng ký thành công! Xin chào ${user.name}.`
      );
      onAuthSuccess(user);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Không thể kết nối tới máy chủ. Vui lòng thử lại.";
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:py-16 space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
          TodoXM-app
        </h1>
        <p className="text-sm text-slate-500">
          Quản lý công việc cá nhân mọi lúc, mọi nơi
        </p>
      </div>

      <Card className="p-6 space-y-5">
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
          <Button
            type="button"
            size="sm"
            variant={mode === "login" ? "default" : "ghost"}
            onClick={() => switchMode("login")}
            className="w-full"
          >
            <LogIn className="size-4" />
            Đăng nhập
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "register" ? "default" : "ghost"}
            onClick={() => switchMode("register")}
            className="w-full"
          >
            <UserPlus className="size-4" />
            Đăng ký
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600">
                Họ tên
              </label>
              <Input
                type="text"
                placeholder="Nguyễn Văn A"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={submitting}
                autoFocus
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">Email</label>
            <Input
              type="email"
              placeholder="ban@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              autoFocus={mode === "login"}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">
              Mật khẩu
            </label>
            <Input
              type="password"
              placeholder={
                mode === "register" ? "Tối thiểu 6 ký tự" : "Nhập mật khẩu"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
            />
          </div>

          {errorMessage && (
            <p className="text-sm text-red-500 text-center">{errorMessage}</p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-10"
          >
            {submitting
              ? "Đang xử lý..."
              : mode === "login"
              ? "Đăng nhập"
              : "Tạo tài khoản"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
