import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { useBasket } from "../context/BasketContext";
import Reviews from "../Reviews";
import DeleteBookModal from "../components/DeleteBookModal";

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "Guest");

export default function BookDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const basket = useBasket();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [borrowStatus, setBorrowStatus] = useState("Not Borrowed");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const loadReviews = useCallback(async () => {
    const d = await api(`/books/${id}/reviews`);
    setReviews(
      d.reviews.map((r) => ({
        id: r.id,
        userId: r.user?.id || r.user?._id || "",
        user: r.user?.name || "Student",
        rating: r.rating,
        comment: r.comment,
        date: (r.createdAt || "").slice(0, 10),
      }))
    );
  }, [id]);

  useEffect(() => {
    (async () => {
      try {
        const d = await api(`/books/${id}`);
        setBook(d.book);
        await loadReviews();
        if (role === "student") {
          const { loans } = await api("/loans/mine");
          const mine = loans.filter((l) => (l.book?.id || l.book?._id) === id);
          setBorrowStatus(
            mine.some((l) => l.returnedAt) ? "Returned" : mine.length ? "Borrowed" : "Not Borrowed"
          );
        } else {
          setBorrowStatus("Not Borrowed");
        }
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [id, role, loadReviews]);

  // The Reviews component (built by the team) shows the form; we send the review to the API here.
  const handleReviewAdded = async (bookId, review) => {
    try {
      await api(`/books/${id}/reviews`, { method: "POST", body: { rating: review.rating, comment: review.comment } });
      const d = await api(`/books/${id}`);
      setBook(d.book);
      setError("");
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      await loadReviews();
    }
  };

  const handleReviewDeleted = async (review) => {
    try {
      await api(`/reviews/${review.id}`, { method: "DELETE" });
      const d = await api(`/books/${id}`);
      setBook(d.book);
      setError("");
      await loadReviews();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const reviewBook = useMemo(
    () => (book ? { id: book.id, title: book.title, author: book.author, category: book.category, borrowStatus, reviews } : null),
    [book, borrowStatus, reviews]
  );
  const currentUser = useMemo(
    () => ({ id: user?.id || user?._id || "", name: user?.name || "Guest", role: cap(role) }),
    [user, role]
  );

  const confirmDelete = async (b) => {
    try {
      await api(`/books/${b.id}`, { method: "DELETE" });
      navigate("/librarian");
    } catch (err) {
      setError(err.message);
      setToDelete(null);
    }
  };

  if (error && !book) return <div className="lib-alert-error">{error}</div>;
  if (!book) return <p className="subtitle">Loading...</p>;

  const available = book.availableCopies > 0;
  const inBasket = basket.has(book.id);

  return (
    <>
      <p style={{ margin: "16px 0" }}><Link to="/catalog">← Back to Catalog</Link></p>
      {error && <div className="lib-alert-error">{error}</div>}
      {notice && <div className="lib-alert-success">{notice}</div>}

      <div className="lib-card" style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
        <div style={{ width: 220 }}>
          {book.coverUrl ? (
            <img className="book-cover" style={{ height: 300 }} src={book.coverUrl} alt={book.title} />
          ) : (
            <div className="book-cover book-cover-ph" style={{ height: 300 }}>No cover yet</div>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 240 }}>
          <span className="book-category">{book.category}</span>
          <h1 style={{ margin: "8px 0 4px" }}>{book.title}</h1>
          <p className="book-author">by {book.author}</p>
          {book.isbn && <p className="book-author">ISBN: {book.isbn}</p>}
          <p style={{ margin: "12px 0" }}>{book.description || "No description."}</p>
          <p>
            <strong>Copies available:</strong>{" "}
            <span className={`availability-badge ${available ? "available" : "unavailable"}`}>
              {book.availableCopies} of {book.totalCopies}
            </span>
          </p>
          <p style={{ margin: "8px 0" }}>Rating: {book.reviewCount ? `★ ${book.averageRating} (${book.reviewCount})` : "No reviews yet"}</p>

          <div className="row-actions" style={{ marginTop: 16 }}>
            {role === "student" && (
              <button
                className="lib-btn-primary"
                disabled={!available || inBasket}
                onClick={() => {
                  basket.add(book);
                  setNotice(`"${book.title}" added to your basket.`);
                }}
              >
                {!available ? "Unavailable" : inBasket ? "In basket" : "Add to basket"}
              </button>
            )}
            {!user && <Link to="/login" className="lib-btn-primary" style={{ textDecoration: "none" }}>Log in to reserve</Link>}
            {role === "librarian" && (
              <>
                <Link to={`/librarian/books/${book.id}/edit`} className="lib-btn-outline" style={{ textDecoration: "none" }}>Edit</Link>
                <button className="lib-btn-danger" onClick={() => setToDelete(book)}>Delete</button>
              </>
            )}
          </div>
        </div>
      </div>

      <Reviews
        book={reviewBook}
        currentUser={currentUser}
        onReviewAdded={handleReviewAdded}
        onDeleteReview={user ? handleReviewDeleted : undefined}
      />

      <DeleteBookModal book={toDelete} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
