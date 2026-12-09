
import LibrarianDashboard from "../components/LibrarianDashboard";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import BookCard from "../components/BookCard";

function HomePage() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/books?limit=4")
      .then((data) => setBooks(data.books))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/catalog?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <section className="lib-card hero-section">
        <div className="hero-badge">{user ? `Logged in as: ${user.name} (${role})` : "Guest Visitor"}</div>
        <h1>Welcome to the Smart Library System</h1>
        <p className="subtitle">
          Find a book, check how many copies are available, and reserve it online.
        </p>
        <form className="search-box" onSubmit={handleSearch}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or author..."
          />
          <button type="submit" className="lib-btn-primary">Search</button>
        </form>
      </section>

      {role === "librarian" && <LibrarianDashboard />}

      <section className="featured-section">
        <div className="section-header">
          <h2>Latest Books</h2>
        </div>
        {error && <div className="lib-alert-error">{error}</div>}
        {loading ? (
          <p className="subtitle">Loading...</p>
        ) : books.length === 0 && !error ? (
          <div className="lib-card empty-state"><p>No books yet.</p></div>
        ) : (
          <div className="books-grid">
            {books.map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        )}
      </section>
    </>
  );
}

export default HomePage;