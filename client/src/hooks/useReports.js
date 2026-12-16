import { useEffect, useState } from "react";

import { getSummaryReport, getGlucoseTrend } from "../api/reportApi";

import { getTodayDate } from "../utils/dateUtils";

import {
  prepareDailyChartData,
  prepareMonthlyChartData,
} from "../utils/chartUtils";

import getErrorMessage from "../utils/getErrorMessage";

const useReports = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayDate);

  const [activeTab, setActiveTab] = useState("daily");

  const [refreshKey, setRefreshKey] = useState(0);

  const [summaryState, setSummaryState] = useState(null);

  const [trendState, setTrendState] = useState(null);

  // Fetch all summary reports
  useEffect(() => {
    const controller = new AbortController();

    const fetchReports = async () => {
      try {
        const response = await getSummaryReport(
          selectedDate,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setSummaryState({
          date: selectedDate,
          version: refreshKey,
          data: response.data,
          error: "",
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setSummaryState({
          date: selectedDate,
          version: refreshKey,
          data: null,
          error: getErrorMessage(error),
        });
      }
    };

    fetchReports();

    return () => {
      controller.abort();
    };
  }, [selectedDate, refreshKey]);

  // Fetch trend data for monthly reports
  useEffect(() => {
    if (activeTab === "daily") {
      return;
    }

    const controller = new AbortController();

    const fetchTrend = async () => {
      try {
        const response = await getGlucoseTrend(
          selectedDate,
          activeTab,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setTrendState({
          date: selectedDate,
          period: activeTab,
          version: refreshKey,
          data: response.data,
          error: "",
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setTrendState({
          date: selectedDate,
          period: activeTab,
          version: refreshKey,
          data: null,
          error: getErrorMessage(error),
        });
      }
    };

    fetchTrend();

    return () => {
      controller.abort();
    };
  }, [selectedDate, activeTab, refreshKey]);

  const loading =
    !summaryState ||
    summaryState.date !== selectedDate ||
    summaryState.version !== refreshKey;

  const summary = loading ? null : summaryState.data;

  const error = loading ? "" : summaryState.error;

  const reports = {
    daily: summary?.daily,
    mtd: summary?.monthToDate,
    monthly: summary?.monthly,
  };

  const currentReport = reports[activeTab];

  const chartLoading =
    activeTab !== "daily" &&
    (!trendState ||
      trendState.date !== selectedDate ||
      trendState.period !== activeTab ||
      trendState.version !== refreshKey);

  const currentTrend =
    activeTab !== "daily" && !chartLoading ? trendState?.data : null;

  const chartError =
    activeTab !== "daily" && !chartLoading ? trendState?.error : "";

  const chartData =
    activeTab === "daily"
      ? prepareDailyChartData(summary?.daily?.readings)
      : prepareMonthlyChartData(
          currentTrend?.trend,
          currentTrend?.startDate,
          currentTrend?.endDate,
        );

  const refreshReports = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return {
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
  };
};

export default useReports;
