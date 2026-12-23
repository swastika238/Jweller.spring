import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import ProductCard from "../components/ProductCard";
import RecommendationStrip from "../components/RecommendationStrip";
import { JEWELLERY_CATEGORIES } from "../data/jewelleryCatalog";
import { fetchCategories, fetchProducts } from "../services/jewelleryService";

const METALS = ["", "18K Champagne Gold", "22K Yellow Gold", "18K Rose Gold", "925 Sterling Silver", "Platinum"];
const STONES = ["", "Diamond", "Emerald", "Sapphire", "Ruby", "Pearl", "None"];

export default function Catalog() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();

  const urlQ = params.get("q") || "";
  const urlCategory = params.get("category") || "";
  const urlCategoryId = params.get("categoryId") || "";
  const urlSort = params.get("sort") || "featured";

  const [searchInput, setSearchInput] = useState(urlQ);
  const [metal, setMetal] = useState("");
  const [stone, setStone] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState(urlSort);
  const [page, setPage] = useState(0);
  const size = 12;

  const [backendCategories, setBackendCategories] = useState([]);
  const [state, setState] = useState({
    key: "",
    items: [],
    totalPages: 1,
    totalElements: 0,
    source: "",
    error: "",
  });

  useEffect(() => {
    let cancelled = false;
    fetchCategories().then((res) => {
      if (!cancelled && res.source === "springboot") {
        setBackendCategories(res.categories);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeCategory = urlCategory || urlCategoryId;

  const queryKey = useMemo(
    () =>
      JSON.stringify({
        q: urlQ,
        category: urlCategory,
        categoryId: urlCategoryId,
        metal,
        stone,
        minPrice,
        maxPrice,
        inStockOnly,
        sort,
        page,
      }),
    [urlQ, urlCategory, urlCategoryId, metal, stone, minPrice, maxPrice, inStockOnly, sort, page]
  );

  useEffect(() => {
    let cancelled = false;
    fetchProducts({
      q: urlQ,
      category: urlCategory,
      categoryId: urlCategoryId,
      metal,
      stone,
      minPrice,
      maxPrice,
      inStockOnly,
      sort,
      page,
      size,
    })
      .then((res) => {
        if (cancelled) return;
        setState({
          key: queryKey,
          items: res.items,
          totalPages: res.totalPages,
          totalElements: res.totalElements,
          source: res.source,
          error: "",
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({
          key: queryKey,
          items: [],
          totalPages: 1,
          totalElements: 0,
          source: "",
          error: err.message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, urlQ, urlCategory, urlCategoryId, metal, stone, minPrice, maxPrice, inStockOnly, sort, page]);

  const loading = state.key !== queryKey;

  function applyCategory(catName) {
    setPage(0);
    const next = new URLSearchParams(params);
    next.delete("categoryId");
    if (catName) next.set("category", catName);
    else next.delete("category");
    setParams(next);
  }

  function onSearchSubmit(e) {
    e.preventDefault();
    setPage(0);
    const next = new URLSearchParams(params);
    if (searchInput.trim()) next.set("q", searchInput.trim());
    else next.delete("q");
    setParams(next);
  }

  function clearAllFilters() {
    setSearchInput("");
    setMetal("");
    setStone("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSort("featured");
    setPage(0);
    setParams({});
  }

  const hasFilters = Boolean(
    urlQ || activeCategory || metal || stone || minPrice || maxPrice || inStockOnly
  );

  return (
    <div className="container">
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div>
          <span className="lux-eyebrow">Fine Jewellery Boutique</span>
          <h1>{activeCategory ? `${activeCategory} Collection` : "The Jewellery Vault"}</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            {state.totalElements} curated piece{state.totalElements === 1 ? "" : "s"}
            {state.source === "curated-preview" &&
              " · Showing Atelier Curated Showcase (Spring Boot catalogue connects automatically when online)"}
          </p>
        </div>
      </div>

      {user && (
        <RecommendationStrip
          title="Curated For You"
          path={`/api/recommendations/users/${user.id}?k=6`}
        />
      )}

      {/* 10 Jewellery Categories */}
      <div className="lux-cat-pills" role="tablist" aria-label="Jewellery categories">
        <button
          type="button"
          className={`lux-pill ${!activeCategory ? "active" : ""}`}
          onClick={() => applyCategory("")}
        >
          All Jewellery
        </button>
        {JEWELLERY_CATEGORIES.map((c) => (
          <button
            type="button"
            key={c.id}
            className={`lux-pill ${activeCategory.toLowerCase() === c.name.toLowerCase() ? "active" : ""}`}
            onClick={() => applyCategory(c.name)}
          >
            {c.name}
          </button>
        ))}
        {backendCategories
          .filter((bc) => !JEWELLERY_CATEGORIES.some((jc) => jc.name.toLowerCase() === bc.name.toLowerCase()))
          .map((bc) => (
            <button
              type="button"
              key={bc.id}
              className={`lux-pill ${String(urlCategoryId) === String(bc.id) ? "active" : ""}`}
              onClick={() => {
                setPage(0);
                const next = new URLSearchParams(params);
                next.delete("category");
                next.set("categoryId", bc.id);
                setParams(next);
              }}
            >
              {bc.name}
            </button>
          ))}
      </div>

      {/* Search, Filters & Sorting */}
      <form className="lux-filter-bar" onSubmit={onSearchSubmit}>
        <input
          type="search"
          placeholder="Search rings, 22K gold, emerald, SKU…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select value={metal} onChange={(e) => { setPage(0); setMetal(e.target.value); }} aria-label="Metal filter">
          <option value="">All Metals</option>
          {METALS.filter(Boolean).map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select value={stone} onChange={(e) => { setPage(0); setStone(e.target.value); }} aria-label="Stone filter">
          <option value="">All Gemstones</option>
          {STONES.filter(Boolean).map((s) => (
            <option key={s} value={s}>{s === "None" ? "Plain Metal (No Stone)" : s}</option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          placeholder="Min $"
          style={{ width: 96 }}
          value={minPrice}
          onChange={(e) => { setPage(0); setMinPrice(e.target.value); }}
        />
        <input
          type="number"
          min="0"
          placeholder="Max $"
          style={{ width: 96 }}
          value={maxPrice}
          onChange={(e) => { setPage(0); setMaxPrice(e.target.value); }}
        />
        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => { setPage(0); setInStockOnly(e.target.checked); }}
          />
          In Stock
        </label>
        <select
          value={sort}
          onChange={(e) => {
            setPage(0);
            setSort(e.target.value);
          }}
          aria-label="Sort products"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating_desc">Top Rated</option>
          <option value="newest">New Arrivals</option>
        </select>
        <button type="submit" className="lux-btn lux-btn-primary btn-sm">
          Apply
        </button>
        {hasFilters && (
          <button type="button" className="link-btn small" onClick={clearAllFilters}>
            Reset
          </button>
        )}
      </form>

      {loading && <p className="muted">Curating pieces from the vault…</p>}
      {state.error && <p className="error">{state.error}</p>}

      {!loading && state.items.length === 0 && (
        <div className="empty">
          <p>No jewellery creations match your selected criteria.</p>
          {hasFilters && (
            <button type="button" className="lux-btn" onClick={clearAllFilters}>
              Clear All Filters
            </button>
          )}
        </div>
      )}

      <div className="lux-grid">
        {state.items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {state.totalPages > 1 && (
        <div className="pager">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
          >
            ← Previous
          </button>
          <span>
            Page {page + 1} of {state.totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(state.totalPages - 1, p + 1))}
            disabled={page >= state.totalPages - 1}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
