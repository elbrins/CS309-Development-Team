import { useEffect, useState } from "react";
import { api } from "../api";

function toList(res, keys = []) {
  if (Array.isArray(res)) return res;
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k];
  }
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

function isOverdueLoan(loan) {
  const status = String(loan?.status || "").toLowerCase();
  if (status === "overdue") return true;
  if (status === "returned") return false;
  const due = loan?.dueDate || loan?.due_date;
  if (!due) return false;
  const dueTime = new Date(due).getTime();
  return !Number.isNaN(dueTime) && dueTime < Date.now();
}

export default function LibrarianDashboard() {
  const [stats, setStats] = useState({
    pendingReservations: 0,
    activeLoans: 0,
    overdueLoans: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [pendingRes, activeRes, allLoansRes] = await Promise.all([
          api("/reservations?status=pending").catch(() => api("/reservations")),
          api("/loans?status=active").catch(() => api("/loans")),
          api("/loans").catch(() => ({ loans: [] })),
        ]);

        const pendingList = toList(pendingRes, ["reservations"]);
        const activeList = toList(activeRes, ["loans"]);
        const allLoansList = toList(allLoansRes, ["loans"]);

        const pendingCount = pendingList.filter(
          (r) => !r?.status || String(r.status).toLowerCase() === "pending"
        ).length;

        const activeCount = activeList.filter(
          (l) => !l?.status || String(l.status).toLowerCase() === "active"
        ).length;

        const overdueSource = allLoansList.length > 0 ? allLoansList : activeList;
        const overdueCount = overdueSource.filter(isOverdueLoan).length;

        if (active) {
          setStats({
            pendingReservations: pendingCount,
            activeLoans: activeCount,
            overdueLoans: overdueCount,
          });
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Failed to load librarian statistics.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="lib-card featured-section">
      <div className="section-header">
        <h2>Librarian Dashboard</h2>
      </div>

      {loading ? (
        <p className="subtitle">Loading dashboard statistics...</p>
      ) : error ? (
        <div className="lib-alert-error">{error}</div>
      ) : (
        <div className="books-grid">
          <div className="lib-card book-card">
            <span className="book-category">Reservations</span>
            <h3 className="book-title">{stats.pendingReservations}</h3>
            <p className="book-author">Pending Reservations</p>
          </div>

          <div className="lib-card book-card">
            <span className="book-category">Loans</span>
            <h3 className="book-title">{stats.activeLoans}</h3>
            <p className="book-author">Active Loans</p>
          </div>

          <div className="lib-card book-card">
            <span className="book-category">Loans</span>
            <h3 className="book-title">{stats.overdueLoans}</h3>
            <p className="book-author">Overdue Loans</p>
          </div>
        </div>
      )}
    </section>
  );
}