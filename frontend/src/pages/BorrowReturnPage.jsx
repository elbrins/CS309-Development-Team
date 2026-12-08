
import { useCallback, useEffect, useState } from "react";
import {
  LoadingBox,
  EmptyBox,
  ErrorBox,
} from "../components/UIStatus";
import { api } from "../api";

const BOOKS_STORAGE_KEY = "library_books";
const BORROWED_STORAGE_KEY = "library_borrowed";

const fmt = (d) =>
  d ? new Date(d).toLocaleDateString() : "-";

const readStorage = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export default function BorrowReturnPage() {
  // Local storage states
  const [books, setBooks] = useState(() =>
    readStorage(BOOKS_STORAGE_KEY)
  );

  const [borrowedRecords, setBorrowedRecords] = useState(() =>
    readStorage(BORROWED_STORAGE_KEY)
  );

  const [selectedBookId, setSelectedBookId] = useState("");
  const [borrowerName, setBorrowerName] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // API states
  const [pending, setPending] = useState([]);
  const [active, setActive] = useState([]);
  const [notice, setNotice] = useState("");
  const [apiLoading, setApiLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  // Save books to localStorage
  useEffect(() => {
    localStorage.setItem(
      BOOKS_STORAGE_KEY,
      JSON.stringify(books)
    );
  }, [books]);

  // Save borrowing records to localStorage
  useEffect(() => {
    localStorage.setItem(
      BORROWED_STORAGE_KEY,
      JSON.stringify(borrowedRecords)
    );
  }, [borrowedRecords]);

  // Automatically select the first book
  useEffect(() => {
    if (!selectedBookId && books.length > 0) {
      setSelectedBookId(String(books[0].id));
    }
  }, [books, selectedBookId]);

  // Load API reservations and loans
  const load = useCallback(async () => {
    setApiLoading(true);
    setError("");

    try {
      const [reservationResponse, loanResponse] =
        await Promise.all([
          api("/reservations?status=pending"),
          api("/loans?status=active"),
        ]);

      setPending(reservationResponse.reservations || []);
      setActive(loanResponse.loans || []);
    } catch (err) {
      setError(err.message || "Failed to load reservations and loans.");
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Calculate available copies
  function getAvailableCopies(book) {
    const total = Number(book.copies) || 0;

    if (typeof book.availableCopies === "number") {
      return book.availableCopies;
    }

    const activeBorrows = borrowedRecords.filter(
      (record) =>
        String(record.bookId) === String(book.id) &&
        !record.returnedAt
    ).length;

    return Math.max(0, total - activeBorrows);
  }

  // Borrow a book using localStorage
  function handleBorrow(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!selectedBookId) {
      setMessage("Please select a book to borrow.");
      return;
    }

    if (!borrowerName.trim()) {
      setMessage("Please enter borrower name.");
      return;
    }

    const targetBook = books.find(
      (book) =>
        String(book.id) === String(selectedBookId)
    );

    if (!targetBook) {
      setMessage("Selected book not found.");
      return;
    }

    const available = getAvailableCopies(targetBook);

    if (available <= 0) {
      setMessage(
        "No copies available for borrowing right now."
      );
      return;
    }

    setLoading(true);

    const newRecord = {
      id: Date.now(),
      bookId: targetBook.id,
      bookTitle: targetBook.title,
      borrowerName: borrowerName.trim(),
      borrowedAt: new Date().toLocaleDateString(),
      returnedAt: null,
    };

    setBooks((prev) =>
      prev.map((book) =>
        String(book.id) === String(selectedBookId)
          ? {
              ...book,
              availableCopies:
                getAvailableCopies(book) - 1,
            }
          : book
      )
    );

    setBorrowedRecords((prev) => [
      newRecord,
      ...prev,
    ]);

    setBorrowerName("");
    setMessage(
      `Borrowed "${targetBook.title}" successfully.`
    );

    setLoading(false);
  }

  // Return a locally borrowed book
  function handleReturn(recordId) {
    setError("");
    setMessage("");

    const targetRecord = borrowedRecords.find(
      (record) => record.id === recordId
    );

    if (!targetRecord || targetRecord.returnedAt) {
      return;
    }

    setLoading(true);

    setBorrowedRecords((prev) =>
      prev.map((record) =>
        record.id === recordId
          ? {
              ...record,
              returnedAt: new Date().toLocaleDateString(),
            }
          : record
      )
    );

    setBooks((prev) =>
      prev.map((book) => {
        if (
          String(book.id) !== String(targetRecord.bookId)
        ) {
          return book;
        }

        const total = Number(book.copies) || 1;
        const available = getAvailableCopies(book);

        return {
          ...book,
          availableCopies: Math.min(
            total,
            available + 1
          ),
        };
      })
    );

    setMessage(
      `Returned "${targetRecord.bookTitle}" successfully.`
    );

    setLoading(false);
  }

  // API actions: checkout reservation or return loan
  async function act(path, okMessage) {
    setError("");
    setNotice("");
    setActionLoading(path);

    try {
      await api(path, {
        method: "POST",
      });

      setNotice(okMessage);

      await load();
    } catch (err) {
      setError(
        err.message || "The requested action failed."
      );
    } finally {
      setActionLoading("");
    }
  }

  // Check whether a loan is overdue
  function overdue(date) {
    if (!date) return false;

    const dueDate = new Date(date);

    if (Number.isNaN(dueDate.getTime())) {
      return false;
    }

    return dueDate < new Date();
  }

  if (loading) {
    return (
      <LoadingBox
        title="Processing request..."
        description="Please wait while updating borrowing records."
      />
    );
  }

  return (
    <div>
      <h1 className="page-title">
        Borrow / Return Books
      </h1>

      {error && (
        <div className="lib-alert-error">
          {error}
        </div>
      )}

      {message && (
        <div className="lib-alert-success">
          {message}
        </div>
      )}

      {notice && (
        <div className="lib-alert-success">
          {notice}
        </div>
      )}

      {/* Local borrowing section */}
      <div className="lib-card" style={{ marginBottom: 24 }}>
        <h2>Borrow a Book</h2>

        {books.length === 0 ? (
          <EmptyBox
            title="No books available in catalog"
            description="Add books first on the Add Book page."
          />
        ) : (
          <form onSubmit={handleBorrow}>
            <div>
              <label>Book: </label>

              <select
                value={selectedBookId}
                onChange={(e) => {
                  setSelectedBookId(e.target.value);
                  setMessage("");
                }}
              >
                {books.map((book) => (
                  <option
                    key={book.id}
                    value={String(book.id)}
                  >
                    {book.title} - Available:{" "}
                    {getAvailableCopies(book)} /{" "}
                    {book.copies || 1}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Borrower Name: </label>

              <input
                type="text"
                value={borrowerName}
                onChange={(e) =>
                  setBorrowerName(e.target.value)
                }
                placeholder="Enter student/member name"
              />
            </div>

            <button type="submit" disabled={loading}>
              Borrow Book
            </button>
          </form>
        )}
      </div>

      {/* Local borrowing history */}
      <div className="lib-card" style={{ marginBottom: 24 }}>
        <h2>Borrowing History</h2>

        {borrowedRecords.length === 0 ? (
          <EmptyBox
            title="No borrowing records yet"
            description="Borrowing history will appear here once a book is borrowed."
          />
        ) : (
          <ul>
            {borrowedRecords.map((record) => (
              <li key={record.id}>
                <strong>{record.bookTitle}</strong>
                {" - Borrower: "}
                {record.borrowerName}
                {" | Borrowed: "}
                {record.borrowedAt}
                {" | "}

                {record.returnedAt ? (
                  <span>
                    Returned on {record.returnedAt}
                  </span>
                ) : (
                  <>
                    <span>Status: Active</span>{" "}

                    <button
                      type="button"
                      onClick={() => handleReturn(record.id)}
                    >
                      Return Book
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* API reservations */}
      <div className="lib-card" style={{ marginBottom: 24 }}>
        <h2>Pending Reservations</h2>

        {apiLoading ? (
          <p>Loading reservations...</p>
        ) : pending.length === 0 ? (
          <p className="subtitle">
            No pending reservations.
          </p>
        ) : (
          <table className="lib-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Books</th>
                <th>Requested</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {pending.map((reservation) => {
                const path =
                  `/reservations/${reservation.id}/checkout`;

                return (
                  <tr key={reservation.id}>
                    <td>
                      {reservation.user?.name || "Unknown"}
                    </td>

                    <td>
                      {(reservation.books || [])
                        .map((book) => book.title)
                        .join(", ")}
                    </td>

                    <td>
                      {fmt(reservation.createdAt)}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="lib-btn-primary"
                        disabled={!!actionLoading}
                        onClick={() =>
                          act(
                            path,
                            "Books checked out. Due in 14 days."
                          )
                        }
                      >
                        {actionLoading === path
                          ? "Processing..."
                          : "Check out"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* API active loans */}
      <div className="lib-card">
        <h2>Active Loans</h2>

        {apiLoading ? (
          <p>Loading active loans...</p>
        ) : active.length === 0 ? (
          <p className="subtitle">
            No books are currently on loan.
          </p>
        ) : (
          <table className="lib-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Book</th>
                <th>Borrowed</th>
                <th>Due</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {active.map((loan) => {
                const path = `/loans/${loan.id}/return`;

                return (
                  <tr key={loan.id}>
                    <td>
                      {loan.user?.name || "Unknown"}
                    </td>

                    <td>
                      {loan.book?.title || "Unknown"}
                    </td>

                    <td>{fmt(loan.borrowedAt)}</td>

                    <td>
                      {fmt(loan.dueDate)}

                      {overdue(loan.dueDate) && (
                        <span className="chip pending">
                          Overdue
                        </span>
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="lib-btn-outline"
                        disabled={!!actionLoading}
                        onClick={() =>
                          act(
                            path,
                            "Return recorded. Stock updated."
                          )
                        }
                      >
                        {actionLoading === path
                          ? "Processing..."
                          : "Mark returned"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
