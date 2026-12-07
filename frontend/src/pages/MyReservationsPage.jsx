import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

const fmt = (d) => (d ? new Date(d).toLocaleDateString() : "—");
const STATUS = { pending: "Pending", checked_out: "Checked out", returned: "Returned", cancelled: "Cancelled" };

export default function MyReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loans, setLoans] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [r, l] = await Promise.all([api("/reservations/mine"), api("/loans/mine")]);
      setReservations(r.reservations);
      setLoans(l.loans);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cancel = async (id) => {
    setError("");
    try {
      await api(`/reservations/${id}/cancel`, { method: "PATCH" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="subtitle">Loading...</p>;

  return (
    <>
      <h1 className="page-title">My Reservations</h1>
      {error && <div className="lib-alert-error">{error}</div>}

      <div className="lib-card" style={{ marginBottom: 24 }}>
        <h2>Reservations</h2>
        {reservations.length === 0 ? <p className="subtitle">No reservations yet.</p> : (
          <table className="lib-table">
            <thead><tr><th>Date</th><th>Books</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r.id}>
                  <td>{fmt(r.createdAt)}</td>
                  <td>{r.books.map((b) => b.title).join(", ")}</td>
                  <td><span className={`chip ${r.status}`}>{STATUS[r.status]}</span></td>
                  <td>{r.status === "pending" && <button className="lib-btn-outline" onClick={() => cancel(r.id)}>Cancel</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="lib-card">
        <h2>My loans</h2>
        {loans.length === 0 ? <p className="subtitle">No loans yet.</p> : (
          <table className="lib-table">
            <thead><tr><th>Book</th><th>Borrowed</th><th>Due</th><th>Returned</th></tr></thead>
            <tbody>
              {loans.map((l) => (
                <tr key={l.id}>
                  <td>{l.book?.title}</td>
                  <td>{fmt(l.borrowedAt)}</td>
                  <td>{fmt(l.dueDate)}</td>
                  <td>{l.returnedAt ? fmt(l.returnedAt) : <span className="chip checked_out">With you</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
