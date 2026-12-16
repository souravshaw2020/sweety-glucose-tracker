import { useState } from "react";

import { CircleAlert, RefreshCw } from "lucide-react";

import Navbar from "../components/dashboard/Navbar";

import DashboardHeader from "../components/dashboard/DashboardHeader";

import Statistics from "../components/dashboard/Statistics";

import ReadingTable from "../components/readings/ReadingTable";

import ReadingForm from "../components/readings/ReadingForm";

import DeleteReadingModal from "../components/readings/DeleteReadingModal";

import ReadingHistory from "../components/readings/ReadingHistory";

import useDashboard from "../hooks/useDashboard";

import { MAX_READINGS_PER_DAY } from "../utils/constants";

const Dashboard = () => {
  const {
    selectedDate,
    setSelectedDate,

    daily,
    dailyReadings,

    history,
    pagination,
    setPage,

    summaryLoading,
    historyLoading,

    summaryError,
    historyError,

    refreshDashboard,
    handleReadingSaved,
  } = useDashboard();

  // Add and edit modal state
  const [formState, setFormState] = useState(null);

  // Delete confirmation state
  const [readingToDelete, setReadingToDelete] = useState(null);

  const isFull = dailyReadings.length >= MAX_READINGS_PER_DAY;

  // Open add reading form
  const openAddForm = (slot = "") => {
    setFormState({
      reading: null,
      slot,
    });
  };

  // Open edit reading form
  const openEditForm = (reading) => {
    setFormState({
      reading,
      slot: reading.slot,
    });
  };

  // Close add or edit form
  const closeForm = () => {
    setFormState(null);
  };

  // Handle successful creation or update
  const handleSaveSuccess = (date) => {
    closeForm();

    handleReadingSaved(date);
  };

  // Open delete modal
  const openDeleteModal = (reading) => {
    setReadingToDelete(reading);
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setReadingToDelete(null);
  };

  // Handle successful deletion
  const handleDeleteSuccess = () => {
    closeDeleteModal();

    refreshDashboard();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <Navbar />

      <main
        className="mx-auto max-w-7xl
        px-4 py-7 sm:px-8 sm:py-10"
      >
        {/* Dashboard heading */}
        <DashboardHeader
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          onAddReading={() => openAddForm()}
          isFull={isFull}
          loading={summaryLoading || Boolean(summaryError)}
        />

        {/* Dashboard API error */}
        {summaryError ? (
          <section
            role="alert"
            className="mb-7 flex flex-wrap
            items-center justify-between
            gap-4 rounded-2xl border
            border-red-200 bg-red-50 p-6"
          >
            <div
              className="flex items-center
              gap-3 text-red-700"
            >
              <CircleAlert size={22} />

              <span>{summaryError}</span>
            </div>

            <button
              type="button"
              onClick={refreshDashboard}
              className="flex items-center
              gap-2 rounded-lg bg-white
              px-4 py-2 text-sm
              font-medium text-red-700"
            >
              <RefreshCw size={17} />
              Retry
            </button>
          </section>
        ) : (
          <>
            {/* Summary statistics */}
            <Statistics daily={daily} loading={summaryLoading} />

            {/* Daily glucose readings */}
            <ReadingTable
              readings={dailyReadings}
              loading={summaryLoading}
              onAdd={openAddForm}
              onEdit={openEditForm}
              onDelete={openDeleteModal}
            />
          </>
        )}

        {/* Paginated reading history */}
        <ReadingHistory
          readings={history}
          pagination={pagination}
          loading={historyLoading}
          error={historyError}
          onPageChange={setPage}
          onEdit={openEditForm}
          onDelete={openDeleteModal}
          onRetry={refreshDashboard}
        />

        <footer
          className="mt-10 text-center
          text-xs text-slate-400"
        >
          © {new Date().getFullYear()} Sweety · Blood Glucose Tracker
        </footer>
      </main>

      {/* Add or edit modal */}
      {formState && (
        <ReadingForm
          selectedDate={selectedDate}
          selectedSlot={formState.slot}
          reading={formState.reading}
          existingReadings={dailyReadings}
          onClose={closeForm}
          onSuccess={handleSaveSuccess}
        />
      )}

      {/* Delete confirmation */}
      {readingToDelete && (
        <DeleteReadingModal
          reading={readingToDelete}
          onClose={closeDeleteModal}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
};

export default Dashboard;
