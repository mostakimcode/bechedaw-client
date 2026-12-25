"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Star, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ConfirmButton } from "@/components/Dashboard";
import { Spinner } from "@/components/ui";
import { fmtDate } from "@/lib/format";
export default function AdminReviews() {
  const [data, setData] = useState(null);
  const load = useCallback(() => apiFetch("/api/reviews/admin?limit=50", { auth: true }).then(setData).catch((e) => toast.error(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function remove(id) { await apiFetch(`/api/reviews/${id}`, { auth: true, method: "DELETE" }); toast.success("Review removed"); load(); }
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-2">Manage Reviews</h1>
      <p className="text-sm text-charcoal/65 mb-6">Remove abusive or fraudulent reviews. Confirmed orders keep exactly one review each.</p>
      {!data ? <Spinner label="Loading reviews…" /> : data.reviews.length === 0 ? <p className="bg-white border border-sage rounded-xl p-8 text-center text-sm text-charcoal/65">No reviews yet.</p> : (
        <div className="space-y-3">{data.reviews.map((r) => (
          <div key={r._id} className="bg-white border border-sage rounded-xl p-4 flex gap-4">
            <div className="flex-1 min-w-0">
              <p className="flex items-center gap-2"><span className="flex text-ember">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}</span><span className="font-bold text-sm text-forest">{r.reviewer?.name || "Buyer"}</span><span className="text-xs text-charcoal/50">{fmtDate(r.createdAt)}</span></p>
              <p className="text-sm text-charcoal/75 mt-1.5">“{r.comment}”</p>
              <p className="text-xs text-charcoal/55 mt-1">on {r.listing?.title || "an order"}</p>
            </div>
            <ConfirmButton confirmText="Remove this review permanently?" onConfirm={() => remove(r._id)} className="self-start rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 shrink-0"><Trash2 size={15} /></ConfirmButton>
          </div>
        ))}</div>
      )}
    </div>
  );
}
