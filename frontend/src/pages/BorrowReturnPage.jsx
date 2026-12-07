import { useEffect, useState } from "react";
import { LoadingBox, EmptyBox, ErrorBox } from "../components/UIStatus";
import { useCallback } from "react";
import { api } from "../api";

const fmt = (d) => (d ? new Date(d).toLocaleDateString() : "-");

// Librarian screen: check out pending reservations, record returns.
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

    const [pending, setPending] = useState([]);
    const [active, setActive] = useState([]);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const load = useCallback(async () => {
      try {
        const [r, l] = await Promise.all([api("/reservations?status=pending"), api("/loans?status=active")]);
        setPending(r.reservations);
        setActive(l.loans);
      } catch (err) {
        setError(err.message);
      }
    }, []);
    useEffect(() => { load(); }, [load]);

    const act = async (path, okMessage) => {
      setError("");
      setNotice("");
      try {
        await api(path, { method: "POST" });
        setNotice(okMessage);
        await load();
      } catch (err) {
        setError(err.message);
      }
    };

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

  const overdue = (d) => new Date(d) < new Date();

  return (
    <>
      <h1 className="page-title">Loans & Returns</h1>
      {error && <div className="lib-alert-error">{error}</div>}
      {notice && <div className="lib-alert-success">{notice}</div>}

      <div className="lib-card" style={{ marginBottom: 24 }}>
        <h2>Pending reservations</h2>
        {pending.length === 0 ? <p className="subtitle">No pending reservations.</p> : (
          <table className="lib-table">
            <thead><tr><th>Student</th><th>Books</th><th>Requested</th><th></th></tr></thead>
            <tbody>
              {pending.map((r) => (
                <tr key={r.id}>
                  <td>{r.user?.name}</td>
                  <td>{r.books.map((b) => b.title).join(", ")}</td>
                  <td>{fmt(r.createdAt)}</td>
                  <td>
                    <button className="lib-btn-primary" onClick={() => act(`/reservations/${r.id}/checkout`, "Books checked out. Due in 14 days.")}>
                      Check out
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="lib-card">
        <h2>Active loans</h2>
        {active.length === 0 ? <p className="subtitle">No books are currently on loan.</p> : (
          <table className="lib-table">
            <thead><tr><th>Student</th><th>Book</th><th>Borrowed</th><th>Due</th><th></th></tr></thead>
            <tbody>
              {active.map((l) => (
                <tr key={l.id}>
                  <td>{l.user?.name}</td>
                  <td>{l.book?.title}</td>