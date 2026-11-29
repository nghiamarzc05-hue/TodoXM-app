import { LogOut, User } from "lucide-react";
import { Button } from "./ui/button";

export function Header({ user, onLogout }) {
  return (
    <header className="space-y-3">
      {user && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 px-4 py-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-slate-700 font-medium truncate">
            <User className="size-4 text-violet-600 shrink-0" />
            <span className="truncate">{user.name}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="text-slate-600 hover:text-red-600 shrink-0"
          >
            <LogOut className="size-3.5" />
            Đăng xuất
          </Button>
        </div>
      )}

      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
          TodoXM-app
        </h1>
        <p className="text-sm text-slate-500">
          Không có việc gì khó, chỉ sợ mình không làm 💪
        </p>
      </div>
    </header>
  );
}
