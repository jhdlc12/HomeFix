import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import Register from "./Register";
import { registerUser } from "../services/authApi";

vi.mock("../services/authApi", () => ({
  registerUser: vi.fn(),
}));

const renderRegister = () => {
  return render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<h1>Login</h1>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("Register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render the registration form", () => {
    renderRegister();

    expect(
      screen.getByRole("heading", {
        name: "Create your account",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("First name")).toBeInTheDocument();
    expect(screen.getByLabelText("Last name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Create account",
      }),
    ).toBeInTheDocument();
  });

  it("should submit the registration form", async () => {
    const user = userEvent.setup();

    registerUser.mockResolvedValue({
      message: "User registered successfully",
    });

    renderRegister();

    await user.type(screen.getByLabelText("First name"), "Juan");
    await user.type(screen.getByLabelText("Last name"), "Dela Cruz");
    await user.type(screen.getByLabelText("Email"), "juan@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");

    await user.click(
      screen.getByRole("button", {
        name: "Create account",
      }),
    );

    await waitFor(() => {
      expect(registerUser).toHaveBeenCalledWith({
        firstname: "Juan",
        lastname: "Dela Cruz",
        email: "juan@example.com",
        password: "password123",
      });
    });
  });

  it("should display an error when registration fails", async () => {
    const user = userEvent.setup();

    registerUser.mockRejectedValue({
      response: {
        data: {
          message: "Email already exists",
        },
      },
    });

    renderRegister();

    await user.type(screen.getByLabelText("First name"), "Juan");
    await user.type(screen.getByLabelText("Last name"), "Dela Cruz");
    await user.type(screen.getByLabelText("Email"), "juan@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");

    await user.click(
      screen.getByRole("button", {
        name: "Create account",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email already exists",
    );
  });

  it("should navigate to login after successful registration", async () => {
    const user = userEvent.setup();

    registerUser.mockResolvedValue({
      message: "User registered successfully",
    });

    renderRegister();

    await user.type(screen.getByLabelText("First name"), "Juan");
    await user.type(screen.getByLabelText("Last name"), "Dela Cruz");
    await user.type(screen.getByLabelText("Email"), "juan@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");

    await user.click(
      screen.getByRole("button", {
        name: "Create account",
      }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", {
          name: "Login",
        }),
      ).toBeInTheDocument();
    });
  });
});
