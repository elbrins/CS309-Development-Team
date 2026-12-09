import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Profile from "./profile";
import { api } from "./api";
import { useAuth } from "./context/AuthContext";

jest.mock("./api", () => ({ api: jest.fn() }));
jest.mock("./context/AuthContext", () => ({ useAuth: jest.fn() }));

describe("Profile page", () => {
  beforeEach(() => {
    api.mockReset();
    useAuth.mockReturnValue({ saveUser: jest.fn() });
  });

  test("keeps the profile visible when the name validation fails", async () => {
    api.mockResolvedValue({
      user: { name: "Ada Lovelace", email: "ada@example.com", role: "student" },
    });

    render(<Profile />);
    await screen.findByText("Ada Lovelace");
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "  " } });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByText("Full name is required.")).toBeInTheDocument();
    expect(screen.getByText("My Profile")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  test("retries loading the profile after the initial request fails", async () => {
    api
      .mockRejectedValueOnce(new Error("Server unavailable"))
      .mockResolvedValueOnce({
        user: { name: "Ada Lovelace", email: "ada@example.com", role: "student" },
      });

    render(<Profile />);
    expect(await screen.findByText("Server unavailable")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
    await waitFor(() => expect(api).toHaveBeenCalledTimes(2));
  });
});
