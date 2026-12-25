"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { PlusCircle, Pencil, Trash2, Eye, Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ConfirmButton } from "@/components/Dashboard";
import { Spinner, badgeCls } from "@/components/ui";
import { usd, fmtDate } from "@/lib/format";

export default function SellerListings() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("");
  const [promoting, setPromoting] = useState("");
  const load = useCallback(() => apiFetch("/api/listings/mine?limit=50", { auth: true }).then(setData).catch((e) => toast.error(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const rows = (data?.listings || []).filter((l) => !filter || l.status === filter);

  async function togglePromotion(listing) {
    setPromoting(listing._id);
    try {
      await apiFetch(`/api/listings/${listing._id}/promote`, { auth: true, method: "PATCH", body: { isFeatured: !listing.isFeatured } });
      toast.success(listing.isFeatured ? "Promotion removed" : "Listing promoted");
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setPromoting("");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="font-display text-3xl font-semibold text-forest">My Listings</h1>
        <Link href="/dashboard/seller/listings/create" className="inline-flex items-center gap-2 rounded-lg bg-ember text-white font-semibold px-4 py-2.5 text-sm hover:bg-ember-dark"><PlusCircle size={16} /> New listing</Link>
      </div>
      <div className="flex gap-2 mb-5 flex-wrap">
        {["", "approved", "pending", "sold", "rejected"].map((s) => <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-4 py-1.5 text-sm font-semibold border ${filter === s ? "bg-forest text-white border-forest" : "bg-white border-sage hover:border-forest"}`}>{s === "" ? "All" : s === "approved" ? "Active" : s}</button>)}
      </div>
      {!data ? <Spinner label="Loading your listings…" /> : rows.length === 0 ? (
        <p className="bg-white border border-sage rounded-xl p-8 text-center text-sm text-charcoal/65">No listings here yet. <Link href="/dashboard/seller/listings/create" className="font-bold text-forest">Create one</Link> — it goes live after moderation.</p>
      ) : (
        <div className="bg-white border border-sage rounded-xl overflow-x-auto card-shadow">
          <table className="w-full text-sm min-w-[720px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-charcoal/55 border-b border-sage">{["Listing", "Price", "Status", "Views", "Created", ""].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
            <tbody>{rows.map((l) => (
              <tr key={l._id} className="border-b border-sage/60 last:border-0 hover:bg-ivory">
                <td className="px-4 py-3"><span className="flex items-center gap-3"><img src={l.images?.[0]} alt="" className="w-11 h-11 rounded-lg object-cover border border-sage bg-sage" /><span className="font-medium line-clamp-1 max-w-[240px]">{l.title}</span></span></td>
                <td className="px-4 py-3 font-semibold">{usd(l.price)}</td>
                <td className="px-4 py-3"><span className={badgeCls(l.status)}>{l.status === "approved" ? "Active" : l.status}</span>{l.isFeatured && <span className="ml-1.5 inline-flex items-center gap-1 text-[10px] font-bold bg-ember text-white rounded-full px-1.5 py-0.5"><Star size={9} fill="currentColor" /> PROMOTED</span>}</td>
                <td className="px-4 py-3">{l.views}</td>
                <td className="px-4 py-3 text-charcoal/65">{fmtDate(l.createdAt)}</td>
                <td className="px-4 py-3"><span className="flex items-center gap-2 justify-end">
                  <Link href={`/listings/${l._id}`} className="rounded-lg border border-sage p-2 hover:border-forest text-forest" aria-label="View listing"><Eye size={15} /></Link>
                  <Link href={`/dashboard/seller/listings/${l._id}/edit`} className="rounded-lg border border-sage p-2 hover:border-forest text-forest" aria-label="Edit listing"><Pencil size={15} /></Link>
                  {l.status === "approved" && <button onClick={() => togglePromotion(l)} disabled={promoting === l._id} className={`rounded-lg border p-2 ${l.isFeatured ? "bg-ember text-white border-ember" : "border-sage text-forest hover:border-forest"}`} aria-label={l.isFeatured ? "Remove promotion" : "Promote listing"} title={l.isFeatured ? "Remove promotion" : "Promote listing"}><Star size={15} fill={l.isFeatured ? "currentColor" : "none"} /></button>}
                  <ConfirmButton confirmText="Delete this listing? Order history is preserved, but the listing will be removed from the marketplace." onConfirm={async () => { await apiFetch(`/api/listings/${l._id}`, { auth: true, method: "DELETE" }); toast.success("Listing deleted"); load(); }} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50" ><Trash2 size={15} /></ConfirmButton>
                </span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
