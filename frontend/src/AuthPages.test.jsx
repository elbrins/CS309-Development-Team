import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

  test("keeps the login form available after invalid credentials", async () => {
    login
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

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
    expect(screen.getByPlaceholderText("Enter your email")).toHaveValue("ada@example.com");
    expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "ada.correct@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await screen.findByRole("button", { name: "Login" });

    await waitFor(() => expect(login).toHaveBeenCalledTimes(2));
    expect(login).toHaveBeenLastCalledWith("ada.correct@example.com", "password");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("keeps registration values available after a server error", async () => {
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

    expect(await screen.findByRole("alert")).toHaveTextContent("Email already exists");
    expect(screen.getByPlaceholderText("Enter your email")).toHaveValue("ada@example.com");

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "ada.new@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));
    await screen.findByRole("button", { name: "Create Account" });

    expect(register).toHaveBeenCalledTimes(2);
    expect(register).toHaveBeenLastCalledWith({
      name: "Ada Lovelace",
      email: "ada.new@example.com",
      password: "password",
      role: "student",
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
