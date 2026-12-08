import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Reviews from "./Reviews";

const DEMO_USER = { name: "Ahmed Mohamed", role: "Student" };

const DEMO_BOOKS = [
    {
        id: 1,
        title: "Clean Code",
        author: "Robert C. Martin",
        category: "Software Engineering",
        borrowStatus: "Returned",
        reviews: [
            {
                id: 101,
                user: "Sara Ali",
                rating: 5,
                comment: "Must-read book for every developer. The naming and function chapters changed how I write code.",
                date: "2026-11-18",
            },
            {
                id: 102,
                user: "Omar Hassan",
                rating: 4,
                comment: "Very practical examples and clear explanations, though some Java examples feel a bit dated.",
                date: "2026-11-21",
            },
        ],
    },
    {
        id: 2,
        title: "Design Patterns",
        author: "Erich Gamma",
        category: "Software Engineering",
        borrowStatus: "Borrowed",
        reviews: [
            {
                id: 201,
                user: "Mona Khaled",
                rating: 5,
                comment: "Classic reference for reusable object-oriented design solutions.",
                date: "2026-11-12",
            },
        ],
    },
    {
        id: 3,
        title: "Database System Concepts",
        author: "Abraham Silberschatz",
        category: "Databases",
        borrowStatus: "Not Borrowed",
        reviews: [],
    },
    {
        id: 4,
        title: "The Pragmatic Programmer",
        author: "Andrew Hunt",
        category: "Programming",
        borrowStatus: "Returned",
        reviews: [
            {
                id: 401,
                user: "Youssef Tarek",
                rating: 5,
                comment: "Short, actionable tips that stay relevant across any programming language.",
                date: "2026-11-15",
            },
        ],
    },
];

function renderReviews(props = {}) {
    return render(<Reviews books={DEMO_BOOKS} currentUser={DEMO_USER} {...props} />);
}

describe("Reviews Component", () => {
    test("displays existing reviews for each book so all users can view them", () => {
        renderReviews();

        expect(screen.getByText("Student Reviews (2)")).toBeInTheDocument();
        expect(screen.getByText("Sara Ali")).toBeInTheDocument();
        expect(screen.getByText("Omar Hassan")).toBeInTheDocument();

        // Switch to Design Patterns (Borrowed, 1 existing review)
        fireEvent.click(screen.getByRole("button", { name: /Design Patterns/i }));
        expect(screen.getByText("Student Reviews (1)")).toBeInTheDocument();
        expect(screen.getByText("Mona Khaled")).toBeInTheDocument();
    });

    test("prevents student from reviewing a book that has not been returned yet", () => {
        renderReviews();

        // Design Patterns starts with borrowStatus: "Borrowed"
        fireEvent.click(screen.getByRole("button", { name: /Design Patterns/i }));
        expect(
            screen.getByText(/Return the book first to leave a star rating and review/i)
        ).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Submit Review/i })).not.toBeInTheDocument();

        // Database System Concepts starts with borrowStatus: "Not Borrowed"
        fireEvent.click(screen.getByRole("button", { name: /Database System Concepts/i }));
        expect(
            screen.getByText(/only after borrowing and returning it/i)
        ).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Submit Review/i })).not.toBeInTheDocument();
    });

    test("allows student to rate with stars and comment after returning a borrowed book", () => {
        renderReviews();

        fireEvent.click(screen.getByRole("button", { name: /Design Patterns/i }));
        fireEvent.click(screen.getByRole("button", { name: /Mark as Returned/i }));

        // Validation when submitting empty form
        fireEvent.click(screen.getByRole("button", { name: /Submit Review/i }));
        expect(screen.getByRole("alert")).toHaveTextContent(/select a star rating/i);

        // Select 4 stars and write a comment
        fireEvent.click(screen.getByRole("radio", { name: "Rate 4 stars" }));
        fireEvent.change(screen.getByLabelText(/Your Comment/i), {
            target: { value: "Great explanation of Gang of Four patterns." },
        });
        fireEvent.click(screen.getByRole("button", { name: /Submit Review/i }));

        expect(screen.getByText("Student Reviews (2)")).toBeInTheDocument();
        expect(screen.getByText("Ahmed Mohamed")).toBeInTheDocument();
        expect(
            screen.getByText("Great explanation of Gang of Four patterns.")
        ).toBeInTheDocument();
    });

    test("works for a single book prop and respects hasReturned prop", () => {
        const sampleBook = {
            id: 99,
            title: "Refactoring",
            author: "Martin Fowler",
            category: "Software Engineering",
            reviews: [
                { id: 1, user: "Nourhan Adel", rating: 5, comment: "Essential read.", date: "2026-11-20" },
            ],
        };

        const { rerender } = render(
            <Reviews book={sampleBook} currentUser={DEMO_USER} hasReturned={false} />
        );
        expect(screen.getByText("Nourhan Adel")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Submit Review/i })).not.toBeInTheDocument();

        rerender(<Reviews book={sampleBook} currentUser={DEMO_USER} hasReturned={true} />);
        expect(screen.getByRole("button", { name: /Submit Review/i })).toBeInTheDocument();
    });

    test("shows a delete button only on the signed-in user's own review", () => {
        const book = {
            id: "b1",
            title: "Refactoring",
            author: "Martin Fowler",
            category: "Software Engineering",
            borrowStatus: "Returned",
            reviews: [
                { id: "r1", user: "Ahmed Mohamed", userId: "u1", rating: 5, comment: "Mine.", date: "2026-11-20" },
                { id: "r2", user: "Sara Ali", userId: "u2", rating: 4, comment: "Theirs.", date: "2026-11-21" },
            ],
        };

        render(
            <Reviews
                book={book}
                currentUser={{ id: "u1", name: "Ahmed Mohamed", role: "Student" }}
                onDeleteReview={jest.fn()}
            />
        );

        expect(screen.getByRole("button", { name: "Delete review by Ahmed Mohamed" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Delete review by Sara Ali" })).not.toBeInTheDocument();
    });

    test("deletes own review after confirmation and does not delete when cancelled", async () => {
        const ownReview = { id: "r1", user: "Ahmed Mohamed", userId: "u1", rating: 5, comment: "Mine.", date: "2026-11-20" };
        const book = {
            id: "b1",
            title: "Refactoring",
            author: "Martin Fowler",
            category: "Software Engineering",
            borrowStatus: "Returned",
            reviews: [ownReview],
        };
        const onDeleteReview = jest.fn().mockResolvedValue();
        const confirmSpy = jest.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);

        try {
            render(
                <Reviews
                    book={book}
                    currentUser={{ id: "u1", name: "Ahmed Mohamed", role: "Student" }}
                    onDeleteReview={onDeleteReview}
                />
            );

            fireEvent.click(screen.getByRole("button", { name: "Delete review by Ahmed Mohamed" }));
            expect(onDeleteReview).not.toHaveBeenCalled();

            fireEvent.click(screen.getByRole("button", { name: "Delete review by Ahmed Mohamed" }));
            await waitFor(() => expect(onDeleteReview).toHaveBeenCalledWith(ownReview));
            expect(await screen.findByText("Your review has been deleted.")).toBeInTheDocument();
        } finally {
            confirmSpy.mockRestore();
        }
    });

    test("allows another user with the same display name to submit a review when userIds differ", () => {
        const book = {
            id: "b1",
            title: "Refactoring",
            author: "Martin Fowler",
            category: "Software Engineering",
            borrowStatus: "Returned",
            reviews: [
                { id: "r1", user: "Ahmed Mohamed", userId: "u2", rating: 5, comment: "Other user.", date: "2026-11-20" },
            ],
        };

        render(
            <Reviews
                book={book}
                currentUser={{ id: "u1", name: "Ahmed Mohamed", role: "Student" }}
            />
        );

        expect(screen.getByRole("button", { name: /Submit Review/i })).toBeInTheDocument();
    });
});
