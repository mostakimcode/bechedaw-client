"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui";
import Link from "next/link";
export default function WishlistPage() {
  const [items, setItems] = useState(null);
  const load = useCallback(() => apiFetch("/api/users/me/wishlist", { auth: true }).then(setItems).catch(() => setItems([])), []);
  useEffect(() => { load(); }, [load]);
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-6">Wishlist</h1>
      {!items ? <CardGridSkeleton count={4} /> : items.length === 0 ? (
        <EmptyState title="Nothing saved yet" message="Tap the heart on any listing to keep it here for later." action={<Link href="/browse" className="mt-5 inline-flex rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">Browse listings</Link>} />
      ) : <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">{items.map((l) => <ListingCard key={l._id} listing={l} wishlist={items.map((x) => String(x._id))} refreshWishlist={load} />)}</div>}
    </div>
  );
}
