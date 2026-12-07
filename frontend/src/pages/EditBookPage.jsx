import { useEffect, useState } from "react";
import { LoadingBox, EmptyBox, ErrorBox } from "../components/UIStatus";

const BOOKS_STORAGE_KEY = "library_books";

export default function EditBookPage() {
  const [books, setBooks] = useState(() => {
    const saved = localStorage.getItem(BOOKS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedId, setSelectedId] = useState(() => {
    const saved = localStorage.getItem(BOOKS_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return parsed.length > 0 ? String(parsed[0].id) : "";
  });

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [copies, setCopies] = useState(1);
  const [cover, setCover] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    const book = books.find((b) => String(b.id) === String(selectedId));
    if (book) {
      setTitle(book.title || "");
      setAuthor(book.author || "");
      setCategory(book.category || "");
      setCopies(book.copies || 1);
      setCover(book.cover || "");
    } else {
      setTitle("");
      setAuthor("");
      setCategory("");
      setCopies(1);
      setCover("");
    }
  }, [selectedId, books]);

  function handleUpdateBook(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!selectedId) {
      setLoading(false);
      setMessage("Please select a book to edit.");
      return;
    }

    if (!title.trim() || !author.trim() || !category.trim()) {
      setLoading(false);
      setMessage("Please fill in title, author, and category.");
      return;
    }

    const parsedCopies = Number(copies);
    if (Number.isNaN(parsedCopies) || parsedCopies < 1) {
      setLoading(false);
      setMessage("Number of copies must be at least 1.");
      return;
    }

    setBooks((prevBooks) =>
        prevBooks.map((book) =>
            String(book.id) === String(selectedId)
                ? {
                  ...book,
                  title: title.trim(),
                  author: author.trim(),
                  category: category.trim(),
                  copies: parsedCopies,
                  cover: cover.trim(),
                }
                : book
        )
    );

    setMessage("Book updated successfully.");
    setLoading(false);
  }

  function handleDeleteBook() {
    if (!selectedId) return;
    setError("");
    setLoading(true);

    const remaining = books.filter(
        (book) => String(book.id) !== String(selectedId)
    );
    setBooks(remaining);
    setSelectedId(remaining.length > 0 ? String(remaining[0].id) : "");
    setMessage("Book removed from catalog.");
    setLoading(false);
  }

  if (loading) {
    return (
        <LoadingBox
            title="Updating book..."
            description="Please wait while saving changes."
        />
    );
  }

  if (error) {
    return <ErrorBox title="Something went wrong" description={error} />;
  }

  return (
      <div>
        <h2>Edit Book</h2>

        {books.length === 0 ? (
            <EmptyBox
                title="No books found in catalog"
                description="Add a book first on the Add Book page."
            />
        ) : (
            <>
              <div>
                <label>Select Book: </label>
                <select
                    value={selectedId}
                    onChange={(e) => {
                      setSelectedId(e.target.value);
                      setMessage("");
                    }}
                >
                  {books.map((book) => (
                      <option key={book.id} value={String(book.id)}>
                        {book.title} - {book.author}
                      </option>
                  ))}
                </select>
              </div>

              <form onSubmit={handleUpdateBook}>
                <div>
                  <label>Title: </label>
                  <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label>Author: </label>
                  <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                  />
                </div>

                <div>
                  <label>Category: </label>
                  <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                  />
                </div>

                <div>
                  <label>Copies: </label>
                  <input
                      type="number"
                      min="1"
                      value={copies}
                      onChange={(e) => setCopies(e.target.value)}
                  />
                </div>

                <div>
                  <label>Cover URL: </label>
                  <input
                      type="text"
                      value={cover}
                      onChange={(e) => setCover(e.target.value)}
                  />
                </div>

                <button type="submit">Save Changes</button>
                <button type="button" onClick={handleDeleteBook}>
                  Delete Book
                </button>
              </form>
            </>
        )}

        {message && <p>{message}</p>}
      </div>
  );
}