import { CalendarDays, RefreshCw } from "lucide-react";

import {
  getTodayDate,
  formatFullDate,
  isValidDate,
} from "../../utils/dateUtils";

const ReportHeader = ({ selectedDate, onDateChange, onRefresh, loading }) => {
  const today = getTodayDate();

  const handleDateChange = (event) => {
    const date = event.target.value;

    if (isValidDate(date) && date <= today) {
      onDateChange(date);
    }
  };

  return (
    <section
      className="mb-8 flex flex-col
      justify-between gap-5
      lg:flex-row lg:items-end"
    >
      <div>
        <p
          className="mb-2 text-sm
          font-semibold text-primary-700"
        >
          Glucose tracking
        </p>

        <h1
          className="text-3xl font-bold
          tracking-tight text-slate-900
          sm:text-4xl"
        >
          Reports & analytics
        </h1>

        <p
          className="mt-3 flex items-center
          gap-2 text-sm text-slate-500"
        >
          <CalendarDays size={17} />

          {formatFullDate(selectedDate)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {selectedDate !== today && (
          <button
            type="button"
            onClick={() => onDateChange(today)}
            className="btn-secondary"
          >
            Today
          </button>
        )}

        <input
          type="date"
          aria-label="Select report date"
          value={selectedDate}
          max={today}
          onChange={handleDateChange}
          className="rounded-xl border
          border-slate-200 bg-white
          px-4 py-3 text-sm font-medium
          text-slate-700 outline-none
          focus:border-primary-500
          focus:ring-4 focus:ring-primary-100"
        />

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh reports"
          title="Refresh reports"
          className="btn-secondary"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
    </section>
  );
};

export default ReportHeader;
