import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { useWishlist } from "../wishlist/useWishlist";
import { formatLuxuryPrice } from "../utils/formatPrice";
import { CameraIcon, HeartIcon } from "./Icons";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [adding, setAdding] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);

  const best = product.bestListing;
  const price = best ? best.priceAmount : product.priceAmount;
  const currency = best ? best.priceCurrency : product.priceCurrency || "USD";
  const stock = best ? best.stockQuantity : product.stockQuantity ?? 0;
  const wishlisted = isWishlisted(product.id);

  async function handleQuickAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/products/${product.id}` } } });
      return;
    }
    setAdding(true);
    try {
      await addItem(product.id, 1, best?.id ?? null);
      setAddedFlash(true);
      setTimeout(() => setAddedFlash(false), 1800);
    } catch {
      navigate(`/products/${product.id}`);
    } finally {
      setAdding(false);
    }
  }

  function handleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  }

  function handleTryOn(e) {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/virtual-try-on?productId=${encodeURIComponent(product.id)}`);
  }

  return (
    <article className="lux-card">
      <div className="lux-card-media">
        <Link to={`/products/${product.id}`} className="lux-card-img-wrap">
          <img
            src={product.imageUrl || "/images/ring-solitaire.jpg"}
            alt={product.name}
            className="lux-card-img"
            loading="lazy"
          />
        </Link>

        <div className="lux-card-badges">
          {product.isBestSeller && <span className="lux-badge lux-badge-gold">Best Seller</span>}
          {product.isNewArrival && <span className="lux-badge lux-badge-dark">New Arrival</span>}
        </div>

        <button
          type="button"
          className={`lux-wish-btn ${wishlisted ? "is-active" : ""}`}
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          title={wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
        >
          <HeartIcon size={16} filled={wishlisted} />
        </button>

        <div className="lux-card-hover-bar">
          <button
            type="button"
            className="lux-hover-action"
            onClick={handleTryOn}
            title="Virtual Try-On"
          >
            <CameraIcon size={14} />
            <span>Try On</span>
          </button>
          <button
            type="button"
            className="lux-hover-action lux-hover-action-primary"
            onClick={handleQuickAdd}
            disabled={adding || stock === 0}
          >
            {stock === 0 ? "Sold Out" : addedFlash ? "Added ✓" : adding ? "Adding…" : "Add to Bag"}
          </button>
        </div>
      </div>

      <div className="lux-card-body">
        <div className="lux-card-meta">
          <span>{product.category?.name || "Fine Jewellery"}</span>
          {product.metal && <span>· {product.metal}</span>}
        </div>
        <Link to={`/products/${product.id}`} className="lux-card-title">
          {product.name}
        </Link>
        <div className="lux-card-foot">
          <span className="lux-card-price">{formatLuxuryPrice(price, currency)}</span>
          {product.rating ? (
            <span className="lux-card-rating">
              ★ {Number(product.rating).toFixed(1)}
              {product.reviewCount ? <small> ({product.reviewCount})</small> : null}
            </span>
          ) : (
            <span className={`lux-stock-dot ${stock === 0 ? "oos" : ""}`}>
              {stock === 0 ? "Sold out" : "Available"}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
