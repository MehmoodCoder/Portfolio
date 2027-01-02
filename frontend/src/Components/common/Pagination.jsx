import { ChevronLeft, ChevronRight } from "lucide-react";

function buildPages(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      result.push("ellipsis-" + i);
    }
    result.push(sorted[i]);
  }
  return result;
}

export function Pagination({
  page = 1,
  totalPages = 1,
  total = null,
  limit = null,
  onPageChange,
  className = "",
}) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = buildPages(page, totalPages);
  const start = total && limit ? (page - 1) * limit + 1 : null;
  const end = total && limit ? Math.min(page * limit, total) : null;

  return (
    <nav
      aria-label="Pagination"
      className={`mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0d1429]/55 px-4 py-3 backdrop-blur-md sm:flex-row ${className}`}
    >
      <p className="text-xs text-[#94a3b8]">
        {start && end && total !== null
          ? `Showing ${start}–${end} of ${total}`
          : `Page ${page} of ${totalPages}`}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#cbd5e1] transition-all hover:border-cyan-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          Prev
        </button>

        {pages.map((item) =>
          typeof item === "string" ? (
            <span key={item} className="px-2 text-xs text-[#64748b]">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
              className={`h-8 min-w-8 rounded-xl border px-2.5 text-xs font-medium transition-all ${
                item === page
                  ? "border-cyan-400/50 bg-gradient-to-r from-blue-600/40 to-cyan-500/30 text-white shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                  : "border-white/[0.08] bg-white/[0.03] text-[#cbd5e1] hover:border-white/25 hover:text-white"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#cbd5e1] transition-all hover:border-cyan-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
        </button>
      </div>
    </nav>
  );
}

export default Pagination;
