import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { ChartNoAxesCombined, RefreshCw } from "lucide-react";

import { CHART_COLORS } from "../../utils/constants";

// Custom chart tooltip
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0]?.payload;

  return (
    <div
      className="min-w-40 rounded-xl
      border border-slate-200
      bg-white p-4 shadow-lg"
    >
      <p
        className="mb-3 text-sm
        font-semibold text-slate-800"
      >
        {point?.fullLabel || label}
      </p>

      <div className="space-y-2">
        {payload.map((item) => {
          if (item.value == null) {
            return null;
          }

          return (
            <div
              key={item.dataKey}
              className="flex items-center
              justify-between gap-5 text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5
                  rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                {item.name}
              </span>

              <span className="font-semibold">
                {item.dataKey === "average"
                  ? Number(item.value).toFixed(1)
                  : item.value}{" "}
                mg/dl
              </span>
            </div>
          );
        })}
      </div>

      {point?.count != null && (
        <p
          className="mt-3 border-t
          border-slate-100 pt-2
          text-xs text-slate-500"
        >
          {point.count} readings recorded
        </p>
      )}
    </div>
  );
};

const GlucoseChart = ({ data, activeTab, loading, error, onRetry }) => {
  const isDaily = activeTab === "daily";

  const hasData = data.some((item) =>
    isDaily ? item.value != null : item.average != null,
  );

  return (
    <section className="card mb-7">
      {/* Chart header */}
      <div
        className="mb-7 flex flex-wrap
        items-center justify-between gap-3"
      >
        <div>
          <h2
            className="flex items-center
            gap-2 text-xl font-semibold
            text-slate-900"
          >
            <ChartNoAxesCombined size={22} className="text-primary-700" />
            Glucose trend
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {isDaily
              ? "Glucose readings across daily time slots."
              : "Daily average, highest and lowest readings."}
          </p>
        </div>

        <span
          className="rounded-lg bg-slate-100
          px-3 py-2 text-xs font-medium
          text-slate-600"
        >
          Unit: mg/dl
        </span>
      </div>

      {/* Loading state */}
      {loading ? (
        <div
          className="h-80 animate-pulse
          rounded-xl bg-slate-100"
        />
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl bg-red-50
          p-8 text-center"
        >
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex
            items-center gap-2
            text-sm font-semibold
            text-red-700"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      ) : !hasData ? (
        <div
          className="flex h-64 items-center
          justify-center rounded-xl
          bg-slate-50 text-sm text-slate-500"
        >
          No chart data available.
        </div>
      ) : (
        <>
          <div className="h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{
                  top: 15,
                  right: 20,
                  bottom: 5,
                  left: 0,
                }}
              >
                <CartesianGrid
                  strokeDasharray="4 4"
                  stroke="#e2e8f0"
                  vertical={false}
                />

                <XAxis
                  dataKey="label"
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={12}
                  minTickGap={14}
                />

                <YAxis
                  width={42}
                  tick={{
                    fontSize: 12,
                    fill: "#64748b",
                  }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  domain={[
                    (minimum) => Math.max(0, minimum - 20),

                    (maximum) => maximum + 20,
                  ]}
                />

                <Tooltip content={<ChartTooltip />} />

                <Legend
                  verticalAlign="bottom"
                  height={45}
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: "13px",
                    paddingTop: "15px",
                  }}
                />

                {isDaily ? (
                  <Line
                    type="linear"
                    dataKey="value"
                    name="Glucose"
                    stroke={CHART_COLORS.reading}
                    strokeWidth={3}
                    connectNulls={false}
                    dot={{
                      r: 5,
                      strokeWidth: 2,
                      fill: "#ffffff",
                    }}
                    activeDot={{
                      r: 7,
                    }}
                    isAnimationActive={false}
                  />
                ) : (
                  <>
                    <Line
                      type="linear"
                      dataKey="highest"
                      name="Highest"
                      stroke={CHART_COLORS.highest}
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      connectNulls={false}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      isAnimationActive={false}
                    />

                    <Line
                      type="linear"
                      dataKey="lowest"
                      name="Lowest"
                      stroke={CHART_COLORS.lowest}
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      connectNulls={false}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      isAnimationActive={false}
                    />

                    <Line
                      type="linear"
                      dataKey="average"
                      name="Average"
                      stroke={CHART_COLORS.average}
                      strokeWidth={3}
                      connectNulls={false}
                      dot={{
                        r: 4,
                        fill: "#ffffff",
                        strokeWidth: 2,
                      }}
                      activeDot={{ r: 6 }}
                      isAnimationActive={false}
                    />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p
            className="mt-4 text-xs
            leading-5 text-slate-500"
          >
            Gaps indicate dates or time slots without recorded readings.
          </p>
        </>
      )}
    </section>
  );
};

export default GlucoseChart;
