import { CircleAlert, RefreshCw } from "lucide-react";

import Navbar from "../components/dashboard/Navbar";

import ReportHeader from "../components/reports/ReportHeader";

import ReportTabs from "../components/reports/ReportTabs";

import ReportStatistics from "../components/reports/ReportStatistics";

import GlucoseChart from "../components/reports/GlucoseChart";

import DailyBreakdown from "../components/reports/DailyBreakdown";

import ReportComparison from "../components/reports/ReportComparison";

import EmptyReport from "../components/reports/EmptyReport";

import useReports from "../hooks/useReports";

const Reports = () => {
  const {
    selectedDate,
    setSelectedDate,

    activeTab,
    setActiveTab,

    summary,
    currentReport,

    chartData,

    loading,
    chartLoading,

    error,
    chartError,

    refreshReports,
  } = useReports();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main
        className="mx-auto max-w-7xl
        px-4 py-7 sm:px-8 sm:py-10"
      >
        {/* Page heading */}
        <ReportHeader
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          onRefresh={refreshReports}
          loading={loading || chartLoading}
        />

        {/* Report selection */}
        <ReportTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {/* API error */}
        {error ? (
          <section
            role="alert"
            className="flex flex-wrap
            items-center justify-between
            gap-4 rounded-2xl border
            border-red-200 bg-red-50 p-6"
          >
            <div
              className="flex items-center
              gap-3 text-red-700"
            >
              <CircleAlert size={22} />

              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={refreshReports}
              className="inline-flex items-center
              gap-2 rounded-lg bg-white
              px-4 py-2 text-sm font-medium
              text-red-700"
            >
              <RefreshCw size={17} />
              Retry
            </button>
          </section>
        ) : (
          <>
            {/* Statistics */}
            <ReportStatistics report={currentReport} loading={loading} />

            {/* Loading */}
            {loading ? (
              <section className="card mb-7">
                <div
                  className="h-80 animate-pulse
                  rounded-xl bg-slate-100"
                />
              </section>
            ) : currentReport?.hasReadings ? (
              <>
                {/* Glucose trend */}
                <GlucoseChart
                  data={chartData}
                  activeTab={activeTab}
                  loading={chartLoading}
                  error={chartError}
                  onRetry={refreshReports}
                />

                {/* Slot-wise daily readings */}
                {activeTab === "daily" && (
                  <DailyBreakdown readings={currentReport.readings} />
                )}
              </>
            ) : (
              <EmptyReport selectedDate={selectedDate} />
            )}

            {/* Comparison table */}
            {!loading && summary && <ReportComparison summary={summary} />}
          </>
        )}

        <footer
          className="mt-10 text-center
          text-xs text-slate-400"
        >
          © {new Date().getFullYear()} Sweety · Blood Glucose Tracker
        </footer>
      </main>
    </div>
  );
};

export default Reports;
