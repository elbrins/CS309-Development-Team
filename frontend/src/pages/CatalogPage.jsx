import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import BookCard from "../components/BookCard";

export default function CatalogPage() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ books: [], total: 0, totalPages: 1 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // The category list is built once from the catalog itself.
  useEffect(() => {
    api("/books?limit=100")
      .then((d) => setCategories([...new Set(d.books.map((b) => b.category))].sort()))
      .catch(() => {});
  }, []);

  // Re-query the server (with a short delay while typing) whenever a filter changes.
  useEffect(() => {
    const timer = setTimeout(() => {
      const q = new URLSearchParams({ page, limit: 12 });
      if (search.trim()) q.set("search", search.trim());
      if (category !== "all") q.set("category", category);
      if (availability !== "all") q.set("available", availability);
      setLoading(true);
      api(`/books?${q}`)
        .then((d) => {
          setResult(d);
          setError("");
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category, availability, page]);

  const onFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <>
      <h1 className="page-title">Book Catalog</h1>
      <p className="subtitle" style={{ textAlign: "left" }}>Search by title or author, then narrow by category or availability.</p>

      <div className="toolbar-row">
        <input className="lib-input" placeholder="Search title or author..." value={search} onChange={onFilter(setSearch)} />
        <select className="lib-input" value={category} onChange={onFilter(setCategory)}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="lib-input" value={availability} onChange={onFilter(setAvailability)}>
          <option value="all">All books</option>
          <option value="true">Available only</option>
          <option value="false">Unavailable only</option>
        </select>
      </div>

      {error && <div className="lib-alert-error">{error}</div>}
      <p className="subtitle" style={{ textAlign: "left" }}>{loading ? "Loading..." : `${result.total} book(s) found`}</p>

      {!loading && result.books.length === 0 && !error ? (
        <div className="lib-card empty-state"><p>No books match your search.</p></div>
      ) : (
        <div className="books-grid">
          {result.books.map((b) => <BookCard key={b.id} book={b} />)}
        </div>
      )}

      {result.totalPages > 1 && (
        <div className="pager">
          <button className="lib-btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {result.totalPages}</span>
          <button className="lib-btn-outline" disabled={page >= result.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
