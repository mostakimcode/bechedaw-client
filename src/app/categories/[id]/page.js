"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { apiFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui";

export default function CategoryDetail({ params }) {
  const { id } = use(params);
  const [cat, setCat] = useState(null);
  const [data, setData] = useState(null);
  useEffect(() => {
    apiFetch(`/api/categories/${id}`).then(setCat).catch(() => setCat({ name: "Category" }));
    apiFetch(`/api/listings?categoryId=${id}&limit=24`).then(setData).catch(() => setData({ listings: [] }));
  }, [id]);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/categories" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:text-ember"><ChevronLeft size={16} /> All categories</Link>
      <h1 className="font-display text-4xl font-semibold text-forest mt-3">{cat?.name || "…"}</h1>
      {cat?.description && <p className="text-charcoal/70 mt-2 max-w-2xl">{cat.description}</p>}
      <div className="mt-8">
        {!data ? <CardGridSkeleton /> : data.listings.length === 0 ? <EmptyState title="Nothing here yet" message="No approved listings in this category right now. Check back soon — new items are moderated daily." action={<Link href="/browse" className="mt-5 inline-flex rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">Browse all listings</Link>} />
          : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">{data.listings.map((l) => <ListingCard key={l._id} listing={l} />)}</div>}
      </div>
    </div>
  );
}
