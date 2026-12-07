import { useState } from "react";
import { LoadingBox, ErrorBox } from "./components/UIStatus";

function Register({ onSwitch }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      alert("Registration form submitted!");
    } catch (err) {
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
    return <ErrorBox title="Registration failed" description={error} />;
  }

  return (
      <div className="auth-card">
        <h1>Create Account</h1>
        <p className="subtitle">Create your account to get started</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
                type="text"
                placeholder="Enter your full name"
                required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
                type="email"
                placeholder="Enter your email"
                required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
                type="password"
                placeholder="Create a password"
                required
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
                type="password"
                placeholder="Confirm your password"
                required
            />
          </div>

          <button type="submit" className="auth-button">
            Create Account
          </button>
        </form>

        <p className="switch-text">
          Already have an account?
          <span onClick={onSwitch}> Login</span>
        </p>
      </div>
  );
}

export default Register;