import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useBasket } from "../context/BasketContext";

export default function BasketPage() {
  const basket = useBasket();
  const [error, setError] = useState("");
  const [unavailable, setUnavailable] = useState([]);
  const [submitted, setSubmitted] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    setUnavailable([]);
    setLoading(true);
    try {
      const { reservation } = await api("/reservations", {
        method: "POST",
        body: { bookIds: basket.items.map((b) => b.id) },
      });
      setSubmitted(reservation);
      basket.clear();
    } catch (err) {
      setError(err.message);
      // All-or-nothing: the server tells us which books to remove.
      if (err.status === 409) setUnavailable((err.data.unavailableBookIds || []).map(String));
    } finally {
      setLoading(false);
    }
  };

  const removeUnavailable = () => {
    unavailable.forEach((id) => basket.remove(id));
    setUnavailable([]);
    setError("");
  };

  if (submitted) {
    return (
      <div className="lib-card" style={{ marginTop: 24 }}>
        <h2>Reservation submitted</h2>
        <p className="subtitle" style={{ textAlign: "left" }}>
          One copy of each book is now held for you. The librarian will check them out when you collect them. No payment needed.
        </p>
        <ul style={{ margin: "12px 0 16px 20px" }}>
          {submitted.books.map((b) => <li key={b.id || b._id}>{b.title}</li>)}
        </ul>
        <Link to="/my-reservations" className="lib-btn-primary" style={{ textDecoration: "none" }}>View my reservations</Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="page-title">Reservation Basket</h1>
      <p className="subtitle" style={{ textAlign: "left" }}>Review your books, then submit one reservation request.</p>

      {error && <div className="lib-alert-error">{error}</div>}
      {unavailable.length > 0 && (
        <p style={{ marginBottom: 12 }}>
          <button className="lib-btn-danger" onClick={removeUnavailable}>Remove unavailable books and try again</button>
        </p>
      )}

      {basket.items.length === 0 ? (
        <div className="lib-card empty-state">
          <p>Your basket is empty. <Link to="/catalog">Browse the catalog</Link> to add books.</p>
        </div>
      ) : (
        <div className="lib-card">
          <table className="lib-table">
            <thead><tr><th>Title</th><th>Author</th><th></th></tr></thead>
            <tbody>
              {basket.items.map((b) => (
                <tr key={b.id} className={unavailable.includes(b.id) ? "unavailable-row" : ""}>
                  <td>{b.title}{unavailable.includes(b.id) && " (not available)"}</td>
                  <td>{b.author}</td>
                  <td><button className="lib-btn-outline" onClick={() => basket.remove(b.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="row-actions" style={{ marginTop: 16 }}>
            <button className="lib-btn-primary" onClick={submit} disabled={loading}>
              {loading ? "Submitting..." : `Submit reservation (${basket.items.length})`}
            </button>
            <button className="lib-btn-outline" onClick={basket.clear}>Clear basket</button>
          </div>
        </div>
      )}
    </>
  );
}
