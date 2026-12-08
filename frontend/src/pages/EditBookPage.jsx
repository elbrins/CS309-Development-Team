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