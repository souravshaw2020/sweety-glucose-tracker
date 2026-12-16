import { describe, test, expect } from "vitest";

import { render, screen } from "@testing-library/react";

import ReportStatistics from "../../components/reports/ReportStatistics";

const report = {
  startDate: "2025-10-15",
  endDate: "2025-10-15",
  highest: 140,
  lowest: 95,
  average: 122.5,
  count: 4,
};

describe("Report Statistics", () => {
  test("should display all statistics", () => {
    render(<ReportStatistics report={report} loading={false} />);

    expect(screen.getByText("140")).toBeInTheDocument();

    expect(screen.getByText("95")).toBeInTheDocument();

    expect(screen.getByText("122.5")).toBeInTheDocument();

    expect(screen.getByText("4")).toBeInTheDocument();
  });

  test("should format average to one decimal", () => {
    render(
      <ReportStatistics
        report={{
          ...report,
          average: 120,
        }}
        loading={false}
      />,
    );

    expect(screen.getByText("120.0")).toBeInTheDocument();
  });

  test("should display empty statistics correctly", () => {
    render(
      <ReportStatistics
        report={{
          ...report,
          highest: null,
          lowest: null,
          average: null,
          count: 0,
        }}
        loading={false}
      />,
    );

    expect(screen.getAllByText("—")).toHaveLength(3);

    expect(screen.getByText("0")).toBeInTheDocument();
  });

  test("should hide values while loading", () => {
    render(<ReportStatistics report={report} loading={true} />);

    expect(screen.queryByText("122.5")).not.toBeInTheDocument();
  });
});
