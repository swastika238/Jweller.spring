import { Link } from "react-router-dom";
import { BrandEmblem } from "./Icons";

export default function Footer() {
  return (
    <footer className="lux-footer">
      <div className="lux-footer-grid">
        <div>
          <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, color: "#fff" }}>
            <BrandEmblem size={24} />
            <span className="lux-brand-name" style={{ color: "#fff", fontSize: 21 }}>
              AURELIA
            </span>
          </Link>
          <p style={{ marginTop: 14, fontSize: 13, color: "#b6aea3", maxWidth: 320, lineHeight: 1.7 }}>
            A contemporary fine jewellery maison pairing hallmarked craftsmanship with AI-assisted
            editorial photography and precision virtual try-on.
          </p>
        </div>

        <div>
          <h4>Collections</h4>
          <ul>
            <li><Link to="/shop?category=Rings">Rings</Link></li>
            <li><Link to="/shop?category=Necklaces">Necklaces</Link></li>
            <li><Link to="/shop?category=Earrings">Earrings</Link></li>
            <li><Link to="/shop?category=Bracelets">Bracelets</Link></li>
            <li><Link to="/shop?category=Bangles">Bangles</Link></li>
          </ul>
        </div>

        <div>
          <h4>Materials</h4>
          <ul>
            <li><Link to="/shop?category=Gold">18K &amp; 22K Gold</Link></li>
            <li><Link to="/shop?category=Diamond">GIA Diamonds</Link></li>
            <li><Link to="/shop?category=Gemstones">Rare Gemstones</Link></li>
            <li><Link to="/shop?category=Silver">925 Sterling Silver</Link></li>
            <li><Link to="/shop?category=Pendants">Heirloom Pendants</Link></li>
          </ul>
        </div>

        <div>
          <h4>AI Atelier</h4>
          <ul>
            <li><Link to="/ai-photoshoot">Seller AI Photoshoot</Link></li>
            <li><Link to="/virtual-try-on">Virtual Try-On</Link></li>
            <li><Link to="/seller/apply">Become a Partner Jeweller</Link></li>
            <li><Link to="/seller/dashboard">Seller Studio</Link></li>
            <li><Link to="/demo">Demo Accounts</Link></li>
          </ul>
        </div>

        <div>
          <h4>Maison &amp; Care</h4>
          <ul>
            <li><Link to="/about">Our Heritage</Link></li>
            <li><Link to="/contact">Private Concierge</Link></li>
            <li><Link to="/dashboard">Client Dashboard</Link></li>
            <li><Link to="/wishlist">Saved Wishlist</Link></li>
            <li><Link to="/orders">Order History</Link></li>
          </ul>
        </div>
      </div>

      <div className="lux-footer-bottom">
        <span>© {new Date().getFullYear()} AURELIA Fine Jewellery &amp; AI Atelier. All rights reserved.</span>
        <span>Spring Boot Microservices + FastAPI AI Studio Architecture</span>
      </div>
    </footer>
  );
}
