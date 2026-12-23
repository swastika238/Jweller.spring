import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import {
  BagIcon,
  CameraIcon,
  CheckIcon,
  DownloadIcon,
  HeartIcon,
  ShieldLockIcon,
  UploadIcon,
} from "../components/Icons";
import { formatLuxuryPrice } from "../utils/formatPrice";
import { JEWELLERY_PRODUCTS } from "../data/jewelleryCatalog";
import {
  AI_MODELS,
  checkAiServiceHealth,
  generateVirtualTryOn,
} from "../services/aiService";
import { useWishlist } from "../wishlist/useWishlist";

function defaultPlacementForProduct(product) {
  switch (product?.tryOnType) {
    case "ring":
      return { x: 0.49, y: 0.44, scale: 0.14, rotation: -6 };
    case "bracelet":
      return { x: 0.46, y: 0.77, scale: 0.25, rotation: -8 };
    case "earrings":
      return { x: 0.36, y: 0.43, scale: 0.14, rotation: 0 };
    default:
      return { x: 0.5, y: 0.63, scale: 0.32, rotation: 0 };
  }
}

function defaultSamplePhotoForProduct(product) {
  if (product?.tryOnType === "ring" || product?.tryOnType === "bracelet") {
    return AI_MODELS[2].image;
  }
  return AI_MODELS[0].image;
}

export default function VirtualTryOn() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const initialProduct =
    JEWELLERY_PRODUCTS.find((p) => p.id === params.get("productId")) || JEWELLERY_PRODUCTS[0];

  const fileRef = useRef(null);
  const [selectedProduct, setSelectedProduct] = useState(initialProduct);
  const [catFilter, setCatFilter] = useState("All");
  const [customerFile, setCustomerFile] = useState(null);
  const [customerPhoto, setCustomerPhoto] = useState(() =>
    defaultSamplePhotoForProduct(initialProduct)
  );
  const [placement, setPlacement] = useState(() => defaultPlacementForProduct(initialProduct));
  const [removeWhiteBg, setRemoveWhiteBg] = useState(true);

  const [aiStatus, setAiStatus] = useState({ checked: false, online: false, endpoint: "" });
  const [processing, setProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState("");
  const [comparePct, setComparePct] = useState(50);
  const [viewMode, setViewMode] = useState("compare"); // "compare" | "after"
  const [adding, setAdding] = useState(false);
  const [addedMsg, setAddedMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    checkAiServiceHealth().then((health) => {
      if (!cancelled) setAiStatus({ checked: true, ...health });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function onSelectProduct(prod) {
    setSelectedProduct(prod);
    setPlacement(defaultPlacementForProduct(prod));
    if (!customerFile) {
      setCustomerPhoto(defaultSamplePhotoForProduct(prod));
    }
    setResultUrl("");
    setAddedMsg("");
  }

  function onCustomerUpload(file) {
    if (!file) return;
    setError("");
    setCustomerFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setCustomerPhoto(String(reader.result));
      setResultUrl("");
    };
    reader.readAsDataURL(file);
  }

  async function handlePreviewTryOn() {
    if (!customerPhoto) {
      setError("Please upload your photograph or pick a sample portrait.");
      return;
    }
    setProcessing(true);
    setError("");
    try {
      const res = await generateVirtualTryOn({
        customerFile,
        customerDataUrl: customerPhoto,
        product: selectedProduct,
        placement,
        removeWhiteBg,
      });
      setResultUrl(res.imageUrl);
      setViewMode("compare");
    } catch (e) {
      setError(e.message || "Unable to generate Virtual Try-On preview.");
    } finally {
      setProcessing(false);
    }
  }

  function handleDownload() {
    if (!resultUrl) return;
    const link = document.createElement("a");
    link.href = resultUrl;
    link.download = `aurelia-tryon-${selectedProduct.id}.png`;
    link.click();
  }

  async function handleAddToCart() {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/virtual-try-on?productId=${selectedProduct.id}` } } });
      return;
    }
    setAdding(true);
    setAddedMsg("");
    setError("");
    try {
      await addItem(selectedProduct.id, 1, selectedProduct.bestListing?.id ?? null);
      setAddedMsg("Added to your shopping bag ✓");
    } catch (e) {
      setError(e.message);
    } finally {
      setAdding(false);
    }
  }

  const filteredCatalog =
    catFilter === "All"
      ? JEWELLERY_PRODUCTS
      : JEWELLERY_PRODUCTS.filter(
          (p) =>
            p.category?.name === catFilter ||
            (p.categories && p.categories.includes(catFilter))
        );

  const best = selectedProduct.bestListing;
  const price = best ? best.priceAmount : selectedProduct.priceAmount;
  const currency = best ? best.priceCurrency : selectedProduct.priceCurrency || "USD";
  const wishlisted = isWishlisted(selectedProduct.id);

  return (
    <div>
      <section className="lux-studio-banner">
        <div className="lux-container">
          <span className="lux-eyebrow" style={{ color: "var(--gold-light)" }}>
            <CameraIcon size={14} /> Private Virtual Fitting Room
          </span>
          <h1>AI Virtual Try-On</h1>
          <p style={{ color: "#cfc6b8", maxWidth: 680, margin: 0 }}>
            Upload your portrait or hand photograph, select any fine jewellery piece from our vault,
            and compare before and after—preserving the exact craftsmanship of the piece.
          </p>
        </div>
      </section>

      <div className="lux-container" style={{ paddingTop: 24, paddingBottom: 54 }}>
        {aiStatus.checked && (
          <div className="lux-sim-notice" style={{ marginBottom: 20 }}>
            {aiStatus.online ? (
              <>
                <strong>Python FastAPI Virtual Try-On Connected</strong> ({aiStatus.endpoint}) —
                Live AI fitting active with original jewellery design preservation.
              </>
            ) : (
              <>
                <strong>Interactive Try-On Compositor Preview</strong> — Python FastAPI AI service (
                <code>{aiStatus.endpoint}</code>) is offline. The preview composites the{" "}
                <strong>exact untouched jewellery design</strong> onto your portrait via local
                Canvas so you can adjust placement, compare before &amp; after, and download PNGs.
              </>
            )}
          </div>
        )}

        <div className="lux-studio-grid">
          {/* Left Panel: Customer Photo + Catalogue Selection */}
          <div style={{ display: "grid", gap: 18 }}>
            <div className="lux-panel">
              <span className="lux-step-label">1. Upload Your Photograph</span>
              <div
                className="lux-dropzone"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  onCustomerUpload(e.dataTransfer.files?.[0]);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => onCustomerUpload(e.target.files?.[0])}
                />
                <UploadIcon size={20} />
                <p style={{ margin: "6px 0 3px", fontWeight: 600 }}>
                  Upload portrait, neck, ear, or hand photo
                </p>
                <span className="muted small">Processed privately in-browser unless AI API is active</span>
              </div>

              <div style={{ marginTop: 12 }}>
                <span className="muted small" style={{ display: "block", marginBottom: 6 }}>
                  Or try with sample portraits:
                </span>
                <div className="lux-option-grid">
                  {AI_MODELS.map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      className={`lux-option-card ${customerPhoto === m.image ? "is-selected" : ""}`}
                      onClick={() => {
                        setCustomerFile(null);
                        setCustomerPhoto(m.image);
                        setResultUrl("");
                      }}
                    >
                      <img src={m.image} alt={m.name} />
                      <span>{m.name.split("—")[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lux-panel">
              <span className="lux-step-label">2. Select Jewellery From Catalogue</span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                {["All", "Rings", "Necklaces", "Earrings", "Bracelets", "Bangles", "Pendants"].map(
                  (cat) => (
                    <button
                      type="button"
                      key={cat}
                      className={`lux-pill ${catFilter === cat ? "active" : ""}`}
                      style={{ padding: "5px 11px", fontSize: 11 }}
                      onClick={() => setCatFilter(cat)}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 8,
                  maxHeight: 330,
                  overflowY: "auto",
                  paddingRight: 4,
                }}
              >
                {filteredCatalog.map((p) => {
                  const active = selectedProduct.id === p.id;
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => onSelectProduct(p)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: 8,
                        textAlign: "left",
                        borderRadius: 8,
                        border: active ? "1.5px solid var(--gold)" : "1px solid var(--border-subtle)",
                        background: active ? "var(--ivory)" : "var(--white)",
                        cursor: "pointer",
                      }}
                    >
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        style={{ width: 54, height: 54, objectFit: "cover", borderRadius: 6 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: 13,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {p.name}
                        </div>
                        <div className="muted small">
                          {p.metal} · {formatLuxuryPrice(p.priceAmount, p.priceCurrency)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lux-integrity-box">
              <h4>
                <ShieldLockIcon size={16} /> Original Design Preserved
              </h4>
              <p className="muted small" style={{ margin: 0 }}>
                <CheckIcon size={12} /> Stones, metal hue, silhouette, and engravings of{" "}
                <strong>{selectedProduct.name}</strong> remain unmodified in every preview.
              </p>
            </div>
          </div>

          {/* Right Panel: Preview Stage, Before/After Comparison, Download & Add to Cart */}
          <div style={{ display: "grid", gap: 18 }}>
            <div className="lux-panel">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <div>
                  <span className="lux-step-label" style={{ marginBottom: 2 }}>
                    3. Fitting Preview &amp; Comparison
                  </span>
                  <strong style={{ fontSize: 18 }}>{selectedProduct.name}</strong>
                  <div className="muted small">
                    {selectedProduct.metal} · {formatLuxuryPrice(price, currency)}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="lux-btn lux-btn-primary"
                    onClick={handlePreviewTryOn}
                    disabled={processing}
                  >
                    <CameraIcon size={15} />
                    {processing ? "Rendering…" : "Preview On Me"}
                  </button>
                  {resultUrl && (
                    <button type="button" className="lux-btn lux-btn-gold" onClick={handleDownload}>
                      <DownloadIcon size={15} /> Download
                    </button>
                  )}
                </div>
              </div>

              {error && <p className="error">{error}</p>}

              {resultUrl ? (
                <div>
                  <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 14 }}>
                    <button
                      type="button"
                      className={`lux-pill ${viewMode === "compare" ? "active" : ""}`}
                      onClick={() => setViewMode("compare")}
                    >
                      Before / After Split
                    </button>
                    <button
                      type="button"
                      className={`lux-pill ${viewMode === "after" ? "active" : ""}`}
                      onClick={() => setViewMode("after")}
                    >
                      Full Try-On Result
                    </button>
                  </div>

                  {viewMode === "compare" ? (
                    <div>
                      <div className="lux-compare-wrap">
                        <img src={resultUrl} alt="After Virtual Try-On" />
                        <div
                          className="lux-compare-overlay"
                          style={{ clipPath: `inset(0 ${100 - comparePct}% 0 0)` }}
                        >
                          <img src={customerPhoto} alt="Before Try-On" />
                        </div>
                        <div className="lux-compare-handle" style={{ left: `${comparePct}%` }}>
                          <span className="lux-compare-knob">↔</span>
                        </div>
                      </div>
                      <div style={{ maxWidth: 560, margin: "12px auto 0" }}>
                        <label className="small muted" style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Before ({comparePct}%)</span>
                          <span>After ({100 - comparePct}%)</span>
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={comparePct}
                          onChange={(e) => setComparePct(Number(e.target.value))}
                          style={{ width: "100%" }}
                          aria-label="Before and after comparison slider"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="lux-canvas-stage">
                      <img src={resultUrl} alt="Virtual Try-On Result" />
                    </div>
                  )}
                </div>
              ) : (
                <div className="lux-canvas-stage">
                  <div style={{ textAlign: "center", padding: 32, maxWidth: 380 }}>
                    <img
                      src={customerPhoto}
                      alt="Uploaded Portrait"
                      style={{
                        width: 240,
                        margin: "0 auto 14px",
                        borderRadius: 10,
                        border: "1px solid var(--border-lux)",
                      }}
                    />
                    <p style={{ margin: "0 0 6px", fontWeight: 600 }}>
                      Click “Preview On Me” to try on {selectedProduct.name}
                    </p>
                    <span className="muted small">
                      Adjust scale, position, or angle below if you want custom placement.
                    </span>
                  </div>
                </div>
              )}

              {/* Placement Sliders */}
              <div
                style={{
                  marginTop: 18,
                  paddingTop: 16,
                  borderTop: "1px solid var(--border-subtle)",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                <label className="small">
                  Horizontal ({Math.round(placement.x * 100)}%)
                  <input
                    type="range"
                    min="0.15"
                    max="0.85"
                    step="0.01"
                    value={placement.x}
                    onChange={(e) => setPlacement((p) => ({ ...p, x: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </label>
                <label className="small">
                  Vertical ({Math.round(placement.y * 100)}%)
                  <input
                    type="range"
                    min="0.15"
                    max="0.88"
                    step="0.01"
                    value={placement.y}
                    onChange={(e) => setPlacement((p) => ({ ...p, y: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </label>
                <label className="small">
                  Size ({Math.round(placement.scale * 100)}%)
                  <input
                    type="range"
                    min="0.08"
                    max="0.6"
                    step="0.01"
                    value={placement.scale}
                    onChange={(e) => setPlacement((p) => ({ ...p, scale: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </label>
                <label className="small">
                  Angle ({placement.rotation}°)
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    step="1"
                    value={placement.rotation}
                    onChange={(e) =>
                      setPlacement((p) => ({ ...p, rotation: Number(e.target.value) }))
                    }
                    style={{ width: "100%" }}
                  />
                </label>
                <label className="small" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={removeWhiteBg}
                    onChange={(e) => setRemoveWhiteBg(e.target.checked)}
                  />
                  Clean backdrop
                </label>
              </div>

              {/* Direct Purchase Bar */}
              <div
                style={{
                  marginTop: 20,
                  padding: 16,
                  background: "var(--ivory)",
                  border: "1px solid var(--border-lux)",
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <strong style={{ display: "block" }}>{selectedProduct.name}</strong>
                  <span className="muted small">
                    {formatLuxuryPrice(price, currency)} ·{" "}
                    <Link to={`/products/${selectedProduct.id}`}>View full specifications</Link>
                  </span>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="lux-btn"
                    onClick={() => toggleWishlist(selectedProduct)}
                  >
                    <HeartIcon size={15} filled={wishlisted} />
                    {wishlisted ? "Saved" : "Wishlist"}
                  </button>
                  <button
                    type="button"
                    className="lux-btn lux-btn-primary"
                    onClick={handleAddToCart}
                    disabled={adding}
                  >
                    <BagIcon size={15} />
                    {adding ? "Adding…" : "Add to Bag"}
                  </button>
                </div>
              </div>
              {addedMsg && <p className="success" style={{ marginTop: 10 }}>{addedMsg}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
