import { describe, test, expect, vi, beforeEach } from "vitest";

import { render, screen, waitFor } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import DeleteReadingModal from "../../components/readings/DeleteReadingModal";

import { deleteReading } from "../../api/readingApi";

vi.mock("../../api/readingApi", () => ({
  deleteReading: vi.fn(),
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const reading = {
  id: "reading-001",
  date: "2025-01-15",
  slot: "MORNING_FASTING",
  slotLabel: "Morning (fasting)",
  value: 95,
};

const renderModal = () => {
  const props = {
    reading,
    onClose: vi.fn(),
    onSuccess: vi.fn(),
  };

  render(<DeleteReadingModal {...props} />);

  return props;
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Delete Reading Modal", () => {
  test("should display confirmation message", () => {
    renderModal();

    expect(
      screen.getByText("Delete this glucose reading?"),
    ).toBeInTheDocument();

    expect(screen.getByText("95 mg/dl")).toBeInTheDocument();
  });

  test("should cancel without deleting", async () => {
    const user = userEvent.setup();

    const props = renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Cancel",
      }),
    );

    expect(props.onClose).toHaveBeenCalledTimes(1);

    expect(deleteReading).not.toHaveBeenCalled();
  });

  test("should delete a reading successfully", async () => {
    const user = userEvent.setup();

    deleteReading.mockResolvedValue({
      success: true,
    });

    const props = renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Delete",
      }),
    );

    await waitFor(() => {
      expect(deleteReading).toHaveBeenCalledWith(reading.id);

      expect(props.onSuccess).toHaveBeenCalledTimes(1);
    });
  });

  test("should display deletion error", async () => {
    const user = userEvent.setup();

    deleteReading.mockRejectedValue({
      response: {
        data: {
          message: "Reading not found.",
        },
      },
    });

    const props = renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Delete",
      }),
    );

    expect(await screen.findByText("Reading not found.")).toBeInTheDocument();

    expect(props.onSuccess).not.toHaveBeenCalled();
  });
});
