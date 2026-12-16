import { Sunrise, Coffee, Sun, Moon, CheckCircle2, Clock3 } from "lucide-react";

import { TIME_SLOTS } from "../../utils/constants";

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

const DailyBreakdown = ({ readings = [] }) => {
  return (
    <section className="card mb-7">
      <div className="mb-5">
        <h2
          className="text-xl font-semibold
          text-slate-900"
        >
          Daily breakdown
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Glucose readings recorded for each time slot.
        </p>
      </div>

      <div
        className="grid gap-4
        sm:grid-cols-2 lg:grid-cols-4"
      >
        {TIME_SLOTS.map((slot) => {
          const reading = readings.find((item) => item.slot === slot.value);

          const Icon = slotIcons[slot.value];

          return (
            <article
              key={slot.value}
              className="rounded-xl
              border border-slate-200 p-5"
            >
              <div
                className={`mb-4 flex
                h-11 w-11 items-center
                justify-center rounded-xl
                ${slotColors[slot.value]}`}
              >
                <Icon size={22} />
              </div>

              <h3
                className="text-sm font-medium
                text-slate-600"
              >
                {slot.label}
              </h3>

              <div className="mt-3">
                <span
                  className="text-2xl font-bold
                  text-slate-900"
                >
                  {reading?.value ?? "—"}
                </span>

                <span className="ml-2 text-sm text-slate-500">mg/dl</span>
              </div>

              <div
                className={`mt-4 flex items-center
                gap-1.5 text-xs font-medium ${
                  reading ? "text-primary-700" : "text-slate-500"
                }`}
              >
                {reading ? (
                  <>
                    <CheckCircle2 size={15} />
                    Recorded
                  </>
                ) : (
                  <>
                    <Clock3 size={15} />
                    Not recorded
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default DailyBreakdown;
