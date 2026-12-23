import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  CameraIcon,
  CheckIcon,
  ShieldLockIcon,
  SparklesIcon,
} from "../components/Icons";
import ProductCard from "../components/ProductCard";
import {
  FEATURED_COLLECTIONS,
  JEWELLERY_CATEGORIES,
  JEWELLERY_PRODUCTS,
  TESTIMONIALS,
} from "../data/jewelleryCatalog";

export default function Home() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const bestSellers = JEWELLERY_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = JEWELLERY_PRODUCTS.filter((p) => p.isNewArrival).slice(0, 4);

  function onNewsletterSubmit(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <div>
      {/* 1. Premium Hero Section */}
      <section className="lux-hero">
        <div className="lux-hero-grid">
          <div className="lux-fade-up">
            <span className="lux-eyebrow">
              <SparklesIcon size={14} /> Haute Joaillerie · AI Atelier
            </span>
            <h1 className="lux-hero-title">
              Timeless Gold, <em>Luminescent</em> Diamonds.
            </h1>
            <p className="lux-hero-copy">
              Discover GIA-certified solitaires, 22K heritage goldsmithing, and rare gemstones—paired
              with an intelligent Virtual Try-On fitting room and Seller AI Photoshoot studio that
              preserves every facet of original craftsmanship.
            </p>
            <div className="lux-hero-ctas">
              <Link to="/shop" className="lux-btn lux-btn-primary">
                Explore Collection <ArrowRightIcon size={15} />
              </Link>
              <Link to="/virtual-try-on" className="lux-btn lux-btn-gold">
                <CameraIcon size={15} /> Virtual Try-On
              </Link>
              <Link to="/ai-photoshoot" className="lux-btn">
                Seller AI Photoshoot
              </Link>
            </div>

            <div className="lux-hero-trust">
              <div>
                <strong>100%</strong>
                <span>Design Lock Integrity</span>
              </div>
              <div>
                <strong>GIA &amp; 916</strong>
                <span>Certified Hallmarks</span>
              </div>
              <div>
                <strong>48h</strong>
                <span>Insured Vault Dispatch</span>
              </div>
            </div>
          </div>

          <div className="lux-hero-media lux-fade-up">
            <div className="lux-hero-frame">
              <img
                src="/images/hero-atelier.jpg"
                alt="18K Champagne Gold Diamond Solitaire Ring and Layered Gold Necklace on Ivory Travertine"
              />
            </div>
            <div className="lux-hero-floating">
              <ShieldLockIcon size={22} />
              <div>
                <small>AI Atelier Guarantee</small>
                <span style={{ fontSize: 13 }}>
                  Zero alteration to stones, metal colour, or engravings
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Jewellery Collections */}
      <section className="lux-section lux-section-white">
        <div className="lux-container">
          <div className="lux-section-head">
            <div>
              <span className="lux-eyebrow">Curated Houses</span>
              <h2 className="lux-section-title">Featured Jewellery Collections</h2>
              <p className="lux-section-sub">
                From architectural 925 sterling silver to heirloom 22K gold and Colombian emeralds.
              </p>
            </div>
            <Link to="/shop" className="lux-btn">
              View All Pieces <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="lux-collections-grid">
            {FEATURED_COLLECTIONS.map((col) => (
              <Link
                key={col.id}
                to={`/shop?category=${encodeURIComponent(col.category)}`}
                className="lux-collection-card"
              >
                <div className="lux-collection-img">
                  <img src={col.image} alt={col.title} loading="lazy" />
                </div>
                <div className="lux-collection-body">
                  <small>{col.subtitle}</small>
                  <h3>{col.title}</h3>
                  <p>{col.description}</p>
                  <span className="lux-link-arrow">
                    Discover {col.category} <ArrowRightIcon size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Category Quick Strip */}
      <section className="lux-section lux-section-cream" style={{ padding: "54px 0" }}>
        <div className="lux-container">
          <div className="lux-section-head" style={{ marginBottom: 24 }}>
            <div>
              <span className="lux-eyebrow">Browse by Craft</span>
              <h2 className="lux-section-title" style={{ fontSize: 34 }}>
                Shop Fine Jewellery Categories
              </h2>
            </div>
          </div>
          <div className="lux-cat-pills" style={{ marginBottom: 0 }}>
            {JEWELLERY_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="lux-pill"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Best-Selling Products */}
      <section className="lux-section">
        <div className="lux-container">
          <div className="lux-section-head">
            <div>
              <span className="lux-eyebrow">Collector Favourites</span>
              <h2 className="lux-section-title">Best-Selling Creations</h2>
              <p className="lux-section-sub">
                Signature pieces most adored by private collectors and bridal ateliers worldwide.
              </p>
            </div>
            <Link to="/shop?sort=featured" className="lux-btn">
              Shop Best Sellers <ArrowRightIcon size={14} />
            </Link>
          </div>
          <div className="lux-grid">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. AI Photoshoot Promotional Section */}
      <section className="lux-section lux-section-dark">
        <div className="lux-container">
          <div className="lux-split">
            <div>
              <span className="lux-eyebrow">
                <SparklesIcon size={14} /> For Partner Jewellers &amp; Sellers
              </span>
              <h2 className="lux-section-title">
                AI Jewellery Photoshoot Studio
              </h2>
              <p className="lux-section-sub">
                Transform a single raw studio photograph into editorial model campaign imagery in
                seconds—engineered with strict pixel-level design preservation.
              </p>
              <ul className="lux-feature-list">
                <li>
                  <span className="lux-check-pill"><CheckIcon size={13} /></span>
                  <span>
                    <strong>Exact Design Lock:</strong> Jewellery shape, stone count, stone
                    arrangement, metal hue, and engravings remain 100% identical.
                  </span>
                </li>
                <li>
                  <span className="lux-check-pill"><CheckIcon size={13} /></span>
                  <span>
                    <strong>Editorial Diversity:</strong> Choose AI models, collarbone/hand poses,
                    and luxury travertine or obsidian backdrops.
                  </span>
                </li>
                <li>
                  <span className="lux-check-pill"><CheckIcon size={13} /></span>
                  <span>
                    <strong>FastAPI AI Ready:</strong> Pre-wired for your Python FastAPI
                    photoshoot pipeline with instant local compositor preview.
                  </span>
                </li>
              </ul>
              <Link to="/ai-photoshoot" className="lux-btn lux-btn-gold">
                Open AI Photoshoot Workspace <ArrowRightIcon size={15} />
              </Link>
            </div>

            <div className="lux-promo-frame">
              <div className="lux-promo-collage">
                <div className="lux-promo-tile">
                  <img src="/images/necklace-diamond.jpg" alt="Original Uploaded 22K Necklace" />
                  <span className="lux-promo-caption">1. Original Jewellery Input</span>
                </div>
                <div className="lux-promo-tile">
                  <img src="/images/model-portrait-1.svg" alt="Editorial Model Backdrop" />
                  <span className="lux-promo-caption">2. Model &amp; Studio Lighting</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="lux-section lux-section-white">
        <div className="lux-container">
          <div className="lux-section-head">
            <div>
              <span className="lux-eyebrow">Just Unveiled</span>
              <h2 className="lux-section-title">New Arrivals</h2>
              <p className="lux-section-sub">
                Freshly hallmarked creations from Paris, Milan, and Jaipur master workshops.
              </p>
            </div>
            <Link to="/shop?sort=newest" className="lux-btn">
              Explore New Arrivals <ArrowRightIcon size={14} />
            </Link>
          </div>
          <div className="lux-grid">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Virtual Try-On Promotional Section */}
      <section className="lux-section lux-section-cream">
        <div className="lux-container">
          <div className="lux-split">
            <div className="lux-promo-frame" style={{ background: "var(--white)" }}>
              <div className="lux-promo-collage">
                <div className="lux-promo-tile">
                  <img src="/images/model-hand.svg" alt="Customer Hand Portrait" />
                  <span className="lux-promo-caption">Upload Portrait or Hand</span>
                </div>
                <div className="lux-promo-tile">
                  <img src="/images/ring-sapphire.jpg" alt="Ceylon Sapphire Ring Try-On" />
                  <span className="lux-promo-caption">Exact Piece Preview &amp; Compare</span>
                </div>
              </div>
            </div>

            <div>
              <span className="lux-eyebrow">
                <CameraIcon size={14} /> Private Fitting Room
              </span>
              <h2 className="lux-section-title">AI Virtual Try-On</h2>
              <p className="lux-section-sub">
                Experience how any ring, necklace, bangle, or earring drapes against your skin tone
                and proportions before you order.
              </p>
              <ul className="lux-feature-list">
                <li>
                  <span className="lux-check-pill"><CheckIcon size={13} /></span>
                  <span>Upload your own photograph or select a reference studio portrait.</span>
                </li>
                <li>
                  <span className="lux-check-pill"><CheckIcon size={13} /></span>
                  <span>Interactive before-and-after split slider with scale &amp; angle tuning.</span>
                </li>
                <li>
                  <span className="lux-check-pill"><CheckIcon size={13} /></span>
                  <span>Download your look or add directly to your insured shopping bag.</span>
                </li>
              </ul>
              <Link to="/virtual-try-on" className="lux-btn lux-btn-primary">
                Launch Virtual Try-On <ArrowRightIcon size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Customer Testimonials */}
      <section className="lux-section">
        <div className="lux-container">
          <div className="lux-section-head">
            <div>
              <span className="lux-eyebrow">Clientele &amp; Guilds</span>
              <h2 className="lux-section-title">Words from Our Patrons</h2>
            </div>
          </div>
          <div className="lux-testimonials">
            {TESTIMONIALS.map((t) => (
              <article key={t.id} className="lux-quote-card">
                <div className="lux-quote-stars" aria-label={`${t.rating} out of 5 stars`}>
                  {"★".repeat(t.rating)}
                </div>
                <blockquote className="lux-quote-text">“{t.quote}”</blockquote>
                <div>
                  <strong style={{ display: "block", color: "var(--obsidian)" }}>{t.name}</strong>
                  <span className="muted small">
                    {t.role} · {t.piece}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Private Newsletter */}
      <section className="lux-section" style={{ paddingTop: 10 }}>
        <div className="lux-container">
          <div className="lux-newsletter-box">
            <div>
              <span className="lux-eyebrow" style={{ color: "var(--gold-light)" }}>
                The Private List
              </span>
              <h2 className="lux-section-title" style={{ color: "#fff", fontSize: 36 }}>
                Receive Early Access to High Jewellery Releases
              </h2>
              <p className="lux-section-sub" style={{ color: "#cbc3b7" }}>
                Invitations to private trunk shows, rare gemstone acquisitions, and new AI Atelier
                features.
              </p>
            </div>
            <div>
              {subscribed ? (
                <div
                  style={{
                    padding: "16px 20px",
                    border: "1px solid var(--gold)",
                    borderRadius: 6,
                    color: "var(--gold-light)",
                  }}
                >
                  Thank you. You are enrolled in The Aurelia Private List.
                </div>
              ) : (
                <form className="lux-newsletter-form" onSubmit={onNewsletterSubmit}>
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-label="Newsletter email"
                  />
                  <button type="submit" className="lux-btn lux-btn-gold">
                    Subscribe
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
