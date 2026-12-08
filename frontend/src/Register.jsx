import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { LoadingBox } from "./components/UIStatus";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Register() {
const { register } = useAuth();
const navigate = useNavigate();

const [form, setForm] = useState({
name: "",
email: "",
password: "",
confirm: "",
role: "student",
});
const [errors, setErrors] = useState({});
const [submitError, setSubmitError] = useState("");
const [loading, setLoading] = useState(false);

const set = (field) => (e) => {
const value = e.target.value;
setForm((f) => ({ ...f, [field]: value }));
if (errors[field]) {
  setErrors((prev) => ({ ...prev, [field]: "" }));
}
if (submitError) {
  setSubmitError("");
}
};

const validate = () => {
const e = {};
const trimmedName = form.name.trim();
const trimmedEmail = form.email.trim();

if (!trimmedName) {
  e.name = "Full name is required.";
} else if (trimmedName.length < 2) {
  e.name = "Full name must be at least 2 characters.";
}

if (!trimmedEmail) {
  e.email = "Email address is required.";
} else if (!EMAIL_RE.test(trimmedEmail)) {
  e.email = "Enter a valid email address.";
}

if (!form.password) {
  e.password = "Password is required.";
} else if (form.password.length < 8) {
  e.password = "Password must be at least 8 characters.";
}

if (!form.confirm) {
  e.confirm = "Please confirm your password.";
} else if (form.confirm !== form.password) {
  e.confirm = "Passwords do not match.";
}

return e;
};

const handleSubmit = async (ev) => {
ev.preventDefault();
setSubmitError("");

const validationErrors = validate();
setErrors(validationErrors);
if (Object.keys(validationErrors).length > 0) return;

setLoading(true);
try {
  await register({
    name: form.name.trim(),
    email: form.email.trim(),
    password: form.password,
    role: form.role,
  });
  navigate("/login", { state: { registered: true } });
} catch (err) {
  setSubmitError(err?.message || "Failed to submit registration form. Please try again.");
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

return (
<div className="app">
  <div className="auth-card">
    <h1>Create Account</h1>
    <p className="subtitle">Create your account to get started</p>

    {submitError && (
      <div role="alert" className="lib-alert-error">
        {submitError}
      </div>
    )}

    <form onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="reg-name">Full Name</label>
        <input
          id="reg-name"
          type="text"
          placeholder="Enter your full name"
          value={form.name}
          onChange={set("name")}
        />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-email">Email Address</label>
        <input
          id="reg-email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={set("email")}
        />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-password">Password</label>
        <input
          id="reg-password"
          type="password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={set("password")}
        />
        {errors.password && <span className="field-error">{errors.password}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-confirm">Confirm Password</label>
        <input
          id="reg-confirm"
          type="password"
          placeholder="Confirm your password"
          value={form.confirm}
          onChange={set("confirm")}
        />
        {errors.confirm && <span className="field-error">{errors.confirm}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-role">I am a</label>
        <select id="reg-role" value={form.role} onChange={set("role")}>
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
