"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { BadgeCheck, Clock3, XCircle, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useMe } from "@/components/Dashboard";
import ImageUploadField from "@/components/ImageUploadField";
import { Spinner, badgeCls, btnPrimary, inputCls, labelCls } from "@/components/ui";
import { fmtDate } from "@/lib/format";

export default function BecomeSeller() {
  const { user } = useMe();
  const [apps, setApps] = useState(null);
  const [form, setForm] = useState({ businessName: "", businessDescription: "" });
  const [doc, setDoc] = useState([]);
  const [busy, setBusy] = useState(false);

  async function load() { setApps(await apiFetch("/api/seller-applications/mine", { auth: true }).catch(() => [])); }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch, state set after await
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  if (!user || apps === null) return <Spinner label="Loading seller application…" />;

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="bg-white border border-sage rounded-2xl p-8 text-center">
        <BadgeCheck className="mx-auto text-forest" size={48} />
        <h1 className="font-display text-3xl font-semibold text-forest mt-4">You are a verified seller</h1>
        <p className="text-charcoal/65 mt-2">{user.businessName} is approved to publish listings on Bechedaw.</p>
        <Link href="/dashboard/seller/listings/create" className="mt-6 inline-flex rounded-lg bg-ember text-white font-semibold px-6 py-3 text-sm hover:bg-ember-dark">Create your first listing</Link>
      </div>
    );
  }

  const latest = apps[0];
  const pending = latest?.status === "pending";

  async function submit(e) {
    e.preventDefault();
    if (!doc.length) return toast.error("Please upload your NID/document image");
    setBusy(true);
    try {
      await apiFetch("/api/seller-applications", { auth: true, method: "POST", body: { ...form, nidOrDocument: doc[0] } });
      toast.success("Seller application submitted for review");
      load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-forest">Become a Seller</h1>
      <p className="text-charcoal/65 mt-1.5">Tell us about your business and upload your NID or trade document. An admin reviews every application before seller tools unlock.</p>

      {user.role === "seller" && user.sellerStatus === "pending" && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <p className="font-bold text-amber-900">Your seller application is pending approval</p>
          <p className="text-sm text-amber-800 mt-1.5">Your buyer account is active. Complete and submit the details below; seller listings will unlock after an admin approves your application.</p>
        </div>
      )}

      {latest && (
        <div className="mt-6 bg-white border border-sage rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="font-bold text-forest">{latest.businessName}</p>
            <span className={badgeCls(latest.status)}>{latest.status}</span>
          </div>
          <p className="text-sm text-charcoal/65 mt-1.5">{latest.businessDescription}</p>
          <p className="text-xs text-charcoal/50 mt-2 flex items-center gap-1.5">
            {latest.status === "pending" ? <><Clock3 size={13} /> Submitted {fmtDate(latest.createdAt)} — awaiting review</> : latest.status === "approved" ? <><BadgeCheck size={13} /> Approved {fmtDate(latest.reviewedAt)}</> : <><XCircle size={13} /> Rejected {fmtDate(latest.reviewedAt)} — you may apply again below with updated details</>}
          </p>
        </div>
      )}

      {!pending && (
        <form onSubmit={submit} className="mt-6 bg-white border border-sage rounded-2xl p-6 card-shadow space-y-4">
          <div><label className={labelCls}>Business name *</label><input required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className={inputCls} placeholder="e.g. Rahman Electronics" /></div>
          <div><label className={labelCls}>Business description *</label><textarea required rows={4} value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} className={inputCls} placeholder="What do you sell, where from, since when?" /></div>
          <div><label className={labelCls}>NID / document image *</label><ImageUploadField images={doc} onChange={setDoc} multiple={false} label="Upload document" /></div>
          <button disabled={busy} className={btnPrimary}>{busy ? <><Loader2 className="animate-spin" size={16} /> Submitting…</> : "Submit application"}</button>
        </form>
      )}
    </div>
  );
}
