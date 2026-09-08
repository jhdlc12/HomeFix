import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import Login from "./Login";
import { loginUser } from "../services/authApi";
import { AuthProvider } from "../context/AuthContext";

vi.mock("../services/authApi", () => ({
  loginUser: vi.fn(),
}));

const renderLogin = () => {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </AuthProvider>,
  );
};

describe("Login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render the login form", () => {
    renderLogin();

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Login",
      }),
    ).toBeInTheDocument();
  });

  it("should submit the login form", async () => {
    const user = userEvent.setup();

    loginUser.mockResolvedValue({
      message: "Login successful",
      data: {
        token: "test-token",
        user: {
          _id: "1",
          firstname: "Juan",
          lastname: "Dela Cruz",
          email: "juan@example.com",
        },
      },
    });

    renderLogin();

    await user.type(screen.getByLabelText("Email"), "juan@example.com");

    await user.type(screen.getByLabelText("Password"), "password123");

    await user.click(
      screen.getByRole("button", {
        name: "Login",
      }),
    );

    expect(loginUser).toHaveBeenCalledWith({
      email: "juan@example.com",
      password: "password123",
    });
  });

  it("should display an error when login fails", async () => {
    const user = userEvent.setup();

    loginUser.mockRejectedValue({
      response: {
        data: {
          message: "Invalid credentials",
        },
      },
    });

    renderLogin();

    await user.type(screen.getByLabelText("Email"), "juan@example.com");

    await user.type(screen.getByLabelText("Password"), "wrong-password");

    await user.click(
      screen.getByRole("button", {
        name: "Login",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid credentials",
    );
  });
});
