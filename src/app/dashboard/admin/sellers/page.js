"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { ConfirmButton } from "@/components/Dashboard";
import { Spinner, badgeCls, btnGhost } from "@/components/ui";
import { fmtDate } from "@/lib/format";

export default function AdminSellers() {
  const [tab, setTab] = useState("applications");
  const [apps, setApps] = useState(null);
  const [sellers, setSellers] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [sellerListings, setSellerListings] = useState({});

  const loadApps = useCallback(() => apiFetch(`/api/seller-applications?status=${statusFilter}&limit=50`, { auth: true }).then(setApps).catch((e) => toast.error(e.message)), [statusFilter]);
  const loadSellers = useCallback(() => apiFetch("/api/users?role=seller&limit=50", { auth: true }).then(setSellers).catch(() => setSellers({ users: [] })), []);
  useEffect(() => { loadApps(); }, [loadApps]);
  useEffect(() => { loadSellers(); }, [loadSellers]);

  async function review(id, decision) {
    try { await apiFetch(`/api/seller-applications/${id}/review`, { auth: true, method: "PATCH", body: { decision } }); toast.success(`Application ${decision}`); loadApps(); loadSellers(); }
    catch (e) { toast.error(e.message); }
  }
  async function act(id, action, label) {
    try { await apiFetch(`/api/users/${id}/${action}`, { auth: true, method: "PATCH" }); toast.success(label); loadSellers(); }
    catch (e) { toast.error(e.message); }
  }
  async function viewListings(sellerId) {
    if (sellerListings[sellerId]) return setSellerListings({ ...sellerListings, [sellerId]: null });
    const d = await apiFetch(`/api/listings/admin?sellerId=${sellerId}&limit=20`, { auth: true }).catch(() => ({ listings: [] }));
    setSellerListings({ ...sellerListings, [sellerId]: d.listings });
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-5">Manage Sellers</h1>
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab("applications")} className={`rounded-full px-5 py-2 text-sm font-bold border ${tab === "applications" ? "bg-forest text-white border-forest" : "bg-white border-sage"}`}>Applications</button>
        <button onClick={() => setTab("sellers")} className={`rounded-full px-5 py-2 text-sm font-bold border ${tab === "sellers" ? "bg-forest text-white border-forest" : "bg-white border-sage"}`}>Sellers</button>
      </div>

      {tab === "applications" && (
        <>
          <div className="flex gap-2 mb-4 flex-wrap">{["", "pending", "approved", "rejected"].map((s) => <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-full px-4 py-1.5 text-sm font-semibold border ${statusFilter === s ? "bg-ember text-white border-ember" : "bg-white border-sage"}`}>{s || "All"}</button>)}</div>
          {!apps ? <Spinner label="Loading applications…" /> : apps.applications.length === 0 ? <p className="bg-white border border-sage rounded-xl p-8 text-center text-sm text-charcoal/65">No applications in this state.</p> : (
            <div className="space-y-4">{apps.applications.map((a) => (
              <div key={a._id} className="bg-white border border-sage rounded-2xl p-5 card-shadow">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="font-bold text-forest">{a.businessName}</p><p className="text-sm text-charcoal/60">{a.user?.name} · {a.user?.email}</p></div>
                  <span className={badgeCls(a.status)}>{a.status}</span>
                </div>
                <p className="text-sm text-charcoal/70 mt-2">{a.businessDescription}</p>
                <p className="text-xs text-charcoal/50 mt-2">Applied {fmtDate(a.createdAt)}{a.reviewedAt ? ` · reviewed ${fmtDate(a.reviewedAt)}` : ""}</p>
                <div className="flex flex-wrap gap-2 mt-3 items-center">
                  <a href={a.nidOrDocument} target="_blank" rel="noreferrer" className="text-sm font-bold text-forest underline underline-offset-2">View NID/document</a>
                  {a.status === "pending" && <>
                    <ConfirmButton confirmText="Approve this seller? They will be promoted to role=seller with approved status." onConfirm={() => review(a._id, "approved")} className="rounded-lg bg-forest text-white font-semibold px-4 py-2 text-sm">Approve</ConfirmButton>
                    <ConfirmButton confirmText="Reject this application? The applicant stays a buyer and can re-apply." onConfirm={() => review(a._id, "rejected")} className="rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold px-4 py-2 text-sm">Reject</ConfirmButton>
                  </>}
                </div>
              </div>
            ))}</div>
          )}
        </>
      )}

      {tab === "sellers" && (
        !sellers ? <Spinner label="Loading sellers…" /> : sellers.users.length === 0 ? <p className="bg-white border border-sage rounded-xl p-8 text-center text-sm text-charcoal/65">No seller accounts yet.</p> : (
          <div className="space-y-3">{sellers.users.map((s) => (
            <div key={s._id} className="bg-white border border-sage rounded-xl p-4">
              <div className="flex flex-wrap items-center gap-3 justify-between">
                <div className="flex items-center gap-3">
                  {s.profileImage || s.image ? <img src={s.profileImage || s.image} alt="" className="w-10 h-10 rounded-full object-cover border border-sage" /> : <span className="w-10 h-10 rounded-full bg-forest text-white flex items-center justify-center font-bold text-sm">{(s.name || "?")[0]}</span>}
                  <span><span className="font-semibold block text-sm">{s.businessName || s.name}</span><span className="text-xs text-charcoal/55">{s.email}</span></span>
                  <span className={badgeCls(s.sellerStatus || "pending")}>{s.sellerStatus}</span>
                  {s.isBanned && <span className={badgeCls("rejected")}>Banned</span>}
                </div>
                <span className="flex gap-1.5 flex-wrap">
                  <button onClick={() => viewListings(s._id)} className={`${btnGhost} !px-3 !py-1.5 !text-xs`}>Listings</button>
                  {s.isBanned ? <button onClick={() => act(s._id, "unban", "Seller unbanned")} className="rounded-lg bg-sage text-forest font-semibold px-3 py-1.5 text-xs">Unban</button>
                    : <ConfirmButton confirmText="Suspend/ban this seller? Their listings disappear from public search." onConfirm={() => act(s._id, "ban", "Seller banned")} className="rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold px-3 py-1.5 text-xs">Ban seller</ConfirmButton>}
                </span>
              </div>
              {sellerListings[s._id] && (
                <div className="mt-3 border-t border-sage pt-3 space-y-1.5 text-sm">
                  {sellerListings[s._id].length === 0 ? <p className="text-charcoal/60">No listings.</p> : sellerListings[s._id].map((l) => <p key={l._id}><Link href={`/listings/${l._id}`} className="font-medium hover:text-ember">{l.title}</Link> <span className={badgeCls(l.status)}>{l.status}</span> <span className="text-charcoal/55">· {l.views} views</span></p>)}
                </div>
              )}
            </div>
          ))}</div>
        )
      )}
    </div>
  );
}
