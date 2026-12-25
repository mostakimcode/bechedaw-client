"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import ImageUploadField from "./ImageUploadField";
import { inputCls, labelCls, btnEmber, btnGhost } from "./ui";
import { CONDITION_LABELS } from "@/lib/format";

export default function ListingForm({ initial = null }) {
  const router = useRouter();
  const [cats, setCats] = useState([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: initial?.title || "", description: initial?.description || "", price: initial?.price || "",
    categoryId: initial?.categoryId || "", condition: initial?.condition || "used", location: initial?.location || "",
  });
  const [images, setImages] = useState(initial?.images || []);
  useEffect(() => { apiFetch("/api/categories").then(setCats).catch(() => {}); }, []);

  async function submit(e) {
    e.preventDefault();
    if (!images.length) return toast.error("Add at least one product image");
    setBusy(true);
    const body = { ...form, price: Number(form.price), images };
    try {
      if (initial) { await apiFetch(`/api/listings/${initial._id}`, { auth: true, method: "PATCH", body }); toast.success("Listing updated"); }
      else { await apiFetch("/api/listings", { auth: true, method: "POST", body }); toast.success("Listing submitted — it will go live after moderation"); }
      router.push("/dashboard/seller/listings");
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="bg-white border border-sage rounded-2xl p-6 card-shadow space-y-4 max-w-3xl">
      <div><label className={labelCls}>Title *</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} placeholder="e.g. iPhone 12 · 128GB · battery 89%" /></div>
      <div><label className={labelCls}>Description *</label><textarea required rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} placeholder="Condition details, what's included, reason for selling…" /></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={labelCls}>Category *</label><select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className={inputCls}><option value="">Select a category</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
        <div><label className={labelCls}>Condition *</label><select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className={inputCls}>{Object.entries(CONDITION_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div><label className={labelCls}>Price (USD) *</label><input required type="number" min="0.50" max="999999.99" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputCls} placeholder="250.00" /></div>
        <div><label className={labelCls}>Location *</label><input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} placeholder="e.g. Mirpur, Dhaka" /></div>
      </div>
      <div><label className={labelCls}>Product images *</label><ImageUploadField images={images} onChange={setImages} /></div>
      <div className="flex gap-3 pt-1">
        <button disabled={busy} className={btnEmber}>{busy ? <><Loader2 className="animate-spin" size={16} /> {initial ? "Saving…" : "Submitting…"}</> : initial ? "Save changes" : "Submit for moderation"}</button>
        <button type="button" onClick={() => router.back()} className={btnGhost}>Cancel</button>
      </div>
      <p className="text-xs text-charcoal/55">New listings always start as <strong>pending</strong>. An admin approves them before buyers can see them.</p>
    </form>
  );
}
