import { describe, test, expect, vi, beforeEach } from "vitest";

import { render, screen, waitFor, fireEvent } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import ReadingForm from "../../components/readings/ReadingForm";

import { createReading, updateReading } from "../../api/readingApi";

// Mock backend API
vi.mock("../../api/readingApi", () => ({
  createReading: vi.fn(),
  updateReading: vi.fn(),
}));

// Mock toast notifications
vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const selectedDate = "2025-01-15";

const sampleReading = {
  id: "reading-001",
  date: selectedDate,
  slot: "MORNING_FASTING",
  slotLabel: "Morning (fasting)",
  value: 95,
};

const renderReadingForm = (customProps = {}) => {
  const props = {
    selectedDate,

    selectedSlot: "MORNING_FASTING",

    reading: null,

    existingReadings: [],

    onClose: vi.fn(),

    onSuccess: vi.fn(),

    ...customProps,
  };

  render(<ReadingForm {...props} />);

  return props;
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Reading Form", () => {
  test("should render add reading form", () => {
    renderReadingForm();

    expect(screen.getByText("Add glucose reading")).toBeInTheDocument();

    expect(screen.getByLabelText("Reading date")).toBeInTheDocument();

    expect(screen.getByLabelText("Time slot")).toBeInTheDocument();

    expect(screen.getByLabelText("Blood glucose value")).toBeInTheDocument();
  });

  test("should show required value error", async () => {
    const user = userEvent.setup();

    renderReadingForm();

    await user.click(
      screen.getByRole("button", {
        name: "Save reading",
      }),
    );

    expect(
      await screen.findByText("Please enter a glucose value."),
    ).toBeInTheDocument();

    expect(createReading).not.toHaveBeenCalled();
  });

  test.each(["39", "601"])(
    "should reject out-of-range glucose %s",
    async (value) => {
      const user = userEvent.setup();

      renderReadingForm();

      await user.type(screen.getByLabelText("Blood glucose value"), value);

      await user.click(
        screen.getByRole("button", {
          name: "Save reading",
        }),
      );

      expect(
        await screen.findByText("Value must be between 40 and 600 mg/dl."),
      ).toBeInTheDocument();

      expect(createReading).not.toHaveBeenCalled();
    },
  );

  test("should reject decimal values", async () => {
    const user = userEvent.setup();

    renderReadingForm();

    await user.type(screen.getByLabelText("Blood glucose value"), "95.5");

    await user.click(
      screen.getByRole("button", {
        name: "Save reading",
      }),
    );

    expect(
      await screen.findByText("Glucose value must be a whole number."),
    ).toBeInTheDocument();

    expect(createReading).not.toHaveBeenCalled();
  });

  test("should reject a future date", async () => {
    const user = userEvent.setup();

    renderReadingForm();

    fireEvent.change(screen.getByLabelText("Reading date"), {
      target: {
        value: "2099-01-01",
      },
    });

    await user.type(screen.getByLabelText("Blood glucose value"), "110");

    await user.click(
      screen.getByRole("button", {
        name: "Save reading",
      }),
    );

    expect(
      await screen.findByText("Date cannot be in the future."),
    ).toBeInTheDocument();

    expect(createReading).not.toHaveBeenCalled();
  });

  test("should disable occupied slots", () => {
    renderReadingForm({
      selectedSlot: "",
      existingReadings: [sampleReading],
    });

    const occupiedOption = screen.getByRole("option", {
      name: /Morning \(fasting\).*Recorded/i,
    });

    expect(occupiedOption).toBeDisabled();
  });

  test("should create a valid reading", async () => {
    const user = userEvent.setup();

    createReading.mockResolvedValue({
      success: true,
    });

    const props = renderReadingForm();

    await user.type(screen.getByLabelText("Blood glucose value"), "125");

    await user.click(
      screen.getByRole("button", {
        name: "Save reading",
      }),
    );

    await waitFor(() => {
      expect(createReading).toHaveBeenCalledWith({
        date: selectedDate,
        slot: "MORNING_FASTING",
        value: 125,
      });
    });

    expect(props.onSuccess).toHaveBeenCalledWith(selectedDate);
  });

  test("should display existing reading in edit mode", () => {
    renderReadingForm({
      reading: sampleReading,
    });

    expect(screen.getByText("Edit glucose reading")).toBeInTheDocument();

    expect(screen.getByLabelText("Blood glucose value")).toHaveValue("95");

    expect(screen.getByLabelText("Time slot")).toHaveValue("MORNING_FASTING");
  });

  test("should update an existing reading", async () => {
    const user = userEvent.setup();

    updateReading.mockResolvedValue({
      success: true,
    });

    const props = renderReadingForm({
      reading: sampleReading,
      existingReadings: [sampleReading],
    });

    const input = screen.getByLabelText("Blood glucose value");

    await user.clear(input);

    await user.type(input, "115");

    await user.click(
      screen.getByRole("button", {
        name: "Update reading",
      }),
    );

    await waitFor(() => {
      expect(updateReading).toHaveBeenCalledWith(sampleReading.id, {
        date: selectedDate,
        slot: "MORNING_FASTING",
        value: 115,
      });
    });

    expect(props.onSuccess).toHaveBeenCalledWith(selectedDate);

    expect(createReading).not.toHaveBeenCalled();
  });

  test("should display daily limit API error", async () => {
    const user = userEvent.setup();

    createReading.mockRejectedValue({
      response: {
        status: 409,
        data: {
          message: "You can add only 4 readings per day.",
        },
      },
    });

    const props = renderReadingForm();

    await user.type(screen.getByLabelText("Blood glucose value"), "120");

    await user.click(
      screen.getByRole("button", {
        name: "Save reading",
      }),
    );

    expect(
      await screen.findByText("You can add only 4 readings per day."),
    ).toBeInTheDocument();

    expect(props.onSuccess).not.toHaveBeenCalled();
  });

  test("should display duplicate reading API error", async () => {
    const user = userEvent.setup();

    const message =
      "You already have a reading for Morning (fasting) on this date.";

    createReading.mockRejectedValue({
      response: {
        status: 409,
        data: {
          message,
        },
      },
    });

    renderReadingForm();

    await user.type(screen.getByLabelText("Blood glucose value"), "110");

    await user.click(
      screen.getByRole("button", {
        name: "Save reading",
      }),
    );

    expect(await screen.findByText(message)).toBeInTheDocument();
  });

  test("should close form when cancel is clicked", async () => {
    const user = userEvent.setup();

    const props = renderReadingForm();

    await user.click(
      screen.getByRole("button", {
        name: "Cancel",
      }),
    );

    expect(props.onClose).toHaveBeenCalledTimes(1);

    expect(createReading).not.toHaveBeenCalled();
  });
});
