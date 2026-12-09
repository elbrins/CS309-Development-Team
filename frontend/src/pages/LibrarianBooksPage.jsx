import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import DeleteBookModal from "../components/DeleteBookModal";

export default function LibrarianBooksPage() {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(() => {
    api("/books?limit=100").then((d) => setBooks(d.books)).catch((err) => setError(err.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const confirmDelete = async (book) => {
    setError("");
    try {
      await api(`/books/${book.id}`, { method: "DELETE" });
      setNotice(`"${book.title}" has been deleted.`);
      load();
    } catch (err) {
      setError(err.message);
    }
    setToDelete(null);
  };

  return (
    <>
      <div className="section-header" style={{ marginTop: 24 }}>
        <h1>Manage Books</h1>
        <Link to="/librarian/books/new" className="lib-btn-primary" style={{ textDecoration: "none" }}>+ Add Book</Link>
      </div>
      {error && <div className="lib-alert-error">{error}</div>}
      {notice && <div className="lib-alert-success">{notice}</div>}
      <div className="lib-card">
        <table className="lib-table">
          <thead><tr><th>Cover</th><th>Title</th><th>Author</th><th>Category</th><th>Available</th><th></th></tr></thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.id}>
                <td className="manage-book-cover-cell">
                  {b.coverUrl ? (
                    <img className="manage-book-cover" src={b.coverUrl} alt={`${b.title} cover`} />
                  ) : (
                    <span className="manage-book-cover-placeholder">No cover</span>
                  )}
                </td>
                <td><Link to={`/books/${b.id}`}>{b.title}</Link></td>
                <td>{b.author}</td>
                <td>{b.category}</td>
                <td>{b.availableCopies} / {b.totalCopies}</td>
                <td>
                  <div className="row-actions">
                    <Link to={`/librarian/books/${b.id}/edit`} className="lib-btn-outline" style={{ textDecoration: "none" }}>Edit</Link>
                    <button className="lib-btn-danger" onClick={() => setToDelete(b)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {books.length === 0 && <p className="subtitle">No books yet.</p>}
      </div>
      <DeleteBookModal book={toDelete} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
