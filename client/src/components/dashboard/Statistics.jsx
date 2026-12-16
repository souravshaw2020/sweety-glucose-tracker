import {
  TrendingUp,
  TrendingDown,
  Activity,
  ClipboardCheck,
} from "lucide-react";

import StatCard from "./StatCard";

import { GLUCOSE_UNIT, MAX_READINGS_PER_DAY } from "../../utils/constants";

const Statistics = ({ daily, loading }) => {
  const statistics = [
    {
      title: "Highest",
      value: daily?.highest,
      unit: GLUCOSE_UNIT,
      icon: TrendingUp,
      iconClassName: "bg-violet-50 text-violet-600",
    },
    {
      title: "Lowest",
      value: daily?.lowest,
      unit: GLUCOSE_UNIT,
      icon: TrendingDown,
      iconClassName: "bg-blue-50 text-blue-600",
    },
    {
      title: "Average",
      value: daily?.average != null ? daily.average.toFixed(1) : null,
      unit: GLUCOSE_UNIT,
      icon: Activity,
      iconClassName: "bg-primary-50 text-primary-700",
    },
    {
      title: "Readings",
      value: daily?.count ?? 0,
      unit: `of ${MAX_READINGS_PER_DAY}`,
      icon: ClipboardCheck,
      iconClassName: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <section
      aria-label="Daily glucose statistics"
      className="mb-7 grid grid-cols-2
      gap-3 sm:gap-5 lg:grid-cols-4"
    >
      {statistics.map((stat) => (
        <StatCard key={stat.title} {...stat} loading={loading} />
      ))}
    </section>
  );
};

export default Statistics;
