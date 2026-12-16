import {
  Sunrise,
  Coffee,
  Sun,
  Moon,
  Pencil,
  Trash2,
  Plus,
  CheckCircle2,
} from "lucide-react";

import { TIME_SLOTS, MAX_READINGS_PER_DAY } from "../../utils/constants";

const slotIcons = {
  MORNING_FASTING: Sunrise,
  AFTER_BREAKFAST: Coffee,
  AFTER_LUNCH: Sun,
  AFTER_DINNER: Moon,
};

const slotColors = {
  MORNING_FASTING: "bg-amber-50 text-amber-600",

  AFTER_BREAKFAST: "bg-orange-50 text-orange-600",

  AFTER_LUNCH: "bg-sky-50 text-sky-600",

  AFTER_DINNER: "bg-violet-50 text-violet-600",
};

const ReadingTable = ({ readings = [], onAdd, onEdit, onDelete, loading }) => {
  const progress = (readings.length / MAX_READINGS_PER_DAY) * 100;

  return (
    <section className="card mb-7">
      <div
        className="mb-5 flex flex-wrap
        items-center justify-between gap-3"
      >
        <div>
          <h2
            className="text-xl font-semibold
            text-slate-900"
          >
            Daily readings
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Record one reading for each time slot.
          </p>
        </div>

        {!loading && (
          <span
            className="rounded-full
            bg-primary-50 px-4 py-2
            text-xs font-semibold
            text-primary-700"
          >
            {readings.length} of 4 recorded
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-label="Daily reading progress"
        aria-valuenow={readings.length}
        aria-valuemin={0}
        aria-valuemax={4}
        className="mb-6 h-2 overflow-hidden
        rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full
          bg-primary-600 transition-all
          duration-300"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>

      {!loading && readings.length === 0 && (
        <div
          className="mb-5 rounded-xl
          bg-slate-50 p-4 text-sm
          text-slate-600"
        >
          No readings recorded for this date. Add your first reading below.
        </div>
      )}

      <div className="divide-y divide-slate-100">
        {TIME_SLOTS.map((slot) => {
          const reading = readings.find((item) => item.slot === slot.value);

          const Icon = slotIcons[slot.value];

          return (
            <div
              key={slot.value}
              className="flex flex-col gap-4
              py-5 sm:flex-row
              sm:items-center
              sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-12 w-12
                  shrink-0 items-center
                  justify-center rounded-xl
                  ${slotColors[slot.value]}`}
                >
                  <Icon size={23} />
                </div>

                <div>
                  <h3
                    className="font-semibold
                    text-slate-800"
                  >
                    {slot.label}
                  </h3>

                  {!loading && (
                    <p
                      className={`mt-1 flex
                      items-center gap-1 text-xs ${
                        reading ? "text-primary-700" : "text-slate-500"
                      }`}
                    >
                      {reading && <CheckCircle2 size={13} />}

                      {reading ? "Recorded" : "Pending"}
                    </p>
                  )}
                </div>
              </div>

              {loading ? (
                <div
                  className="h-10 w-32
                  animate-pulse rounded-xl
                  bg-slate-100"
                />
              ) : reading ? (
                <div
                  className="flex items-center
                  justify-between gap-5
                  sm:gap-8"
                >
                  <div>
                    <span
                      className="text-2xl
                      font-bold text-slate-900"
                    >
                      {reading.value}
                    </span>

                    <span
                      className="ml-2 text-sm
                      text-slate-500"
                    >
                      mg/dl
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(reading)}
                      aria-label={`Edit ${slot.label}`}
                      title="Edit reading"
                      className="rounded-xl
                      bg-primary-50 p-3
                      text-primary-700
                      transition
                      hover:bg-primary-100"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(reading)}
                      aria-label={`Delete ${slot.label}`}
                      title="Delete reading"
                      className="rounded-xl
                      bg-red-50 p-3
                      text-red-600
                      transition
                      hover:bg-red-100"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onAdd(slot.value)}
                  className="inline-flex
                  items-center justify-center
                  gap-2 rounded-xl border
                  border-dashed border-primary-300
                  px-5 py-3 text-sm
                  font-semibold text-primary-700
                  hover:bg-primary-50"
                >
                  <Plus size={17} />
                  Add reading
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ReadingTable;
