import { Link } from "react-router-dom";
import { useCart } from "../cart/CartContext";
import { ShieldLockIcon } from "../components/Icons";

export default function Cart() {
  const { cart, loading, removeItem, clearCart } = useCart();

  if (loading) return <div className="container muted">Loading your shopping bag…</div>;

  const empty = !cart.items || cart.items.length === 0;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="lux-eyebrow">Insured Vault Bag</span>
          <h1>Your Shopping Bag</h1>
        </div>
        <Link to="/shop" className="lux-btn">
          Continue Shopping
        </Link>
      </div>

      {empty ? (
        <div className="empty">
          <p>Your shopping bag is currently empty.</p>
          <Link to="/shop" className="lux-btn lux-btn-primary">
            Explore Fine Jewellery
          </Link>
        </div>
      ) : (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th>Piece</th>
                <th>Unit Price</th>
                <th>Qty</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map((it) => (
                <tr key={it.productId}>
                  <td>
                    <Link to={`/products/${it.productId}`} style={{ fontWeight: 600 }}>
                      {it.productName}
                    </Link>
                    {it.sellerName && (
                      <div className="muted small">
                        Atelier:{" "}
                        {it.sellerId ? (
                          <Link to={`/sellers/${it.sellerId}`}>
                            <strong>{it.sellerName}</strong>
                          </Link>
                        ) : (
                          <strong>{it.sellerName}</strong>
                        )}
                      </div>
                    )}
                  </td>
                  <td>
                    {it.priceAmount} {it.priceCurrency}
                  </td>
                  <td>{it.quantity}</td>
                  <td>
                    <strong>
                      {it.lineTotal} {it.priceCurrency}
                    </strong>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="link-btn small"
                      onClick={() => removeItem(it.productId)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3">Estimated Total (Complimentary Insured Delivery)</td>
                <td colSpan="2">
                  <strong style={{ fontSize: 16 }}>
                    {cart.totalAmount} {cart.items[0]?.priceCurrency || ""}
                  </strong>
                </td>
              </tr>
            </tfoot>
          </table>

          <div className="cart-actions">
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <button type="button" className="link-btn small" onClick={clearCart}>
                Clear Bag
              </button>
              <span className="muted small" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <ShieldLockIcon size={14} /> Tamper-evident insured courier included
              </span>
            </div>
            <Link to="/checkout" className="lux-btn lux-btn-primary">
              Proceed to Checkout →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
