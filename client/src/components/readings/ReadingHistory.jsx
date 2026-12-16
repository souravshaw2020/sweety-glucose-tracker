import { History, Pencil, Trash2 } from "lucide-react";

import Pagination from "../common/Pagination";

import { formatDisplayDate } from "../../utils/dateUtils";

const ReadingHistory = ({
  readings = [],
  pagination,
  loading,
  error,
  onPageChange,
  onEdit,
  onDelete,
  onRetry,
}) => {
  return (
    <section className="card">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <History size={22} className="text-primary-700" />

          <h2
            className="text-xl font-semibold
            text-slate-900"
          >
            Reading history
          </h2>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Review and manage your previous readings.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-12 animate-pulse
                rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl bg-red-50
          p-5 text-center"
        >
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-3 font-medium
            text-red-700 underline"
          >
            Try again
          </button>
        </div>
      ) : readings.length === 0 ? (
        <div
          className="rounded-xl bg-slate-50
          px-5 py-10 text-center"
        >
          <History size={35} className="mx-auto mb-3 text-slate-400" />

          <h3 className="font-medium text-slate-800">No reading history yet</h3>

          <p className="mt-2 text-sm text-slate-500">
            Your saved readings will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table
              className="w-full min-w-[560px]
              text-left text-sm"
            >
              <thead>
                <tr
                  className="border-b
                  border-slate-200
                  text-slate-500"
                >
                  <th className="px-3 py-4 font-medium">Date</th>

                  <th className="px-3 py-4 font-medium">Time slot</th>

                  <th className="px-3 py-4 font-medium">Glucose</th>

                  <th
                    className="px-3 py-4
                    text-right font-medium"
                  >
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody
                className="divide-y
                divide-slate-100"
              >
                {readings.map((reading) => (
                  <tr key={reading.id} className="hover:bg-slate-50">
                    <td
                      className="whitespace-nowrap
                      px-3 py-4 text-slate-600"
                    >
                      {formatDisplayDate(reading.date)}
                    </td>

                    <td
                      className="px-3 py-4
                      text-slate-700"
                    >
                      {reading.slotLabel}
                    </td>

                    <td
                      className="whitespace-nowrap
                      px-3 py-4 font-semibold
                      text-slate-900"
                    >
                      {reading.value} mg/dl
                    </td>

                    <td className="px-3 py-4">
                      <div
                        className="flex
                        justify-end gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => onEdit(reading)}
                          aria-label={`Edit ${reading.slotLabel} ${reading.date}`}
                          className="rounded-lg
                          p-2 text-primary-700
                          hover:bg-primary-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(reading)}
                          aria-label={`Delete ${reading.slotLabel} ${reading.date}`}
                          className="rounded-lg
                          p-2 text-red-600
                          hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            pagination={pagination}
            onPageChange={onPageChange}
            loading={loading}
          />
        </>
      )}
    </section>
  );
};

export default ReadingHistory;
