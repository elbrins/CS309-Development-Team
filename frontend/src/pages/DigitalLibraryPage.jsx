import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  api,
  getDigitalResources,
  setDigitalApproval,
  uploadDigitalPdf,
} from "../api";

export default function DigitalLibraryPage() {
  const { role, user } = useAuth();
  const isLibrarian = role === "librarian";

  const [resources, setResources] = useState([]);
  const [books, setBooks] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedBookId, setSelectedBookId] = useState("");
  const [pdfFile, setPdfFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadResources = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const list = await getDigitalResources();
      setResources(list);
    } catch (err) {
      setLoadError(err.message || "Failed to load digital library resources.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBooksForLibrarian = useCallback(async () => {
    try {
      const data = await api("/books?page=1&limit=100");
      const list = data.books || [];
      setBooks(list);
      if (list.length > 0) {
        setSelectedBookId((prev) => prev || list[0].id || list[0]._id || "");
      }
    } catch (err) {
      setError(err.message || "Failed to load books for the upload form.");
    }
  }, []);

  useEffect(() => {
    loadResources();
    if (isLibrarian) {
      loadBooksForLibrarian();
    }
  }, [isLibrarian, loadResources, loadBooksForLibrarian]);

  function handleFileChange(e) {
    setError("");
    setNotice("");
    const file = e.target.files?.[0] || null;
    if (!file) {
      setPdfFile(null);
      return;
    }
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      e.target.value = "";
      setPdfFile(null);
      setError("Only PDF files are allowed.");
      return;
    }
    setPdfFile(file);
  }

  async function handleUpload(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!selectedBookId) {
      setError("Please select a book first.");
      return;
    }
    if (!pdfFile) {
      setError("Please select a PDF file before uploading.");
      return;
    }

    setUploading(true);
    try {
      await uploadDigitalPdf({ bookId: selectedBookId, file: pdfFile });
      setNotice("PDF uploaded successfully.");
      setPdfFile(null);
      e.target.reset();
      await loadResources();
    } catch (err) {
      setError(err.message || "Failed to upload PDF.");
    } finally {
      setUploading(false);
    }
  }

  async function handleApproval(resourceId, approved) {
    setError("");
    setNotice("");
    setBusyId(resourceId);
    try {
      await setDigitalApproval(resourceId, approved);
      setNotice(approved ? "Resource approved." : "Resource rejected.");
      await loadResources();
    } catch (err) {
      setError(err.message || "Failed to update approval status.");
    } finally {
      setBusyId(null);
    }
  }

  const visibleResources = isLibrarian
    ? resources.filter((item) =>
        statusFilter === "all" ? true : item.status === statusFilter
      )
    : resources.filter((item) => item.status === "approved");

  return (
    <main className="lib-page">
      <h2>Digital E-Library</h2>

      {!user && (
        <p>Browse approved digital resources or sign in based on your role.</p>
      )}
      {loadError && (
        <p className="lib-error" role="alert">
          {loadError}{" "}
          <button type="button" onClick={loadResources} disabled={loading}>
            Retry
          </button>
        </p>
      )}
      {error && <p className="lib-error" role="alert">{error}</p>}
      {notice && <p className="lib-success">{notice}</p>}

      {isLibrarian && (
        <section className="lib-card">
          <h3>Upload Book PDF</h3>
          <form onSubmit={handleUpload}>
            <div>
              <label htmlFor="digital-book-select">Book:</label>
              <select
                id="digital-book-select"
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
              >
                <option value="">-- Select a book --</option>
                {books.map((b) => {
                  const id = b.id || b._id;
                  return (
                    <option key={id} value={id}>
                      {b.title}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="digital-pdf-input">PDF File:</label>
              <input
                id="digital-pdf-input"
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
              />
            </div>

            <button
              type="submit"
              className="lib-btn-primary"
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Upload PDF"}
            </button>
          </form>
        </section>
      )}

      {isLibrarian && (
        <div className="lib-filter-bar">
          <button
            type="button"
            className={statusFilter === "all" ? "lib-btn-primary" : "lib-btn-outline"}
            onClick={() => setStatusFilter("all")}
          >
            All
          </button>
          <button
            type="button"
            className={statusFilter === "pending" ? "lib-btn-primary" : "lib-btn-outline"}
            onClick={() => setStatusFilter("pending")}
          >
            Pending
          </button>
          <button
            type="button"
            className={statusFilter === "approved" ? "lib-btn-primary" : "lib-btn-outline"}
            onClick={() => setStatusFilter("approved")}
          >
            Approved
          </button>
        </div>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : visibleResources.length === 0 ? (
        <p>No digital resources available.</p>
      ) : (
        <div className="lib-list">
          {visibleResources.map((item) => {
            const id = item.id || item._id;
            return (
              <article key={id} className="lib-card">
                <h4>{item.bookTitle || `Book #${item.bookId}`}</h4>
                <p>Status: {item.status}</p>

                {item.pdfUrl && (
                  <a
                    href={item.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lib-btn-outline"
                  >
                    Open PDF
                  </a>
                )}

                {isLibrarian && (
                  <div className="lib-actions">
                    <button
                      type="button"
                      className="lib-btn-primary"
                      disabled={busyId === id || item.status === "approved"}
                      onClick={() => handleApproval(id, true)}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="lib-btn-outline"
                      disabled={busyId === id}
                      onClick={() => handleApproval(id, false)}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}