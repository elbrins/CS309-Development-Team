import { useEffect, useState } from "react";
import { LoadingBox, EmptyBox, ErrorBox } from "../components/UIStatus";

const BOOKS_STORAGE_KEY = "library_books";
const BORROWED_STORAGE_KEY = "library_borrowed_books";

export default function BorrowReturnPage() {
  const [books, setBooks] = useState(() => {
    const saved = localStorage.getItem(BOOKS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [borrowedRecords, setBorrowedRecords] = useState(() => {
    const saved = localStorage.getItem(BORROWED_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedBookId, setSelectedBookId] = useState("");
  const [borrowerName, setBorrowerName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem(BORROWED_STORAGE_KEY, JSON.stringify(borrowedRecords));
  }, [borrowedRecords]);

  useEffect(() => {
    if (!selectedBookId && books.length > 0) {
      setSelectedBookId(String(books[0].id));
    }
  }, [books, selectedBookId]);

  function getAvailableCopies(book) {
    const total = Number(book.copies) || 0;
    if (typeof book.availableCopies === "number") {
      return book.availableCopies;
    }
    const activeBorrows = borrowedRecords.filter(
        (r) => String(r.bookId) === String(book.id) && !r.returnedAt
    ).length;
    return Math.max(0, total - activeBorrows);
  }

  function handleBorrow(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!selectedBookId) {
      setLoading(false);
      setMessage("Please select a book to borrow.");
      return;
    }

    if (!borrowerName.trim()) {
      setLoading(false);
      setMessage("Please enter borrower name.");
      return;
    }

    const targetBook = books.find(
        (b) => String(b.id) === String(selectedBookId)
    );
    if (!targetBook) {
      setLoading(false);
      setMessage("Selected book not found.");
      return;
    }

    const available = getAvailableCopies(targetBook);
    if (available <= 0) {
      setLoading(false);
      setMessage("No copies available for borrowing right now.");
      return;
    }

    setBooks((prev) =>
        prev.map((book) =>
            String(book.id) === String(selectedBookId)
                ? {
                  ...book,
                  availableCopies: getAvailableCopies(book) - 1,
                }
                : book
        )
    );

    const newRecord = {
      id: Date.now(),
      bookId: targetBook.id,
      bookTitle: targetBook.title,
      borrowerName: borrowerName.trim(),
      borrowedAt: new Date().toLocaleDateString(),
      returnedAt: null,
    };

    setBorrowedRecords((prev) => [newRecord, ...prev]);
    setBorrowerName("");
    setMessage(`Borrowed "${targetBook.title}" successfully.`);
    setLoading(false);
  }

  function handleReturn(recordId) {
    setError("");
    setLoading(true);

    const targetRecord = borrowedRecords.find((r) => r.id === recordId);
    if (!targetRecord || targetRecord.returnedAt) {
      setLoading(false);
      return;
    }

    setBorrowedRecords((prev) =>
        prev.map((r) =>
            r.id === recordId ? { ...r, returnedAt: new Date().toLocaleDateString() } : r
        )
    );

    setBooks((prev) =>
        prev.map((book) => {
          if (String(book.id) !== String(targetRecord.bookId)) return book;
          const total = Number(book.copies) || 1;
          const nextAvailable = Math.min(total, getAvailableCopies(book) + 1);
          return { ...book, availableCopies: nextAvailable };
        })
    );

    setMessage(`Returned "${targetRecord.bookTitle}" successfully.`);
    setLoading(false);
  }

  if (loading) {
    return (
        <LoadingBox
            title="Processing request..."
            description="Please wait while updating borrowing records."
        />
    );
  }

  if (error) {
    return <ErrorBox title="Something went wrong" description={error} />;
  }

  return (
      <div>
        <h2>Borrow / Return Books</h2>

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
                      <option key={book.id} value={String(book.id)}>
                        {book.title} - Available: {getAvailableCopies(book)} /{" "}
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
                    onChange={(e) => setBorrowerName(e.target.value)}
                    placeholder="Enter student/member name"
                />
              </div>

              <button type="submit">Borrow Book</button>
            </form>
        )}

        {message && <p>{message}</p>}

        <h3>Borrowed Books</h3>
        {borrowedRecords.length === 0 ? (
            <EmptyBox
                title="No borrowing records yet"
                description="Borrowing history will appear here once a book is borrowed."
            />
        ) : (
            <ul>
              {borrowedRecords.map((record) => (
                  <li key={record.id}>
                    <strong>{record.bookTitle}</strong> - Borrower:{" "}
                    {record.borrowerName} | Borrowed: {record.borrowedAt} |{" "}
                    {record.returnedAt ? (
                        <span>Returned on {record.returnedAt}</span>
                    ) : (
                        <>
                          <span>Status: Active</span>{" "}
                          <button type="button" onClick={() => handleReturn(record.id)}>
                            Return Book
                          </button>
                        </>
                    )}
                  </li>
              ))}
            </ul>
        )}
      </div>
  );
}