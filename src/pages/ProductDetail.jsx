import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { CameraIcon, HeartIcon, ShieldLockIcon, SparklesIcon } from "../components/Icons";
import OtherSellersPanel from "../components/OtherSellersPanel";
import { formatLuxuryPrice } from "../utils/formatPrice";
import RecommendationStrip from "../components/RecommendationStrip";
import { fetchProductById } from "../services/jewelleryService";
import { useWishlist } from "../wishlist/useWishlist";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [detailState, setDetailState] = useState({
    loadedId: null,
    product: null,
    reviews: [],
    source: "",
    error: "",
  });
  const [selectedImage, setSelectedImage] = useState("");
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchProductById(id)
      .then((res) => {
        if (cancelled) return;
        setDetailState({
          loadedId: id,
          product: res.product,
          reviews: res.reviews || [],
          source: res.source,
          error: "",
        });
        setSelectedImage(res.product?.imageUrl || "");
      })
      .catch((err) => {
        if (cancelled) return;
        setDetailState({
          loadedId: id,
          product: null,
          reviews: [],
          source: "",
          error: err.message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const loading = detailState.loadedId !== id;
  const { product, reviews, error } = detailState;

  if (loading) return <div className="container muted">Loading fine jewellery dossier…</div>;
  if (error && !product) {
    return (
      <div className="container">
        <p className="error">{error}</p>
        <Link to="/shop" className="lux-btn" style={{ marginTop: 12 }}>
          Return to Shop
        </Link>
      </div>
    );
  }
  if (!product) return null;

  const best = product.bestListing;
  const price = best ? best.priceAmount : product.priceAmount;
  const currency = best ? best.priceCurrency : product.priceCurrency || "USD";
  const stock = best ? best.stockQuantity : product.stockQuantity ?? 0;
  const wishlisted = isWishlisted(product.id);
  const gallery = product.gallery?.length ? product.gallery : [product.imageUrl].filter(Boolean);
  const activeImg = selectedImage || gallery[0] || "/images/ring-solitaire.jpg";

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : product.rating
      ? Number(product.rating).toFixed(1)
      : null;

  async function onAdd() {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    setAdding(true);
    setAdded(false);
    setCartError("");
    try {
      await addItem(product.id, qty, best?.id ?? null);
      setAdded(true);
    } catch (e) {
      setCartError(
        e.message ||
          "Could not sync with Spring Boot Cart API. Ensure the backend service is running for live checkout."
      );
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="container">
      <div style={{ marginBottom: 18, fontSize: 12, color: "var(--taupe)" }}>
        <Link to="/">Maison</Link> / <Link to="/shop">Shop</Link> /{" "}
        {product.category?.name && (
          <>
            <Link to={`/shop?category=${encodeURIComponent(product.category.name)}`}>
              {product.category.name}
            </Link>{" "}
            /{" "}
          </>
        )}
        <span style={{ color: "var(--obsidian)" }}>{product.name}</span>
      </div>

      <div className="lux-detail-grid">
        <div>
          <div
            style={{
              background: "var(--ivory)",
              borderRadius: 10,
              overflow: "hidden",
              border: "1px solid var(--border-subtle)",
              aspectRatio: "1 / 1",
            }}
          >
            <img
              src={activeImg}
              alt={product.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>

          {gallery.length > 1 && (
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              {gallery.map((imgSrc) => (
                <button
                  type="button"
                  key={imgSrc}
                  onClick={() => setSelectedImage(imgSrc)}
                  style={{
                    width: 76,
                    height: 76,
                    padding: 0,
                    borderRadius: 6,
                    overflow: "hidden",
                    border:
                      activeImg === imgSrc
                        ? "2px solid var(--gold)"
                        : "1px solid var(--border-lux)",
                    cursor: "pointer",
                  }}
                >
                  <img
                    src={imgSrc}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="lux-eyebrow">{product.category?.name || "Fine Jewellery"}</span>
          <h1 style={{ margin: "0 0 10px", fontSize: "clamp(28px, 3vw, 40px)", lineHeight: 1.12 }}>
            {product.name}
          </h1>

          {avgRating && (
            <div style={{ color: "var(--gold-dark)", fontSize: 13, marginBottom: 14 }}>
              {"★".repeat(Math.round(Number(avgRating)))}
              {"☆".repeat(5 - Math.round(Number(avgRating)))}
              <span className="muted" style={{ marginLeft: 8 }}>
                {avgRating} · {reviews.length || product.reviewCount || 1} verified review(s)
              </span>
            </div>
          )}

          <div style={{ fontSize: 28, fontWeight: 600, color: "var(--obsidian)", marginBottom: 14 }}>
            {formatLuxuryPrice(price, currency)}
          </div>

          <p style={{ color: "var(--taupe)", fontSize: 15, lineHeight: 1.7 }}>
            {product.description}
          </p>

          <div
            style={{
              background: "var(--ivory)",
              border: "1px solid var(--border-lux)",
              borderRadius: 10,
              padding: 18,
              marginTop: 20,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span className="small muted">
                {best ? (
                  <>
                    Atelier:{" "}
                    {best.sellerId ? (
                      <Link to={`/sellers/${best.sellerId}`} style={{ fontWeight: 600, color: "var(--obsidian)" }}>
                        {best.sellerName}
                      </Link>
                    ) : (
                      <strong>{best.sellerName}</strong>
                    )}
                    {" · "}Dispatches in {best.shippingDays}d
                  </>
                ) : (
                  "Maison Direct Vault"
                )}
              </span>
              <span className={`lux-stock-dot ${stock === 0 ? "oos" : ""}`}>
                {stock === 0 ? "Out of stock" : `In stock (${stock})`}
              </span>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <input
                type="number"
                min="1"
                max={stock || 99}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                style={{
                  width: 70,
                  padding: "11px 10px",
                  border: "1px solid var(--border-lux)",
                  borderRadius: 2,
                  background: "var(--white)",
                }}
                aria-label="Quantity"
              />
              <button
                type="button"
                className="lux-btn lux-btn-primary"
                style={{ flex: 1 }}
                onClick={onAdd}
                disabled={adding || stock === 0}
              >
                {adding ? "Adding…" : stock === 0 ? "Sold Out" : "Add to Bag"}
              </button>
              <button
                type="button"
                className="lux-btn"
                onClick={() => toggleWishlist(product)}
                aria-label="Save to wishlist"
              >
                <HeartIcon size={15} filled={wishlisted} />
                {wishlisted ? "Saved" : "Wishlist"}
              </button>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
              <Link
                to={`/virtual-try-on?productId=${encodeURIComponent(product.id)}`}
                className="lux-btn lux-btn-gold"
                style={{ flex: 1 }}
              >
                <CameraIcon size={15} /> Try On Virtually
              </Link>
              <Link
                to={`/ai-photoshoot?productId=${encodeURIComponent(product.id)}`}
                className="lux-btn"
                style={{ flex: 1 }}
              >
                <SparklesIcon size={15} /> Seller AI Photoshoot
              </Link>
            </div>

            {cartError && <p className="error" style={{ marginTop: 12 }}>{cartError}</p>}
            {added && <p className="success" style={{ marginTop: 12 }}>Added to your shopping bag ✓</p>}
          </div>

          <table className="lux-specs-table">
            <tbody>
              {product.metal && (
                <tr>
                  <th>Metal &amp; Purity</th>
                  <td>{product.metal}</td>
                </tr>
              )}
              {product.stone && product.stone !== "None" && (
                <tr>
                  <th>Gemstone</th>
                  <td>{product.stone}</td>
                </tr>
              )}
              {product.carat && (
                <tr>
                  <th>Carat / Grade</th>
                  <td>{product.carat}</td>
                </tr>
              )}
              {product.weight && (
                <tr>
                  <th>Gross Weight</th>
                  <td>{product.weight}</td>
                </tr>
              )}
              {product.dimensions && (
                <tr>
                  <th>Dimensions</th>
                  <td>{product.dimensions}</td>
                </tr>
              )}
              {product.certification && (
                <tr>
                  <th>Hallmark &amp; Report</th>
                  <td>{product.certification}</td>
                </tr>
              )}
              {product.sku && (
                <tr>
                  <th>Reference SKU</th>
                  <td>{product.sku}</td>
                </tr>
              )}
            </tbody>
          </table>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginTop: 16,
              fontSize: 12,
              color: "var(--taupe)",
            }}
          >
            <ShieldLockIcon size={16} />
            <span>Insured courier delivery · 30-day atelier inspection guarantee</span>
          </div>
        </div>
      </div>

      {detailState.source === "springboot" && <OtherSellersPanel productId={product.id} />}

      {reviews.length > 0 && (
        <section className="other-sellers">
          <h3 style={{ margin: "0 0 12px" }}>Collector Reviews ({reviews.length})</h3>
          <ul className="reviews">
            {reviews.slice(0, 10).map((r) => (
              <li key={r.id} className="review-row">
                <div>
                  <strong style={{ color: "var(--gold-dark)" }}>
                    {"★".repeat(r.rating)}
                    {"☆".repeat(5 - r.rating)}
                  </strong>
                  {r.author && <strong style={{ marginLeft: 10 }}>{r.author}</strong>}
                  <span className="muted" style={{ marginLeft: 8 }}>
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {r.body && <p style={{ margin: "6px 0 0" }}>{r.body}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {detailState.source === "springboot" && (
        <RecommendationStrip
          title="Similar Creations"
          path={`/api/recommendations/products/${product.id}/similar?k=6`}
        />
      )}
    </div>
  );
}
