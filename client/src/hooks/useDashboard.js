import { useSearchParams } from "react-router-dom";

import { useEffect, useState } from "react";

import { getSummaryReport } from "../api/reportApi";

import { getReadings } from "../api/readingApi";

import { getTodayDate, isValidDate } from "../utils/dateUtils";

import { DEFAULT_PAGE_SIZE } from "../utils/constants";

import getErrorMessage from "../utils/getErrorMessage";

const useDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const dateFromUrl = searchParams.get("date");

  const selectedDate =
    isValidDate(dateFromUrl) && dateFromUrl <= getTodayDate()
      ? dateFromUrl
      : getTodayDate();

  const setSelectedDate = (date) => {
    setSearchParams({ date }, { replace: true });
  };

  const [page, setPage] = useState(1);

  const [refreshKey, setRefreshKey] = useState(0);

  const [summaryState, setSummaryState] = useState(null);

  const [historyState, setHistoryState] = useState(null);

  // Load dashboard reports
  useEffect(() => {
    const controller = new AbortController();

    const fetchSummary = async () => {
      try {
        const response = await getSummaryReport(
          selectedDate,
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setSummaryState({
            date: selectedDate,
            version: refreshKey,
            data: response.data,
            error: "",
          });
        }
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

    fetchSummary();

    return () => {
      controller.abort();
    };
  }, [selectedDate, refreshKey]);

  // Load paginated reading history
  useEffect(() => {
    const controller = new AbortController();

    const fetchHistory = async () => {
      try {
        const response = await getReadings(
          {
            page,
            limit: DEFAULT_PAGE_SIZE,
          },
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        const { readings, pagination } = response.data;

        // Handle deletion of the last item
        // on a pagination page
        const lastPage = Math.max(1, pagination.totalPages);

        if (page > lastPage) {
          setPage(lastPage);

          return;
        }

        setHistoryState({
          page,
          version: refreshKey,
          readings,
          pagination,
          error: "",
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setHistoryState({
          page,
          version: refreshKey,
          readings: [],
          pagination: null,
          error: getErrorMessage(error),
        });
      }
    };

    fetchHistory();

    return () => {
      controller.abort();
    };
  }, [page, refreshKey]);

  const summaryLoading =
    !summaryState ||
    summaryState.date !== selectedDate ||
    summaryState.version !== refreshKey;

  const historyLoading =
    !historyState ||
    historyState.page !== page ||
    historyState.version !== refreshKey;

  const summary = summaryLoading ? null : summaryState.data;

  const summaryError = summaryLoading ? "" : summaryState.error;

  const historyError = historyLoading ? "" : historyState.error;

  const refreshDashboard = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
  };

  const handleReadingSaved = (date) => {
    setSelectedDate(date);

    setPage(1);

    refreshDashboard();
  };

  return {
    selectedDate,

    setSelectedDate: handleDateChange,

    summary,

    daily: summary?.daily,

    monthToDate: summary?.monthToDate,

    monthly: summary?.monthly,

    dailyReadings: summary?.daily?.readings ?? [],

    history: historyLoading ? [] : historyState.readings,

    pagination: historyLoading ? null : historyState.pagination,

    page,

    setPage,

    summaryLoading,

    historyLoading,

    summaryError,

    historyError,

    refreshDashboard,

    handleReadingSaved,
  };
};

export default useDashboard;
