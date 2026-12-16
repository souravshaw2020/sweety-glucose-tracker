import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({ pagination, onPageChange, loading }) => {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  const { page, totalPages, total, limit, hasNextPage, hasPreviousPage } =
    pagination;

  const start = (page - 1) * limit + 1;

  const end = Math.min(page * limit, total);

  return (
    <nav
      aria-label="Reading history pagination"
      className="mt-5 flex flex-wrap
      items-center justify-between gap-4
      border-t border-slate-100 pt-5"
    >
      <p className="text-sm text-slate-500">
        Showing {start}–{end} of {total} readings
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!hasPreviousPage || loading}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className="rounded-lg border
          border-slate-200 p-2
          text-slate-600 hover:bg-slate-50
          disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="text-sm text-slate-700">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          disabled={!hasNextPage || loading}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className="rounded-lg border
          border-slate-200 p-2
          text-slate-600 hover:bg-slate-50
          disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
