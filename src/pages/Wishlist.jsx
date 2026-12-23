import { Link } from "react-router-dom";
import { HeartIcon } from "../components/Icons";
import ProductCard from "../components/ProductCard";
import { useWishlist } from "../wishlist/useWishlist";

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist();

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="lux-eyebrow">Saved Curation</span>
          <h1>Your Wishlist ({items.length})</h1>
        </div>
        <Link to="/shop" className="lux-btn">
          Continue Exploring
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <div style={{ marginBottom: 10, color: "var(--gold-dark)" }}>
            <HeartIcon size={28} />
          </div>
          <p>Your private wishlist is currently empty.</p>
          <Link to="/shop" className="lux-btn lux-btn-primary">
            Explore Fine Jewellery
          </Link>
        </div>
      ) : (
        <div className="lux-grid">
          {items.map((product) => (
            <div key={product.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <ProductCard product={product} />
              <button
                type="button"
                className="link-btn small"
                onClick={() => removeFromWishlist(product.id)}
              >
                Remove from Wishlist
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
