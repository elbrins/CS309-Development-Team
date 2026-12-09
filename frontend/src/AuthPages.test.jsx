import { fireEvent, render, screen } from "@testing-library/react";
import Login from "./Login";
import Register from "./Register";
import { useAuth } from "./context/AuthContext";

jest.mock("./context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("react-router-dom", () => ({
  Link: ({ children }) => children,
  useLocation: () => ({ state: null }),
  useNavigate: () => jest.fn(),
}));

describe("Authentication page errors", () => {
  const login = jest.fn();
  const register = jest.fn();

  beforeEach(() => {
    login.mockReset();
    register.mockReset();
    useAuth.mockReturnValue({ login, register });
  });

  test("Retry resubmits login and Back to form lets the user edit", async () => {
    login
      .mockRejectedValueOnce(new Error("Invalid credentials"))
      .mockRejectedValueOnce(new Error("Invalid credentials"))
      .mockResolvedValueOnce({});

    render(<Login />);

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
    expect(login).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole("button", { name: "Back to form" }));
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await screen.findByRole("button", { name: "Login" });
    expect(login).toHaveBeenCalledTimes(3);
  });

  test("Retry resubmits registration with the entered form values", async () => {
    register
      .mockRejectedValueOnce(new Error("Email already exists"))
      .mockResolvedValueOnce({});

    render(<Register />);

    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("At least 8 characters"), {
      target: { value: "password" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm your password"), {
      target: { value: "password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByText("Email already exists")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await screen.findByRole("button", { name: "Create Account" });

    expect(register).toHaveBeenCalledTimes(2);
    expect(register).toHaveBeenLastCalledWith({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "password",
      role: "student",
    });
  });
});
