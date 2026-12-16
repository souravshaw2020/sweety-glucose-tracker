import { describe, test, expect, vi, beforeEach } from "vitest";

import { render, screen, waitFor } from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import userEvent from "@testing-library/user-event";

import Register from "../../pages/Register";

import useAuth from "../../hooks/useAuth";

vi.mock("../../hooks/useAuth", () => ({
  default: vi.fn(),
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockRegister = vi.fn();

const renderRegister = () => {
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>,
  );
};

const fillRegistrationForm = async (user, confirmPassword = "Test@12345") => {
  await user.type(screen.getByLabelText("Full name"), "Demo Patient");

  await user.type(
    screen.getByLabelText("Email address"),
    "patient@example.com",
  );

  await user.type(screen.getByLabelText("Password"), "Test@12345");

  await user.type(screen.getByLabelText("Confirm password"), confirmPassword);
};

beforeEach(() => {
  vi.resetAllMocks();

  useAuth.mockReturnValue({
    register: mockRegister,
  });
});

describe("Registration Page", () => {
  test("should render registration form", () => {
    renderRegister();

    expect(screen.getByText("Create your account")).toBeInTheDocument();

    expect(screen.getByLabelText("Full name")).toBeInTheDocument();

    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
  });

  test("should reject empty registration form", async () => {
    const user = userEvent.setup();

    renderRegister();

    await user.click(
      screen.getByRole("button", {
        name: "Create account",
      }),
    );

    expect(
      await screen.findByText("Full name is required."),
    ).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  test("should reject mismatched passwords", async () => {
    const user = userEvent.setup();

    renderRegister();

    await fillRegistrationForm(user, "OtherPassword123");

    await user.click(
      screen.getByRole("button", {
        name: "Create account",
      }),
    );

    expect(
      await screen.findByText("Passwords do not match."),
    ).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  test("should register valid user", async () => {
    const user = userEvent.setup();

    mockRegister.mockResolvedValue({
      success: true,
    });

    renderRegister();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create account",
      }),
    );

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: "Demo Patient",
        email: "patient@example.com",
        password: "Test@12345",
      });
    });
  });

  test("should display duplicate email error", async () => {
    const user = userEvent.setup();

    mockRegister.mockRejectedValue({
      response: {
        status: 409,
        data: {
          message: "An account with this email already exists.",
        },
      },
    });

    renderRegister();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create account",
      }),
    );

    expect(
      await screen.findByText("An account with this email already exists."),
    ).toBeInTheDocument();
  });
});
