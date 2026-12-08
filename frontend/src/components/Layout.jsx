import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBasket } from "../context/BasketContext";

export default function Layout() {
  const { user, role, logout } = useAuth();
  const { items } = useBasket();
  const navigate = useNavigate();

  const link = ({ isActive }) => `lib-link-btn${isActive ? " active" : ""}`;

  return (
    <div className="lib-container">
      <header className="lib-navbar">
        <div className="lib-brand" onClick={() => navigate("/")}>
          Library Hub
        </div>
        <nav className="lib-nav-links">
          <NavLink to="/" end className={link}>Home</NavLink>
          <NavLink to="/catalog" className={link}>Catalog</NavLink>
          <NavLink to="/digital-library" className={link}>E-Library</NavLink>
          {role === "student" && (
            <>
              <NavLink to="/basket" className={link}>Basket ({items.length})</NavLink>
              <NavLink to="/my-reservations" className={link}>My Reservations</NavLink>
            </>
          )}
          {role === "librarian" && (
            <>
              <NavLink to="/librarian" end className={link}>Manage Books</NavLink>
              <NavLink to="/librarian/loans" className={link}>Loans & Returns</NavLink>
            </>
          )}
          {user && <NavLink to="/profile" className={link}>Profile</NavLink>}
          {user ? (
            <button
              type="button"
              className="lib-btn-outline"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Logout
            </button>
          ) : (
            <>
              <button type="button" className="lib-btn-outline" onClick={() => navigate("/register")}>Register</button>
              <button type="button" className="lib-btn-primary" onClick={() => navigate("/login")}>Login</button>
            </>
          )}
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
