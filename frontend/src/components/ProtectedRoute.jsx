import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wraps a page: not logged in -> go to Login; wrong role -> "Access Denied".
function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, role, ready } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!ready) return <p className="subtitle">Loading...</p>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <div className="lib-card guard-box">
        <h2>Access Denied</h2>
        <p className="subtitle">
          Your current role (<strong>{role}</strong>) does not have permission to view this page.
        </p>
        <button type="button" className="lib-btn-primary" onClick={() => navigate("/")}>
          Go to Home Page
        </button>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
