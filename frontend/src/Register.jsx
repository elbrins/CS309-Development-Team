import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { LoadingBox, ErrorBox } from "./components/UIStatus";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", role: "student" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required.";
    if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email address.";
    if (form.password.length < 8) e.password = "Password must be at least 8 characters.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    setError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setServerError(err.message);
      setError(err?.message || "Failed to submit registration form.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <LoadingBox
        title="Creating account..."
        description="Please wait while submitting your registration."
      />
    );
  }

  if (error) {
    return <ErrorBox title="Registration failed" description={error} onRetry={() => setError("")} />;
  }

  return (
    <div className="app">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p className="subtitle">Create your account to get started</p>

        {serverError && <div className="lib-alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" placeholder="Enter your full name" value={form.name} onChange={set("name")} />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="Enter your email" value={form.email} onChange={set("email")} />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="At least 8 characters" value={form.password} onChange={set("password")} />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" placeholder="Confirm your password" value={form.confirm} onChange={set("confirm")} />
            {errors.confirm && <span className="field-error">{errors.confirm}</span>}
          </div>

          <div className="form-group">
            <label>I am a</label>
            <select value={form.role} onChange={set("role")}>
              <option value="student">Student</option>
              <option value="librarian">Librarian</option>
            </select>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="switch-text">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;