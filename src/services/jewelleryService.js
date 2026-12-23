import { api } from "../api/client";
import { JEWELLERY_CATEGORIES, JEWELLERY_PRODUCTS } from "../data/jewelleryCatalog";

/**
 * Integrates with the existing Spring Boot microservices API (/api/products, /api/products/categories)
 * and falls back gracefully to the curated local jewellery catalogue when the backend is offline,
 * always tagging the response source honestly.
 */

function matchesFilters(product, { q, category, metal, stone, minPrice, maxPrice, inStockOnly }) {
  const query = (q || "").trim().toLowerCase();
  if (query) {
    const haystack = [
      product.name,
      product.description,
      product.metal,
      product.stone,
      product.sku,
      product.category?.name,
      ...(product.categories || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(query)) return false;
  }

  if (category) {
    const catLower = category.toLowerCase();
    const cats = [
      product.category?.name,
      product.category?.id,
      ...(product.categories || []),
    ]
      .filter(Boolean)
      .map((c) => String(c).toLowerCase());
    if (!cats.some((c) => c === catLower || c.includes(catLower))) return false;
  }

  if (metal) {
    if (!String(product.metal || "").toLowerCase().includes(metal.toLowerCase())) return false;
  }

  if (stone) {
    if (stone === "None") {
      if (product.stone && product.stone !== "None") return false;
    } else if (!String(product.stone || "").toLowerCase().includes(stone.toLowerCase())) {
      return false;
    }
  }

  const price = product.bestListing?.priceAmount ?? product.priceAmount ?? 0;
  if (minPrice !== "" && minPrice !== undefined && Number(price) < Number(minPrice)) return false;
  if (maxPrice !== "" && maxPrice !== undefined && Number(price) > Number(maxPrice)) return false;

  if (inStockOnly) {
    const stock = product.bestListing?.stockQuantity ?? product.stockQuantity ?? 0;
    if (stock <= 0) return false;
  }

  return true;
}

function sortProducts(list, sort) {
  const copy = [...list];
  const priceOf = (p) => Number(p.bestListing?.priceAmount ?? p.priceAmount ?? 0);
  switch (sort) {
    case "price_asc":
      return copy.sort((a, b) => priceOf(a) - priceOf(b));
    case "price_desc":
      return copy.sort((a, b) => priceOf(b) - priceOf(a));
    case "rating_desc":
      return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case "newest":
      return copy.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    default:
      return copy.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
  }
}

export async function fetchCategories() {
  try {
    const res = await api.get("/api/products/categories");
    const backendCats = res?.data || res;
    if (Array.isArray(backendCats) && backendCats.length > 0) {
      return { categories: backendCats, source: "springboot" };
    }
  } catch {
    // Fall back cleanly to curated categories when backend is offline
  }
  return { categories: JEWELLERY_CATEGORIES, source: "curated-preview" };
}

export async function fetchProducts(filters = {}) {
  const {
    q = "",
    category = "",
    categoryId = "",
    metal = "",
    stone = "",
    minPrice = "",
    maxPrice = "",
    inStockOnly = false,
    sort = "featured",
    page = 0,
    size = 12,
  } = filters;

  // Attempt live Spring Boot catalog query first
  try {
    const qs = new URLSearchParams({ page, size });
    if (q.trim()) qs.set("name", q.trim());
    if (categoryId) qs.set("categoryId", categoryId);
    if (minPrice !== "") qs.set("minPrice", minPrice);
    if (maxPrice !== "") qs.set("maxPrice", maxPrice);

    const res = await api.get(`/api/products?${qs.toString()}`);
    const data = res?.data || res;
    if (data && Array.isArray(data.content) && data.content.length > 0) {
      let items = data.content;
      if (category || metal || stone || inStockOnly) {
        items = items.filter((p) =>
          matchesFilters(p, { q, category, metal, stone, minPrice, maxPrice, inStockOnly })
        );
      }
      items = sortProducts(items, sort);
      return {
        items,
        totalPages: data.totalPages || 1,
        totalElements: data.totalElements ?? items.length,
        source: "springboot",
      };
    }
  } catch {
    // Backend unavailable — use curated local jewellery catalogue
  }

  const filtered = sortProducts(
    JEWELLERY_PRODUCTS.filter((p) =>
      matchesFilters(p, {
        q,
        category: category || categoryId,
        metal,
        stone,
        minPrice,
        maxPrice,
        inStockOnly,
      })
    ),
    sort
  );

  const start = page * size;
  const paged = filtered.slice(start, start + size);
  return {
    items: paged,
    totalPages: Math.max(1, Math.ceil(filtered.length / size)),
    totalElements: filtered.length,
    source: "curated-preview",
  };
}

export async function fetchProductById(id) {
  // Check local curated items if ID matches our curated SKU prefix, or try backend first
  try {
    const res = await api.get(`/api/products/${id}`);
    const item = res?.data || res;
    if (item && item.id) {
      let reviews = [];
      try {
        const revRes = await api.get(`/api/products/${id}/reviews`);
        reviews = revRes?.data || [];
      } catch {
        reviews = [];
      }
      return { product: item, reviews, source: "springboot" };
    }
  } catch {
    // Fall back to curated local lookup
  }

  const local = JEWELLERY_PRODUCTS.find((p) => String(p.id) === String(id));
  if (!local) {
    throw new Error("Jewellery piece not found.");
  }
  return { product: local, reviews: local.reviews || [], source: "curated-preview" };
}
