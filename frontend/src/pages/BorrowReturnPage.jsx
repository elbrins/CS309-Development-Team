import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

const fmt = (d) => (d ? new Date(d).toLocaleDateString() : "—");

// Librarian screen: check out pending reservations, record returns.
export default function BorrowReturnPage() {
  const [pending, setPending] = useState([]);
  const [active, setActive] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const [r, l] = await Promise.all([api("/reservations?status=pending"), api("/loans?status=active")]);
      setPending(r.reservations);
      setActive(l.loans);
    } catch (err) {
      setError(err.message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (path, okMessage) => {
    setError("");
    setNotice("");
    try {
      await api(path, { method: "POST" });
      setNotice(okMessage);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const overdue = (d) => new Date(d) < new Date();

  return (
    <>
      <h1 className="page-title">Loans & Returns</h1>
      {error && <div className="lib-alert-error">{error}</div>}
      {notice && <div className="lib-alert-success">{notice}</div>}

      <div className="lib-card" style={{ marginBottom: 24 }}>
        <h2>Pending reservations</h2>
        {pending.length === 0 ? <p className="subtitle">No pending reservations.</p> : (
          <table className="lib-table">
            <thead><tr><th>Student</th><th>Books</th><th>Requested</th><th></th></tr></thead>
            <tbody>
              {pending.map((r) => (
                <tr key={r.id}>
                  <td>{r.user?.name}</td>
                  <td>{r.books.map((b) => b.title).join(", ")}</td>
                  <td>{fmt(r.createdAt)}</td>
                  <td>
                    <button className="lib-btn-primary" onClick={() => act(`/reservations/${r.id}/checkout`, "Books checked out. Due in 14 days.")}>
                      Check out
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="lib-card">
        <h2>Active loans</h2>
        {active.length === 0 ? <p className="subtitle">No books are currently on loan.</p> : (
          <table className="lib-table">
            <thead><tr><th>Student</th><th>Book</th><th>Borrowed</th><th>Due</th><th></th></tr></thead>
            <tbody>
              {active.map((l) => (
                <tr key={l.id}>
                  <td>{l.user?.name}</td>
                  <td>{l.book?.title}</td>
                  <td>{fmt(l.borrowedAt)}</td>
                  <td>{fmt(l.dueDate)} {overdue(l.dueDate) && <span className="chip pending">Overdue</span>}</td>
                  <td>
                    <button className="lib-btn-outline" onClick={() => act(`/loans/${l.id}/return`, "Return recorded. Stock updated.")}>
                      Mark returned
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
