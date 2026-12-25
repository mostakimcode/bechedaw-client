"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Spinner } from "@/components/ui";
import { fmtDate } from "@/lib/format";
export default function MyReviews() {
  const [reviews, setReviews] = useState(null);
  useEffect(() => { apiFetch("/api/reviews/mine", { auth: true }).then(setReviews).catch(() => setReviews([])); }, []);
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-2">My Reviews</h1>
      <p className="text-sm text-charcoal/65 mb-6">Reviews you have written after receiving orders. One review per delivered order.</p>
      {!reviews ? <Spinner /> : reviews.length === 0 ? <p className="bg-white border border-sage rounded-xl p-8 text-center text-sm text-charcoal/65">No reviews yet.</p> : (
        <div className="grid sm:grid-cols-2 gap-4">{reviews.map((r) => (
          <div key={r._id} className="bg-white border border-sage rounded-xl p-5">
            <p className="flex text-ember">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</p>
            <p className="text-sm mt-2.5 text-charcoal/80 leading-relaxed">“{r.comment}”</p>
            <p className="text-xs text-charcoal/55 mt-3">{r.listing?.title || "Order"} · {fmtDate(r.createdAt)}</p>
          </div>))}</div>
      )}
    </div>
  );
}
