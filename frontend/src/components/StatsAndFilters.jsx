import { Filter } from "lucide-react";
import { STATUS_FILTERS } from "@/lib/data";
import { Button } from "./ui/button";
import { Badge } from "./ui/primitives";

export function StatsAndFilters({
  activeCount = 0,
  completeCount = 0,
  statusFilter,
  onStatusFilterChange,
}) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Badge className="bg-sky-50 text-sky-700 border-sky-200/80">
          {activeCount} đang làm
        </Badge>
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200/80">
          {completeCount} hoàn thành
        </Badge>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {STATUS_FILTERS.map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={statusFilter === item.value ? "default" : "ghost"}
            onClick={() => onStatusFilterChange(item.value)}
          >
            <Filter className="size-3.5" />
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
