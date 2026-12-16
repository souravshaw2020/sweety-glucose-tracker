import {
  TrendingUp,
  TrendingDown,
  Activity,
  ClipboardList,
} from "lucide-react";

import StatCard from "../dashboard/StatCard";

import { GLUCOSE_UNIT } from "../../utils/constants";

import { formatDisplayDate } from "../../utils/dateUtils";

const ReportStatistics = ({ report, loading }) => {
  const statistics = [
    {
      title: "Highest",
      value: report?.highest,
      unit: GLUCOSE_UNIT,
      icon: TrendingUp,
      iconClassName: "bg-violet-50 text-violet-600",
    },
    {
      title: "Lowest",
      value: report?.lowest,
      unit: GLUCOSE_UNIT,
      icon: TrendingDown,
      iconClassName: "bg-blue-50 text-blue-600",
    },
    {
      title: "Average",
      value: report?.average != null ? report.average.toFixed(1) : null,
      unit: GLUCOSE_UNIT,
      icon: Activity,
      iconClassName: "bg-primary-50 text-primary-700",
    },
    {
      title: "Total readings",
      value: report?.count ?? 0,
      unit: "readings",
      icon: ClipboardList,
      iconClassName: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <section className="mb-7">
      <div
        className="mb-4 flex flex-wrap
        items-center justify-between
        gap-2"
      >
        <h2
          className="text-lg font-semibold
          text-slate-900"
        >
          Report summary
        </h2>

        {!loading && report && (
          <p className="text-sm text-slate-500">
            {formatDisplayDate(report.startDate)}

            {report.startDate !== report.endDate && (
              <>
                {" — "}

                {formatDisplayDate(report.endDate)}
              </>
            )}
          </p>
        )}
      </div>

      <div
        className="grid grid-cols-2
        gap-3 sm:gap-5 lg:grid-cols-4"
      >
        {statistics.map((item) => (
          <StatCard key={item.title} {...item} loading={loading} />
        ))}
      </div>
    </section>
  );
};

export default ReportStatistics;
