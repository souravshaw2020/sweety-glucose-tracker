import { useState } from "react";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Save, CircleAlert } from "lucide-react";

import toast from "react-hot-toast";

import Modal from "../common/Modal";

import Button from "../common/Button";

import { createReading, updateReading } from "../../api/readingApi";

import { readingSchema } from "../../validators/readingValidator";

import { TIME_SLOTS, MAX_READINGS_PER_DAY } from "../../utils/constants";

import { getTodayDate } from "../../utils/dateUtils";

import getErrorMessage from "../../utils/getErrorMessage";

const ReadingForm = ({
  selectedDate,
  selectedSlot,
  reading,
  existingReadings = [],
  onClose,
  onSuccess,
}) => {
  const isEditing = Boolean(reading);

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(readingSchema),

    defaultValues: {
      date: reading?.date || selectedDate,

      slot: reading?.slot || selectedSlot || "",

      value: reading?.value != null ? String(reading.value) : "",
    },
  });

  const formDate = useWatch({
    control,
    name: "date",
  });

  // Ignore the reading currently being edited
  const occupiedSlots = existingReadings
    .filter((item) => item.id !== reading?.id && item.date === formDate)
    .map((item) => item.slot);

  const onSubmit = async (data) => {
    setServerError("");

    if (occupiedSlots.length >= MAX_READINGS_PER_DAY) {
      setServerError("You can add only 4 readings per day.");

      return;
    }

    if (occupiedSlots.includes(data.slot)) {
      const slot = TIME_SLOTS.find((item) => item.value === data.slot);

      setServerError(
        `You already have a reading for ${slot.label} on this date.`,
      );

      return;
    }

    try {
      if (isEditing) {
        await updateReading(reading.id, data);

        toast.success("Reading updated successfully.");
      } else {
        await createReading(data);

        toast.success("Reading added successfully.");
      }

      onSuccess(data.date);
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <Modal
      title={isEditing ? "Edit glucose reading" : "Add glucose reading"}
      onClose={onClose}
      busy={isSubmitting}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => setServerError("")}
        className="space-y-5"
        noValidate
      >
        {serverError && (
          <div
            role="alert"
            className="flex items-start
            gap-2 rounded-xl border
            border-red-200 bg-red-50 p-4
            text-sm text-red-700"
          >
            <CircleAlert size={18} className="shrink-0" />

            {serverError}
          </div>
        )}

        {/* Date */}
        <div>
          <label htmlFor="reading-date" className="form-label">
            Reading date
          </label>

          <input
            id="reading-date"
            type="date"
            max={getTodayDate()}
            className={`input-field ${errors.date ? "input-error" : ""}`}
            {...register("date")}
          />

          {errors.date && (
            <p role="alert" className="error-message">
              {errors.date.message}
            </p>
          )}
        </div>

        {/* Time slot */}
        <div>
          <label htmlFor="reading-slot" className="form-label">
            Time slot
          </label>

          <select
            id="reading-slot"
            className={`input-field ${errors.slot ? "input-error" : ""}`}
            {...register("slot")}
          >
            <option value="">Select a time slot</option>

            {TIME_SLOTS.map((slot) => {
              const occupied = occupiedSlots.includes(slot.value);

              return (
                <option key={slot.value} value={slot.value} disabled={occupied}>
                  {slot.label}
                  {occupied ? " — Recorded" : ""}
                </option>
              );
            })}
          </select>

          {errors.slot && (
            <p role="alert" className="error-message">
              {errors.slot.message}
            </p>
          )}
        </div>

        {/* Glucose value */}
        <div>
          <label htmlFor="glucose-value" className="form-label">
            Blood glucose value
          </label>

          <div className="relative">
            <input
              id="glucose-value"
              type="text"
              inputMode="numeric"
              placeholder="Enter glucose value"
              className={`input-field pr-20 ${
                errors.value ? "input-error" : ""
              }`}
              {...register("value")}
            />

            <span
              className="pointer-events-none
              absolute right-4 top-1/2
              -translate-y-1/2 text-sm
              text-slate-500"
            >
              mg/dl
            </span>
          </div>

          {errors.value ? (
            <p role="alert" className="error-message">
              {errors.value.message}
            </p>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              Enter a whole number between 40 and 600 mg/dl.
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 pt-3">
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={onClose}
            className="flex-1"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            loading={isSubmitting}
            loadingText="Saving..."
            className="flex-1"
          >
            <Save size={18} />

            {isEditing ? "Update reading" : "Save reading"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ReadingForm;
