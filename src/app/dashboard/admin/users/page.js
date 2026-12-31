"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import { ConfirmButton } from "@/components/Dashboard";
import { Spinner, badgeCls, btnGhost, inputCls } from "@/components/ui";
import { fmtDate } from "@/lib/format";

export default function AdminUsers() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [selected, setSelected] = useState(null);
  const [orders, setOrders] = useState([]);
  const load = useCallback(() => apiFetch(`/api/users${qs({ search, role, limit: 50 })}`, { auth: true }).then(setData).catch((e) => toast.error(e.message)), [search, role]);
  useEffect(() => { load(); }, [load]);

  async function act(id, action, label) {
    try { await apiFetch(`/api/users/${id}/${action}`, { auth: true, method: "PATCH" }); toast.success(label); load(); }
    catch (e) { toast.error(e.message); }
  }
  async function viewUser(u) {
    setSelected(u);
    const d = await apiFetch("/api/orders/admin?limit=100", { auth: true }).catch(() => ({ orders: [] }));
    setOrders((d.orders || []).filter((o) => String(o.buyerId) === String(u._id) || String(o.sellerId) === String(u._id)));
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-6">Manage Users</h1>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sage-dark" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…" className={`${inputCls} pl-9`} /></div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-lg border border-sage-dark/30 bg-white px-3 py-2.5 text-sm"><option value="">All roles</option><option value="user">Buyers</option><option value="seller">Sellers</option><option value="admin">Admins</option></select>
      </div>
      {!data ? <Spinner label="Loading users…" /> : (
        <div className="bg-white border border-sage rounded-xl overflow-x-auto card-shadow">
          <table className="w-full text-sm min-w-[760px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-charcoal/55 border-b border-sage">{["User", "Role", "Seller status", "Joined", "State", "Actions"].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
            <tbody>{data.users.map((u) => (
              <tr key={u._id} className="border-b border-sage/60 last:border-0 hover:bg-ivory">
                <td className="px-4 py-3"><span className="flex items-center gap-2.5">{u.profileImage || u.image ? <img src={u.profileImage || u.image} alt="" className="w-9 h-9 rounded-full object-cover border border-sage" /> : <span className="w-9 h-9 rounded-full bg-forest text-white flex items-center justify-center text-xs font-bold">{(u.name || "?")[0]}</span>}<span><span className="font-semibold block">{u.name}</span><span className="text-xs text-charcoal/55">{u.email}</span></span></span></td>
                <td className="px-4 py-3 capitalize font-medium">{u.role}</td>
                <td className="px-4 py-3">{u.sellerStatus ? <span className={badgeCls(u.sellerStatus)}>{u.sellerStatus}</span> : "—"}</td>
                <td className="px-4 py-3 text-charcoal/65">{fmtDate(u.createdAt)}</td>
                <td className="px-4 py-3">{u.isBanned ? <span className={badgeCls("rejected")}>Banned</span> : <span className={badgeCls("approved")}>Active</span>}</td>
                <td className="px-4 py-3"><span className="flex flex-wrap gap-1.5">
                  <button onClick={() => viewUser(u)} className={`${btnGhost} !px-3 !py-1.5 !text-xs`}>Details</button>
                  {u.role === "admin" ? <span className="text-xs text-charcoal/45 py-1.5">protected</span> : <>
                    {u.isBanned ? <button onClick={() => act(u._id, "unban", "User unbanned")} className="rounded-lg bg-sage text-forest font-semibold px-3 py-1.5 text-xs">Unban</button>
                      : <ConfirmButton confirmText={`Ban ${u.email}? They will lose access to marketplace operations.`} onConfirm={() => act(u._id, "ban", "User banned")} className="rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold px-3 py-1.5 text-xs">Ban</ConfirmButton>}
                    {u.role === "user" && <button onClick={() => act(u._id, "promote-seller", "Promoted to approved seller")} className="rounded-lg bg-forest text-white font-semibold px-3 py-1.5 text-xs">Promote to seller</button>}
                    {u.role === "seller" && <ConfirmButton confirmText={`Demote ${u.email} to a user? Seller access will be removed and their listings hidden from buyers; listing and order records will be kept.`} onConfirm={() => act(u._id, "demote-seller", "Seller demoted to user")} className="rounded-lg bg-sage text-forest font-semibold px-3 py-1.5 text-xs">Demote to user</ConfirmButton>}
                  </>}
                </span></td>
              </tr>
            ))}</tbody>
          </table>
          {data.users.length === 0 && <p className="p-8 text-center text-sm text-charcoal/60">No users match.</p>}
        </div>
      )}
      {selected && (
        <div className="fixed inset-0 z-[60] bg-charcoal/50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-xl font-semibold text-forest">{selected.name}</h3>
            <p className="text-sm text-charcoal/65 mt-1">{selected.email} · {selected.role}{selected.sellerStatus ? ` · ${selected.sellerStatus}` : ""}</p>
            <p className="text-sm mt-3">{selected.businessName && <><strong>Business:</strong> {selected.businessName}<br /></>}{selected.phone && <><strong>Phone:</strong> {selected.phone}<br /></>}{selected.address && <><strong>Address:</strong> {selected.address}<br /></>}</p>
            <h4 className="font-bold text-forest text-sm mt-5 mb-2">Related orders ({orders.length})</h4>
            {orders.length === 0 ? <p className="text-sm text-charcoal/60">None.</p> : orders.map((o) => <p key={o._id} className="text-sm border-b border-sage/60 py-2">#{String(o._id).slice(-8)} · {o.listing?.title || "Item"} · <span className="capitalize">{o.status}</span> / <span className="capitalize">{o.paymentStatus}</span></p>)}
            <button onClick={() => setSelected(null)} className="mt-5 rounded-lg bg-forest text-white font-semibold px-4 py-2 text-sm">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
