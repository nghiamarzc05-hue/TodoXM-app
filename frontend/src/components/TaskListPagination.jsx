import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";

export function TaskListPagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center gap-1.5">
      <Button
        size="sm"
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="size-4" />
        Trước
      </Button>

      <span className="px-2 text-xs font-medium text-slate-600">
        Trang {page} / {totalPages}
      </span>

      <Button
        size="sm"
        variant="outline"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Sau
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
