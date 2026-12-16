import { describe, test, expect, vi, beforeEach } from "vitest";

import { render, screen, waitFor } from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import userEvent from "@testing-library/user-event";

import Login from "../../pages/Login";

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

const mockLogin = vi.fn();

const renderLogin = () => {
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>,
  );
};

beforeEach(() => {
  vi.resetAllMocks();

  useAuth.mockReturnValue({
    login: mockLogin,
    sessionError: "",
  });
});

describe("Login Page", () => {
  test("should render login page", () => {
    renderLogin();

    expect(screen.getByText("Welcome back")).toBeInTheDocument();

    expect(screen.getByLabelText("Email address")).toBeInTheDocument();

    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  test("should reject empty login form", async () => {
    const user = userEvent.setup();

    renderLogin();

    await user.click(
      screen.getByRole("button", {
        name: "Sign in",
      }),
    );

    expect(await screen.findByText("Email is required.")).toBeInTheDocument();

    expect(screen.getByText("Password is required.")).toBeInTheDocument();

    expect(mockLogin).not.toHaveBeenCalled();
  });

  test("should reject invalid email", async () => {
    const user = userEvent.setup();

    renderLogin();

    await user.type(screen.getByLabelText("Email address"), "invalid-email");

    await user.click(
      screen.getByRole("button", {
        name: "Sign in",
      }),
    );

    expect(
      await screen.findByText("Please enter a valid email address."),
    ).toBeInTheDocument();
  });

  test("should submit valid login credentials", async () => {
    const user = userEvent.setup();

    mockLogin.mockResolvedValue({
      success: true,
    });

    renderLogin();

    await user.type(
      screen.getByLabelText("Email address"),
      "patient@example.com",
    );

    await user.type(screen.getByLabelText("Password"), "Test@12345");

    await user.click(
      screen.getByRole("button", {
        name: "Sign in",
      }),
    );

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: "patient@example.com",
        password: "Test@12345",
      });
    });
  });

  test("should display invalid credentials error", async () => {
    const user = userEvent.setup();

    mockLogin.mockRejectedValue({
      response: {
        status: 401,
        data: {
          message: "Invalid email or password.",
        },
      },
    });

    renderLogin();

    await user.type(
      screen.getByLabelText("Email address"),
      "patient@example.com",
    );

    await user.type(screen.getByLabelText("Password"), "Incorrect123");

    await user.click(
      screen.getByRole("button", {
        name: "Sign in",
      }),
    );

    expect(
      await screen.findByText("Invalid email or password."),
    ).toBeInTheDocument();
  });

  test("should toggle password visibility", async () => {
    const user = userEvent.setup();

    renderLogin();

    const passwordInput = screen.getByLabelText("Password");

    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(
      screen.getByRole("button", {
        name: "Show password",
      }),
    );

    expect(passwordInput).toHaveAttribute("type", "text");
  });
});
