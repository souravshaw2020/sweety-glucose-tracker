import { describe, test, expect, vi } from "vitest";

import { render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import ReadingTable from "../../components/readings/ReadingTable";

const sampleReading = {
  id: "reading-001",
  date: "2025-01-15",
  slot: "MORNING_FASTING",
  slotLabel: "Morning (fasting)",
  value: 95,
};

const renderTable = (readings = []) => {
  const props = {
    readings,

    loading: false,

    onAdd: vi.fn(),

    onEdit: vi.fn(),

    onDelete: vi.fn(),
  };

  render(<ReadingTable {...props} />);

  return props;
};

describe("Reading Table", () => {
  test("should display all four time slots", () => {
    renderTable();

    expect(screen.getByText("Morning (fasting)")).toBeInTheDocument();

    expect(screen.getByText("After breakfast")).toBeInTheDocument();

    expect(screen.getByText("After lunch")).toBeInTheDocument();

    expect(screen.getByText("After dinner")).toBeInTheDocument();
  });

  test("should display empty state", () => {
    renderTable();

    expect(
      screen.getByText(/No readings recorded for this date/i),
    ).toBeInTheDocument();
  });

  test("should show four add buttons when empty", () => {
    renderTable();

    expect(
      screen.getAllByRole("button", {
        name: "Add reading",
      }),
    ).toHaveLength(4);
  });

  test("should display recorded glucose value", () => {
    renderTable([sampleReading]);

    expect(screen.getByText("95")).toBeInTheDocument();

    expect(screen.getByText("1 of 4 recorded")).toBeInTheDocument();
  });

  test("should open add reading form", async () => {
    const user = userEvent.setup();

    const props = renderTable();

    const addButtons = screen.getAllByRole("button", {
      name: "Add reading",
    });

    await user.click(addButtons[0]);

    expect(props.onAdd).toHaveBeenCalledWith("MORNING_FASTING");
  });

  test("should call edit handler", async () => {
    const user = userEvent.setup();

    const props = renderTable([sampleReading]);

    await user.click(
      screen.getByRole("button", {
        name: "Edit Morning (fasting)",
      }),
    );

    expect(props.onEdit).toHaveBeenCalledWith(sampleReading);
  });

  test("should call delete handler", async () => {
    const user = userEvent.setup();

    const props = renderTable([sampleReading]);

    await user.click(
      screen.getByRole("button", {
        name: "Delete Morning (fasting)",
      }),
    );

    expect(props.onDelete).toHaveBeenCalledWith(sampleReading);
  });

  test("should hide add buttons when all slots are occupied", () => {
    const slots = [
      "MORNING_FASTING",
      "AFTER_BREAKFAST",
      "AFTER_LUNCH",
      "AFTER_DINNER",
    ];

    const readings = slots.map((slot, index) => ({
      id: String(index),
      date: "2025-01-15",
      slot,
      value: 100 + index,
    }));

    renderTable(readings);

    expect(
      screen.queryByRole("button", {
        name: "Add reading",
      }),
    ).not.toBeInTheDocument();

    expect(screen.getByText("4 of 4 recorded")).toBeInTheDocument();
  });
});
