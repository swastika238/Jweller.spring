import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { WishlistContext } from "./wishlistStore";

const STORAGE_KEY = "aurelia_wishlist_v1";

function readStoredWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(readStoredWishlist);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  // Prepared hook for Spring Boot /api/wishlist when available
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api
      .get("/api/wishlist")
      .then((res) => {
        if (cancelled) return;
        const remote = res?.data || res;
        if (Array.isArray(remote) && remote.length > 0) {
          setItems(remote);
        }
      })
      .catch(() => {
        // Backend wishlist endpoint optional; keep local persisted list
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const isWishlisted = useCallback(
    (productId) => items.some((it) => String(it.id) === String(productId)),
    [items]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      if (!product || !product.id) return;
      const exists = items.some((it) => String(it.id) === String(product.id));
      const next = exists
        ? items.filter((it) => String(it.id) !== String(product.id))
        : [product, ...items];
      setItems(next);

      if (user) {
        try {
          if (exists) {
            await api.delete(`/api/wishlist/${product.id}`);
          } else {
            await api.post("/api/wishlist", { productId: product.id });
          }
        } catch {
          // Spring Boot wishlist endpoint optional; local state remains intact
        }
      }
    },
    [items, user]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      setItems((prev) => prev.filter((it) => String(it.id) !== String(productId)));
      if (user) {
        try {
          await api.delete(`/api/wishlist/${productId}`);
        } catch {
          // optional endpoint
        }
      }
    },
    [user]
  );

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
