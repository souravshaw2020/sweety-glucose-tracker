import { TableProperties } from "lucide-react";

import { formatDisplayDate } from "../../utils/dateUtils";

const metrics = [
  {
    key: "highest",
    label: "Highest",
  },
  {
    key: "lowest",
    label: "Lowest",
  },
  {
    key: "average",
    label: "Average",
  },
  {
    key: "count",
    label: "Total readings",
  },
];

const formatMetric = (value, key) => {
  if (value == null) {
    return "—";
  }

  if (key === "count") {
    return value;
  }

  if (key === "average") {
    return `${value.toFixed(1)} mg/dl`;
  }

  return `${value} mg/dl`;
};

const ReportComparison = ({ summary }) => {
  if (!summary) {
    return null;
  }

  const periods = [
    {
      label: "Daily",
      report: summary.daily,
    },
    {
      label: "Month-to-date",
      report: summary.monthToDate,
    },
    {
      label: "Previous month",
      report: summary.monthly,
    },
  ];

  return (
    <section className="card">
      <div className="mb-6">
        <h2
          className="flex items-center gap-2
          text-xl font-semibold text-slate-900"
        >
          <TableProperties size={22} className="text-primary-700" />
          Report comparison
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Compare your readings across all three report periods.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table
          className="w-full min-w-[680px]
          text-left text-sm"
        >
          <thead>
            <tr className="bg-slate-50">
              <th
                scope="col"
                className="rounded-l-xl
                px-5 py-4 font-semibold
                text-slate-700"
              >
                Metric
              </th>

              {periods.map((period) => (
                <th scope="col" key={period.label} className="px-5 py-4">
                  <p
                    className="font-semibold
                    text-slate-800"
                  >
                    {period.label}
                  </p>

                  <p
                    className="mt-1 text-xs
                    font-normal text-slate-500"
                  >
                    {formatDisplayDate(period.report.startDate)}

                    {period.report.startDate !== period.report.endDate && (
                      <>
                        {" – "}

                        {formatDisplayDate(period.report.endDate)}
                      </>
                    )}
                  </p>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {metrics.map((metric) => (
              <tr key={metric.key} className="hover:bg-slate-50">
                <th
                  scope="row"
                  className="px-5 py-5
                  font-medium text-slate-600"
                >
                  {metric.label}
                </th>

                {periods.map((period) => (
                  <td
                    key={period.label}
                    className="whitespace-nowrap
                    px-5 py-5 font-semibold
                    text-slate-900"
                  >
                    {formatMetric(period.report[metric.key], metric.key)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ReportComparison;
