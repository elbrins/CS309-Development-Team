import { render, screen } from "@testing-library/react";
import { api } from "../api";
import LibrarianBooksPage from "./LibrarianBooksPage";

jest.mock("../api", () => ({ api: jest.fn() }));
jest.mock("react-router-dom", () => ({
  Link: ({ children }) => children,
}));
jest.mock("../components/DeleteBookModal", () => () => null);

describe("Librarian books list", () => {
  beforeEach(() => {
    api.mockReset();
  });

  test("shows uploaded book covers in the management table", async () => {
    api.mockResolvedValue({
      books: [
        {
          id: "book-1",
          title: "The Silent Shore",
          author: "A. Writer",
          category: "Fiction",
          availableCopies: 2,
          totalCopies: 3,
          coverUrl: "https://example.com/silent-shore.jpg",
        },
        {
          id: "book-2",
          title: "Uncovered Book",
          author: "B. Writer",
          category: "History",
          availableCopies: 1,
          totalCopies: 1,
          coverUrl: "",
        },
      ],
    });

    render(<LibrarianBooksPage />);

    const cover = await screen.findByRole("img", { name: "The Silent Shore cover" });
    expect(cover).toHaveAttribute("src", "https://example.com/silent-shore.jpg");
    expect(screen.getByText("No cover")).toBeInTheDocument();
  });
});
