import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { JEWELLERY_CATEGORIES } from "../data/jewelleryCatalog";
import { useWishlist } from "../wishlist/useWishlist";
import {
  BagIcon,
  BrandEmblem,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "./Icons";

export default function Header() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [sellerStatus, setSellerStatus] = useState(null);
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      Promise.resolve().then(() => {
        if (!cancelled) setSellerStatus(null);
      });
      return () => {
        cancelled = true;
      };
    }
    api
      .get("/api/sellers/me")
      .then((r) => {
        if (!cancelled) setSellerStatus((r.data || r).status);
      })
      .catch((e) => {
        if (!cancelled) setSellerStatus(e.status === 404 ? "NONE" : null);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  function onLogout() {
    logout();
    setMobileOpen(false);
    navigate("/");
  }

  function onSearch(e) {
    e.preventDefault();
    const q = search.trim();
    setMobileOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="lux-header">
      <div className="lux-topbar">
        <div className="lux-topbar-inner">
          <span className="lux-topbar-promo">
            Complimentary Insured Vault Delivery · GIA &amp; BIS Hallmarked Craft
          </span>
          <div className="lux-topbar-links">
            <Link to="/demo">Demo Accounts</Link>
            {user ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/orders">Orders</Link>
                {sellerStatus === "NONE" && <Link to="/seller/apply">Sell With Us</Link>}
                {sellerStatus && sellerStatus !== "NONE" && (
                  <Link to="/seller/dashboard">Seller Studio</Link>
                )}
                {user.role === "ADMIN" && <Link to="/admin/products">Admin</Link>}
                <button type="button" onClick={onLogout} className="link-btn">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Sign In</Link>
                <Link to="/register">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="lux-navbar">
        <Link to="/" className="lux-brand">
          <BrandEmblem size={28} />
          <div className="lux-brand-text">
            <span className="lux-brand-name">AURELIA</span>
            <span className="lux-brand-sub">Fine Jewellery &amp; AI Atelier</span>
          </div>
        </Link>

        <nav className="lux-nav-links" aria-label="Main navigation">
          <NavLink to="/" end>
            Maison
          </NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/ai-photoshoot" className="lux-nav-ai-pill">
            AI Photoshoot
          </NavLink>
          <NavLink to="/virtual-try-on" className="lux-nav-ai-pill">
            Virtual Try-On
          </NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>

        <div className="lux-nav-actions">
          <form className="lux-search-form" onSubmit={onSearch}>
            <input
              type="search"
              placeholder="Search diamonds, gold, rings…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search jewellery"
            />
            <button type="submit" aria-label="Submit search">
              <SearchIcon size={15} />
            </button>
          </form>

          <Link to="/wishlist" className="lux-icon-btn" title="Wishlist" aria-label="Wishlist">
            <HeartIcon size={17} />
            {wishlistCount > 0 && <span className="lux-count-dot">{wishlistCount}</span>}
          </Link>

          <Link
            to={user ? "/dashboard" : "/login"}
            className="lux-icon-btn"
            title={user ? "Account Dashboard" : "Sign In"}
            aria-label={user ? "Account Dashboard" : "Sign In"}
          >
            <UserIcon size={17} />
          </Link>

          <Link to="/cart" className="lux-icon-btn" title="Shopping Bag" aria-label="Shopping Bag">
            <BagIcon size={17} />
            {cart.itemCount > 0 && <span className="lux-count-dot">{cart.itemCount}</span>}
          </Link>

          <button
            type="button"
            className="lux-mobile-toggle"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      <div className="lux-cat-strip">
        <div className="lux-cat-strip-inner">
          <NavLink to="/shop" end>
            All Pieces
          </NavLink>
          {JEWELLERY_CATEGORIES.map((c) => (
            <Link key={c.id} to={`/shop?category=${encodeURIComponent(c.name)}`}>
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {mobileOpen && (
        <div className="lux-mobile-drawer">
          <form onSubmit={onSearch} style={{ display: "flex", gap: 8 }}>
            <input
              type="search"
              placeholder="Search jewellery…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: 1,
                padding: "9px 12px",
                border: "1px solid var(--border-lux)",
                borderRadius: 4,
              }}
            />
            <button type="submit" className="lux-btn lux-btn-primary btn-sm">
              Search
            </button>
          </form>
          <Link to="/" onClick={() => setMobileOpen(false)}>Maison</Link>
          <Link to="/shop" onClick={() => setMobileOpen(false)}>Jewellery Shop</Link>
          <Link to="/ai-photoshoot" onClick={() => setMobileOpen(false)}>AI Photoshoot Studio</Link>
          <Link to="/virtual-try-on" onClick={() => setMobileOpen(false)}>AI Virtual Try-On</Link>
          <Link to="/wishlist" onClick={() => setMobileOpen(false)}>Wishlist ({wishlistCount})</Link>
          <Link to="/dashboard" onClick={() => setMobileOpen(false)}>Account Dashboard</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)}>About Us</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)}>Contact Us</Link>
        </div>
      )}
    </header>
  );
}
