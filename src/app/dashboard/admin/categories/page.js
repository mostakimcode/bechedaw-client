"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Pencil, Trash2, Plus } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ConfirmButton } from "@/components/Dashboard";
import { Spinner, inputCls, labelCls } from "@/components/ui";

const blank = { name: "", description: "", image: "", isActive: true };
export default function AdminCategories() {
  const [cats, setCats] = useState(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { apiFetch("/api/categories").then(setCats).catch(() => setCats([])); }, []);

  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      if (editing) { await apiFetch(`/api/categories/${editing}`, { auth: true, method: "PATCH", body: form }); toast.success("Category updated"); }
      else { await apiFetch("/api/categories", { auth: true, method: "POST", body: form }); toast.success("Category created"); }
      setForm(blank); setEditing(null);
      setCats(await apiFetch("/api/categories").catch(() => cats));
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  async function remove(id) {
    try { await apiFetch(`/api/categories/${id}`, { auth: true, method: "DELETE" }); toast.success("Category deleted"); setCats(await apiFetch("/api/categories")); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-forest mb-6">Manage Categories</h1>
      <form onSubmit={submit} className="bg-white border border-sage rounded-2xl p-6 card-shadow mb-6">
        <h2 className="font-display text-lg font-semibold text-forest mb-4 flex items-center gap-2"><Plus size={18} /> {editing ? "Edit category" : "New category"}</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={labelCls}>Name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Image URL</label><input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls} placeholder="https://…" /></div>
        </div>
        <div className="mt-4"><label className={labelCls}>Description</label><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></div>
        <label className="flex items-center gap-2 mt-4 text-sm font-semibold text-forest"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active (visible to sellers & buyers)</label>
        <div className="flex gap-3 mt-5">
          <button disabled={busy} className="rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm hover:bg-forest-deep disabled:opacity-60 inline-flex items-center gap-2">{busy && <Loader2 className="animate-spin" size={15} />}{editing ? "Save changes" : "Create category"}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm(blank); }} className="rounded-lg border border-sage-dark/40 font-semibold px-5 py-2.5 text-sm text-forest">Cancel edit</button>}
        </div>
      </form>
      {!cats ? <Spinner label="Loading categories…" /> : (
        <div className="bg-white border border-sage rounded-xl overflow-x-auto card-shadow">
          <table className="w-full text-sm min-w-[560px]"><thead><tr className="text-left text-xs uppercase tracking-wide text-charcoal/55 border-b border-sage">{["Category", "Description", "Active listings", "Status", ""].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
            <tbody>{cats.map((c) => (
              <tr key={c._id} className="border-b border-sage/60 last:border-0 hover:bg-ivory">
                <td className="px-4 py-3"><span className="flex items-center gap-3">{c.image ? <img src={c.image} alt="" className="w-10 h-10 rounded-lg object-cover border border-sage" /> : null}<span className="font-semibold">{c.name}</span></span></td>
                <td className="px-4 py-3 text-charcoal/70 max-w-[260px] truncate">{c.description || "—"}</td>
                <td className="px-4 py-3">{c.listingCount}</td>
                <td className="px-4 py-3">{c.isActive === false ? <span className="text-xs font-bold text-red-600">Inactive</span> : <span className="text-xs font-bold text-forest">Active</span>}</td>
                <td className="px-4 py-3"><span className="flex gap-1.5 justify-end">
                  <button onClick={() => { setEditing(c._id); setForm({ name: c.name, description: c.description || "", image: c.image || "", isActive: c.isActive !== false }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-lg border border-sage p-2 text-forest hover:border-forest" aria-label="Edit category"><Pencil size={14} /></button>
                  <ConfirmButton confirmText="Delete this category? It can only be deleted when no listings use it." onConfirm={() => remove(c._id)} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"><Trash2 size={14} /></ConfirmButton>
                </span></td>
              </tr>
            ))}</tbody></table>
        </div>
      )}
    </div>
  );
}
