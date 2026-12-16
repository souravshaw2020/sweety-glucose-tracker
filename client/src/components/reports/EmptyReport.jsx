import { Link } from "react-router-dom";

import { ChartNoAxesCombined, ArrowRight } from "lucide-react";

const EmptyReport = ({ selectedDate }) => {
  return (
    <section className="card mb-7">
      <div
        className="flex flex-col items-center
        justify-center px-4 py-12 text-center"
      >
        <div
          className="mb-5 flex h-20 w-20
          items-center justify-center
          rounded-full bg-primary-50
          text-primary-700"
        >
          <ChartNoAxesCombined size={38} />
        </div>

        <h2
          className="text-xl font-semibold
          text-slate-900"
        >
          No readings for this period
        </h2>

        <p
          className="mt-3 max-w-sm
          text-sm leading-6 text-slate-500"
        >
          Choose another date or add a glucose reading to start building your
          report.
        </p>

        <Link
          to={`/dashboard?date=${selectedDate}`}
          className="mt-6 inline-flex
          items-center gap-2 rounded-xl
          bg-primary-700 px-5 py-3
          text-sm font-semibold text-white
          hover:bg-primary-800"
        >
          Go to dashboard
          <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
};

export default EmptyReport;
