import { Link } from "react-router-dom";

export default function BookCard({ book, children }) {
  const available = book.availableCopies > 0;
  return (
    <div className="lib-card book-card">
      {book.coverUrl ? (
        <img className="book-cover" src={book.coverUrl} alt={book.title} />
      ) : (
        <div className="book-cover book-cover-ph">{book.title}</div>
      )}
      <div className="book-top">
        <span className="book-category">{book.category}</span>
        <span className={`availability-badge ${available ? "available" : "unavailable"}`}>
          {available ? `${book.availableCopies} of ${book.totalCopies} available` : "Unavailable"}
        </span>
      </div>
      <h3 className="book-title">{book.title}</h3>
      <p className="book-author">by {book.author}</p>
      <div className="book-actions">
        <Link to={`/books/${book.id}`} className="lib-btn-primary" style={{ textDecoration: "none" }}>
          View Details
        </Link>
        {children}
      </div>
    </div>
  );
}
