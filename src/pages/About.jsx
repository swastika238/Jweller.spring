import { Link } from "react-router-dom";
import { ArrowRightIcon, CheckIcon, ShieldLockIcon, SparklesIcon } from "../components/Icons";

export default function About() {
  return (
    <div>
      <section className="lux-hero" style={{ borderBottom: "1px solid var(--border-lux)" }}>
        <div className="lux-hero-grid">
          <div>
            <span className="lux-eyebrow">The Maison</span>
            <h1 className="lux-hero-title">
              Where Heritage Goldsmithing Meets <em>Intelligent</em> Curation.
            </h1>
            <p className="lux-hero-copy">
              Founded to unite independent master ateliers from Paris, Milan, and Jaipur on one
              trusted fine jewellery marketplace, AURELIA brings certified diamonds, 22K hallmarked
              gold, and rare gemstones directly to discerning collectors.
            </p>
            <div className="lux-hero-ctas">
              <Link to="/shop" className="lux-btn lux-btn-primary">
                Explore the Vault <ArrowRightIcon size={15} />
              </Link>
              <Link to="/contact" className="lux-btn">
                Book Private Consultation
              </Link>
            </div>
          </div>
          <div className="lux-hero-frame">
            <img src="/images/hero-atelier.jpg" alt="Aurelia Fine Jewellery Atelier" />
          </div>
        </div>
      </section>

      <section className="lux-section lux-section-white">
        <div className="lux-container">
          <div className="lux-section-head">
            <div>
              <span className="lux-eyebrow">Our Standards</span>
              <h2 className="lux-section-title">Three Pillars of Trust</h2>
            </div>
          </div>

          <div className="lux-testimonials">
            <div className="lux-quote-card">
              <ShieldLockIcon size={24} />
              <h3 style={{ margin: 0, fontSize: 26 }}>Certified Authenticity</h3>
              <p className="muted" style={{ margin: 0 }}>
                Every solitaire diamond and precious gemstone ships with independent GIA, IGI, SSEF,
                or GRS laboratory dossiers alongside BIS 916 / 750 assay hallmarks.
              </p>
            </div>
            <div className="lux-quote-card">
              <SparklesIcon size={24} />
              <h3 style={{ margin: 0, fontSize: 26 }}>Exact-Design AI Atelier</h3>
              <p className="muted" style={{ margin: 0 }}>
                Our Seller Photoshoot and Customer Try-On architecture strictly locks stone count,
                stone arrangement, metal alloy hue, and engravings—never hallucinating jewellery
                details.
              </p>
            </div>
            <div className="lux-quote-card">
              <CheckIcon size={24} />
              <h3 style={{ margin: 0, fontSize: 26 }}>Insured Vault Logistics</h3>
              <p className="muted" style={{ margin: 0 }}>
                Tamper-evident velvet presentation boxes, full transit insurance, and seamless
                multi-atelier checkout backed by Spring Boot idempotent order orchestration.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
