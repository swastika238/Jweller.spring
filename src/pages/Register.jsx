import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { BrandEmblem } from "../components/Icons";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container narrow">
      <div className="lux-panel" style={{ maxWidth: 480, margin: "24px auto", padding: 34 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <BrandEmblem size={32} />
          <span className="lux-eyebrow" style={{ display: "block", marginTop: 10 }}>
            Client Enrollment
          </span>
          <h1 style={{ margin: "4px 0 6px", fontSize: 34 }}>Create Account</h1>
          <p className="muted small" style={{ margin: 0 }}>
            Join Aurelia for insured vault checkout, wishlists, and AI fitting rooms.
          </p>
        </div>

        <form onSubmit={onSubmit} className="form" style={{ border: 0, padding: 0 }}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password (minimum 6 characters)
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="lux-btn lux-btn-primary" disabled={submitting}>
            {submitting ? "Creating…" : "Create Account"}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center" }} className="small muted">
          Already registered? <Link to="/login" style={{ fontWeight: 600 }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
