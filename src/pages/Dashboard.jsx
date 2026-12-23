import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { CameraIcon, SparklesIcon } from "../components/Icons";
import { formatLuxuryPrice } from "../utils/formatPrice";
import { useWishlist } from "../wishlist/useWishlist";

function readPhotoshootHistory() {
  try {
    const raw = localStorage.getItem("aurelia_photoshoot_history_v1");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [photoshootHistory] = useState(readPhotoshootHistory);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/orders")
      .then((res) => {
        if (!cancelled) setOrders(res?.data || []);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setOrdersLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="lux-eyebrow">Private Client Portal</span>
          <h1>Welcome, {user?.email || "Collector"}</h1>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Role: <strong>{user?.role || "BUYER"}</strong> · Manage orders, saved pieces, and AI
            Atelier renders.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link to="/virtual-try-on" className="lux-btn lux-btn-gold">
            <CameraIcon size={15} /> Virtual Try-On
          </Link>
          <Link to="/ai-photoshoot" className="lux-btn">
            <SparklesIcon size={15} /> AI Photoshoot
          </Link>
          <button type="button" className="lux-btn" onClick={logout}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="seller-summary">
        <div className="seller-summary-card">
          <span className="muted">Orders Placed</span>
          <strong style={{ fontSize: 26 }}>{ordersLoading ? "…" : orders.length}</strong>
          <Link to="/orders" className="small">View Order History →</Link>
        </div>
        <div className="seller-summary-card">
          <span className="muted">Saved Wishlist</span>
          <strong style={{ fontSize: 26 }}>{wishlistItems.length}</strong>
          <Link to="/wishlist" className="small">Open Wishlist →</Link>
        </div>
        <div className="seller-summary-card">
          <span className="muted">Shopping Bag</span>
          <strong style={{ fontSize: 26 }}>{cart.itemCount || 0}</strong>
          <Link to="/cart" className="small">Go to Bag →</Link>
        </div>
        <div className="seller-summary-card">
          <span className="muted">AI Studio Renders</span>
          <strong style={{ fontSize: 26 }}>{photoshootHistory.length}</strong>
          <Link to="/ai-photoshoot" className="small">Open Studio →</Link>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 22, marginTop: 24 }}>
        <section className="lux-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Recent Orders</h3>
            <Link to="/orders" className="small">View all</Link>
          </div>
          {ordersLoading ? (
            <p className="muted">Checking Spring Boot order ledger…</p>
          ) : orders.length === 0 ? (
            <p className="muted">No orders yet. Explore the jewellery vault to place an order.</p>
          ) : (
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id}>
                    <td><Link to={`/orders/${o.id}`}>#{o.id}</Link></td>
                    <td><span className={`status status-${o.status}`}>{o.status}</span></td>
                    <td>{o.totalAmount} {o.currency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="lux-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Saved Wishlist Pieces</h3>
            <Link to="/wishlist" className="small">Manage</Link>
          </div>
          {wishlistItems.length === 0 ? (
            <p className="muted">No pieces saved yet. Tap the heart icon on any creation.</p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {wishlistItems.slice(0, 4).map((it) => (
                <Link
                  key={it.id}
                  to={`/products/${it.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: 8,
                    border: "1px solid var(--border-subtle)",
                    borderRadius: 6,
                  }}
                >
                  <img
                    src={it.imageUrl}
                    alt={it.name}
                    style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 4 }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{it.name}</div>
                    <div className="muted small">
                      {formatLuxuryPrice(it.priceAmount, it.priceCurrency)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
