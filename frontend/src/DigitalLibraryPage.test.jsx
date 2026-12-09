import { fireEvent, render, screen } from "@testing-library/react";
import DigitalLibraryPage from "./pages/DigitalLibraryPage";
import { getDigitalResources } from "./api";
import { useAuth } from "./context/AuthContext";

jest.mock("./api", () => ({
  api: jest.fn(),
  getDigitalResources: jest.fn(),
  setDigitalApproval: jest.fn(),
  uploadDigitalPdf: jest.fn(),
}));
jest.mock("./context/AuthContext", () => ({ useAuth: jest.fn() }));

describe("Digital library guest access", () => {
  beforeEach(() => {
    getDigitalResources.mockReset();
    useAuth.mockReturnValue({ role: null, user: null });
  });

  test("shows approved resources to guests and retries failed list requests", async () => {
    getDigitalResources
      .mockRejectedValueOnce(new Error("Cannot reach the server"))
      .mockResolvedValueOnce([
        {
          id: "resource-1",
          bookId: "book-1",
          bookTitle: "Public Book",
          pdfUrl: "https://example.com/public-book.pdf",
          status: "approved",
        },
      ]);

    render(<DigitalLibraryPage />);

    expect(await screen.findByText("Cannot reach the server")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Public Book")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open PDF/i })).toHaveAttribute(
      "href",
      "https://example.com/public-book.pdf"
    );
    expect(getDigitalResources).toHaveBeenCalledTimes(2);
  });
});
