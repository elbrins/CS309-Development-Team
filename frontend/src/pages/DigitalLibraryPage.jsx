import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  api,
  getDigitalResources,
  setDigitalApproval,
  uploadDigitalPdf,
} from "../api";

export default function DigitalLibraryPage() {
  const { role } = useAuth();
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
  const statusCounts = resources.reduce(
    (counts, item) => {
      if (Object.prototype.hasOwnProperty.call(counts, item.status)) {
        counts[item.status] += 1;
      }
      return counts;
    },
    { approved: 0, pending: 0, rejected: 0 }
  );

  return (
    <main className="digital-library-page">
      <section className="digital-library-hero">
        <div className="digital-library-hero-copy">
          <p className="digital-library-eyebrow">LIBRARY HUB · DIGITAL COLLECTION</p>
          <h1>Read beyond the shelves</h1>
          <p>
            Discover approved digital books and open them instantly from any
            device.
          </p>
        </div>
        <div className="digital-library-stats" aria-label="Collection summary">
          <div>
            <strong>{statusCounts.approved}</strong>
            <span>Available PDFs</span>
          </div>
          {isLibrarian && (
            <div>
              <strong>{statusCounts.pending}</strong>
              <span>Awaiting review</span>
            </div>
          )}
        </div>
      </section>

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
        <section className="digital-library-upload lib-card">
          <div className="digital-library-section-heading">
            <div>
              <p className="digital-library-eyebrow">LIBRARIAN TOOLS</p>
              <h2>Add a digital copy</h2>
              <p>Upload a PDF and review its access status below.</p>
            </div>
          </div>
          <form className="digital-upload-form" onSubmit={handleUpload}>
            <div className="digital-upload-field">
              <label htmlFor="digital-book-select">Book</label>
              <select
                id="digital-book-select"
                className="lib-input"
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

            <div className="digital-upload-field">
              <label htmlFor="digital-pdf-input">PDF file</label>
              <input
                id="digital-pdf-input"
                className="lib-input"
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

      <section className="digital-library-resources">
        <div className="digital-library-toolbar">
          <div>
            <p className="digital-library-eyebrow">THE COLLECTION</p>
            <h2>{isLibrarian ? "Digital resources" : "Explore e-books"}</h2>
            <p>
              {isLibrarian
                ? `${visibleResources.length} resource${visibleResources.length === 1 ? "" : "s"} shown`
                : `${visibleResources.length} approved resource${visibleResources.length === 1 ? "" : "s"} ready to read`}
            </p>
          </div>
          {isLibrarian && (
            <div className="digital-library-filters" role="group" aria-label="Filter resources by status">
              {[
                ["all", "All", resources.length],
                ["pending", "Pending", statusCounts.pending],
                ["approved", "Approved", statusCounts.approved],
                ["rejected", "Rejected", statusCounts.rejected],
              ].map(([status, label, count]) => (
                <button
                  key={status}
                  type="button"
                  className={`digital-library-filter${statusFilter === status ? " active" : ""}`}
                  aria-pressed={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                >
                  {label}<span>{count}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="digital-library-empty" role="status">
            Loading digital resources...
          </div>
        ) : visibleResources.length === 0 ? (
          <div className="digital-library-empty">
            <h3>No digital resources yet</h3>
            <p>
              {isLibrarian
                ? "Upload a book PDF to start building the collection."
                : "Approved PDFs will appear here when they are ready to read."}
            </p>
          </div>
        ) : (
          <div className="digital-library-grid">
            {visibleResources.map((item) => {
              const id = item.id || item._id;
              return (
                <article key={id} className="digital-resource-card">
                  <div className="digital-resource-card-top">
                    <span className={`digital-resource-status ${item.status || "pending"}`}>
                      {item.status || "pending"}
                    </span>
                    <span className="digital-resource-type">PDF E-book</span>
                  </div>
                  <h3>{item.bookTitle || `Book #${item.bookId}`}</h3>
                  <p className="digital-resource-description">
                    {item.status === "approved"
                      ? "This digital copy is ready to open."
                      : item.status === "rejected"
                        ? "This upload was not approved for readers."
                        : "This upload is waiting for librarian review."}
                  </p>
                  <div className="digital-resource-actions">
                    {item.pdfUrl && (
                      <a
                        href={item.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="digital-library-open"
                      >
                        Open PDF <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {isLibrarian && (
                      <div className="digital-resource-review-actions">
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
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}