import { useState } from "react";

import { Trash2, LoaderCircle } from "lucide-react";

import toast from "react-hot-toast";

import Modal from "../common/Modal";

import Button from "../common/Button";

import { deleteReading } from "../../api/readingApi";

import { formatDisplayDate } from "../../utils/dateUtils";

import getErrorMessage from "../../utils/getErrorMessage";

const DeleteReadingModal = ({ reading, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const handleDelete = async () => {
    try {
      setLoading(true);

      setError("");

      await deleteReading(reading.id);

      toast.success("Reading deleted successfully.");

      onSuccess();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Delete reading" onClose={onClose} busy={loading}>
      <div className="text-center">
        <div
          className="mx-auto mb-5 flex
          h-16 w-16 items-center
          justify-center rounded-full
          bg-red-50 text-red-600"
        >
          <Trash2 size={28} />
        </div>

        <h3
          className="text-lg font-semibold
          text-slate-900"
        >
          Delete this glucose reading?
        </h3>

        <p
          className="mt-2 text-sm
          leading-6 text-slate-500"
        >
          This action cannot be undone.
        </p>

        <div
          className="mt-5 rounded-xl
          bg-slate-50 p-4"
        >
          <p className="font-medium text-slate-800">{reading.slotLabel}</p>

          <p
            className="my-2 text-2xl
            font-bold text-slate-900"
          >
            {reading.value} mg/dl
          </p>

          <p className="text-sm text-slate-500">
            {formatDisplayDate(reading.date)}
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <Button
            variant="secondary"
            disabled={loading}
            onClick={onClose}
            className="flex-1"
          >
            Cancel
          </Button>

          <button
            type="button"
            disabled={loading}
            onClick={handleDelete}
            className="inline-flex flex-1
            items-center justify-center
            gap-2 rounded-xl bg-red-600
            px-4 py-3 text-sm font-semibold
            text-white hover:bg-red-700
            disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Trash2 size={18} />
            )}

            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteReadingModal;
