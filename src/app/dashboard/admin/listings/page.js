"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Search, Star, Trash2 } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import { ConfirmButton } from "@/components/Dashboard";
import { Spinner, badgeCls, inputCls } from "@/components/ui";
import { usd, fmtDate } from "@/lib/format";

export default function AdminListings() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const load = useCallback(() => apiFetch(`/api/listings/admin${qs({ search, status: statusFilter, sort, page, limit: 15 })}`, { auth: true }).then(setData).catch((e) => toast.error(e.message)), [search, statusFilter, sort, page]);
  useEffect(() => { load(); }, [load]);

  async function setStatus(id, s) {
    try { await apiFetch(`/api/listings/${id}/status`, { auth: true, method: "PATCH", body: { status: s } }); toast.success(`Listing ${s}`); load(); }
    catch (e) { toast.error(e.message); }
  }
  async function toggleFeature(l) {
    try { await apiFetch(`/api/listings/${l._id}/feature`, { auth: true, method: "PATCH", body: { isFeatured: !l.isFeatured } }); toast.success(l.isFeatured ? "Removed from featured" : "Featured"); load(); }
    catch (e) { toast.error(e.message); }
  }
  async function remove(id) {
    try { await apiFetch(`/api/listings/${id}`, { auth: true, method: "DELETE" }); toast.success("Listing removed"); load(); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-6">Manage Listings</h1>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sage-dark" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search listings…" className={`${inputCls} pl-9`} /></div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="rounded-lg border border-sage-dark/30 bg-white px-3 py-2.5 text-sm"><option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved / Active</option><option value="rejected">Rejected</option><option value="sold">Sold</option></select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-sage-dark/30 bg-white px-3 py-2.5 text-sm"><option value="newest">Newest</option><option value="priceAsc">Price ↑</option><option value="priceDesc">Price ↓</option><option value="popular">Most viewed</option></select>
      </div>
      {!data ? <Spinner label="Loading listings…" /> : (
        <div className="bg-white border border-sage rounded-xl overflow-x-auto card-shadow">
          <table className="w-full text-sm min-w-[820px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-charcoal/55 border-b border-sage">{["Listing", "Seller", "Price", "Status", "Views", "Created", "Actions"].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
            <tbody>{data.listings.map((l) => (
              <tr key={l._id} className="border-b border-sage/60 last:border-0 hover:bg-ivory">
                <td className="px-4 py-3"><span className="flex items-center gap-3"><img src={l.images?.[0]} alt="" className="w-11 h-11 rounded-lg object-cover border border-sage bg-sage" /><Link href={`/listings/${l._id}`} className="font-medium hover:text-ember line-clamp-1 max-w-[220px]">{l.title}</Link></span></td>
                <td className="px-4 py-3">{l.seller?.businessName || l.seller?.name || "—"}</td>
                <td className="px-4 py-3 font-semibold">{usd(l.price)}</td>
                <td className="px-4 py-3"><span className={badgeCls(l.status)}>{l.status === "approved" ? "Active" : l.status}</span>{l.isFeatured && <span className="ml-1.5 text-[10px] font-bold bg-ember text-white rounded-full px-1.5 py-0.5">FEATURED</span>}</td>
                <td className="px-4 py-3">{l.views}</td>
                <td className="px-4 py-3 text-charcoal/65">{fmtDate(l.createdAt)}</td>
                <td className="px-4 py-3"><span className="flex flex-wrap gap-1.5">
                  {l.status !== "approved" && l.status !== "sold" && <button onClick={() => setStatus(l._id, "approved")} className="rounded-lg bg-forest text-white font-semibold px-2.5 py-1.5 text-xs">Approve</button>}
                  {l.status !== "rejected" && l.status !== "sold" && <button onClick={() => setStatus(l._id, "rejected")} className="rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold px-2.5 py-1.5 text-xs">Reject</button>}
                  <button onClick={() => toggleFeature(l)} className={`rounded-lg border font-semibold px-2.5 py-1.5 text-xs inline-flex items-center gap-1 ${l.isFeatured ? "bg-ember text-white border-ember" : "border-sage hover:border-forest text-forest"}`}><Star size={12} fill={l.isFeatured ? "currentColor" : "none"} />{l.isFeatured ? "Unfeature" : "Feature"}</button>
                  <ConfirmButton
                    confirmText={l.status === "sold"
                      ? "Remove this sold listing record? Its order, payment, and review history will remain, but the listing details will no longer appear in that history."
                      : "Remove this listing permanently? Historical orders are kept."}
                    onConfirm={() => remove(l._id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  ><Trash2 size={14} /> Delete</ConfirmButton>
                </span></td>
              </tr>
            ))}</tbody>
          </table>
          {data.listings.length === 0 && <p className="p-8 text-center text-sm text-charcoal/60">No listings match.</p>}
          {data.totalPages > 1 && <div className="flex justify-center gap-2 py-4"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-sage px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><span className="py-2 text-sm font-semibold">Page {page}/{data.totalPages}</span><button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-sage px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div>}
        </div>
      )}
    </div>
  );
}
