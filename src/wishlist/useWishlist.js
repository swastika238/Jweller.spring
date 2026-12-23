import { useContext } from "react";
import { WishlistContext } from "./wishlistStore";

export function useWishlist() {
  return useContext(WishlistContext);
}
