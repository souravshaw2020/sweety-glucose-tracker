import { CalendarDays, Plus } from "lucide-react";

import useAuth from "../../hooks/useAuth";

import {
  getTodayDate,
  formatFullDate,
  isValidDate,
} from "../../utils/dateUtils";

const DashboardHeader = ({
  selectedDate,
  onDateChange,
  onAddReading,
  isFull,
  loading,
}) => {
  const { user } = useAuth();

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
          font-medium text-primary-700"
        >
          Welcome back, {user?.name?.split(" ")[0]}
        </p>

        <h1
          className="text-3xl font-bold
          tracking-tight text-slate-900
          sm:text-4xl"
        >
          Glucose overview
        </h1>

        <p
          className="mt-2 flex items-center
          gap-2 text-sm text-slate-500"
        >
          <CalendarDays size={17} />

          {formatFullDate(selectedDate)}
        </p>
      </div>

      <div
        className="flex flex-wrap
        items-center gap-3"
      >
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
          aria-label="Select reading date"
          value={selectedDate}
          max={today}
          onChange={handleDateChange}
          className="rounded-xl border
          border-slate-200 bg-white
          px-4 py-3 text-sm
          font-medium text-slate-700
          outline-none
          focus:border-primary-500
          focus:ring-4 focus:ring-primary-100"
        />

        <button
          type="button"
          onClick={onAddReading}
          disabled={loading || isFull}
          className="inline-flex items-center
          justify-center gap-2 rounded-xl
          bg-primary-700 px-5 py-3
          text-sm font-semibold text-white
          transition hover:bg-primary-800
          disabled:cursor-not-allowed
          disabled:opacity-50"
        >
          <Plus size={18} />

          {isFull ? "All 4 recorded" : "Add reading"}
        </button>
      </div>
    </section>
  );
};

export default DashboardHeader;
