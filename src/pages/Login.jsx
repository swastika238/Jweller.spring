import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { BrandEmblem } from "../components/Icons";

export default function Login() {
  const [email, setEmail] = useState("alice@example.com");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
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
            Maison Account
          </span>
          <h1 style={{ margin: "4px 0 6px", fontSize: 34 }}>Sign In</h1>
          <p className="muted small" style={{ margin: 0 }}>
            Access your private vault, orders, wishlist, and seller studio.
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
            Password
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
            {submitting ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center" }} className="small muted">
          New to Aurelia? <Link to="/register" style={{ fontWeight: 600 }}>Create an account</Link>
          {" · "}
          <Link to="/demo" style={{ fontWeight: 600 }}>Quick Demo Accounts</Link>
        </div>
      </div>
    </div>
  );
}
