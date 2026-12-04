import { DATE_FILTERS } from "@/lib/data";

export function DateTimeFilter({ dateFilter, onDateFilterChange }) {
  return (
    <select
      value={dateFilter}
      onChange={(e) => onDateFilterChange(e.target.value)}
      className="h-10 sm:h-9 rounded-lg border border-slate-200 bg-white px-3 text-base sm:text-xs font-medium text-slate-700 shadow-xs focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 cursor-pointer"
      aria-label="Lọc theo thời gian"
    >
      {DATE_FILTERS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
