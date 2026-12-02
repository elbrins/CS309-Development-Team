import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";

const EMPTY = { title: "", author: "", isbn: "", category: "", description: "", totalCopies: 1 };

// One form for both "Add book" and "Edit book".
export default function BookForm({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(mode === "edit");

  useEffect(() => {
    if (mode !== "edit") return;
    api(`/books/${id}`)
      .then(({ book }) => {
        setForm({
          title: book.title, author: book.author, isbn: book.isbn || "", category: book.category,
          description: book.description || "", totalCopies: book.totalCopies,
        });
        setPreview(book.coverUrl || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [mode, id]);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const pickFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    if (file.size > 5 * 1024 * 1024) return setError("The image must be 5 MB or smaller.");
    setError("");
    setCoverFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const copies = Number(form.totalCopies);
    if (!form.title.trim() || !form.author.trim() || !form.category.trim()) return setError("Title, author and category are required.");
    if (!Number.isInteger(copies) || copies < 0) return setError("Copies must be a whole number, 0 or more.");

    const body = { ...form, totalCopies: copies };
    if (!body.isbn.trim()) delete body.isbn;

    setSaving(true);
    try {
      const { book } = mode === "edit"
        ? await api(`/books/${id}`, { method: "PUT", body })
        : await api("/books", { method: "POST", body });

      if (coverFile) {
        const fd = new FormData();
        fd.append("bookId", book.id);
        fd.append("cover", coverFile);
        await api("/uploads/cover", { method: "POST", formData: fd });
      }
      navigate("/librarian");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="subtitle">Loading...</p>;

  return (
    <div className="lib-card" style={{ maxWidth: 560, margin: "24px auto" }}>
      <h1 style={{ marginBottom: 16 }}>{mode === "edit" ? "Edit Book" : "Add Book"}</h1>
      {error && <div className="lib-alert-error">{error}</div>}
      <form onSubmit={submit}>
        <div className="form-group"><label>Title</label><input value={form.title} onChange={set("title")} /></div>
        <div className="form-group"><label>Author</label><input value={form.author} onChange={set("author")} /></div>
        <div className="form-group"><label>Category</label><input value={form.category} onChange={set("category")} placeholder="e.g. Programming" /></div>
        <div className="form-group"><label>ISBN (optional)</label><input value={form.isbn} onChange={set("isbn")} /></div>
        <div className="form-group"><label>Description</label><textarea value={form.description} onChange={set("description")} /></div>
        <div className="form-group"><label>Total copies</label><input type="number" min="0" value={form.totalCopies} onChange={set("totalCopies")} /></div>
        <div className="form-group">
          <label>Cover image</label>
          {preview && <img src={preview} alt="Cover preview" className="book-cover" style={{ maxWidth: 200, height: 260 }} />}
          <input type="file" accept="image/*" onChange={pickFile} />
        </div>
        <div className="row-actions">
          <button type="submit" className="lib-btn-primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
          <button type="button" className="lib-btn-outline" onClick={() => navigate("/librarian")}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
