"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, Phone, MapPin, Send, Loader2 } from "lucide-react";
import { inputCls, labelCls, btnEmber } from "@/components/ui";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    setBusy(false);
    toast.success("Thanks — we usually reply within one business day.");
    setForm({ name: "", email: "", subject: "", message: "" });
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-[1fr_1.2fr] gap-10">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] uppercase text-ember">Contact us</p>
        <h1 className="font-display text-4xl font-semibold text-forest mt-2">We reply like neighbours.</h1>
        <p className="mt-4 text-charcoal/70 leading-relaxed">Questions about an order, a listing, or becoming a verified seller? Send a message and a real person from the Bechedaw team will get back to you.</p>
        <ul className="mt-8 space-y-4 text-charcoal/80">
          <li className="flex gap-3"><span className="bg-sage rounded-lg p-2.5 text-forest h-fit"><MapPin size={18} /></span><span><strong className="text-forest block">Office</strong>House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</span></li>
          <li className="flex gap-3"><span className="bg-sage rounded-lg p-2.5 text-forest h-fit"><Mail size={18} /></span><span><strong className="text-forest block">Email</strong>hello@bechedaw.com · support@bechedaw.com</span></li>
          <li className="flex gap-3"><span className="bg-sage rounded-lg p-2.5 text-forest h-fit"><Phone size={18} /></span><span><strong className="text-forest block">Phone</strong>+880 1700-000000 (Sun–Thu, 10am–6pm)</span></li>
        </ul>
      </div>
      <form onSubmit={submit} className="bg-white border border-sage rounded-2xl p-6 sm:p-8 card-shadow self-start">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={labelCls}>Your name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Email *</label><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></div>
        </div>
        <div className="mt-4"><label className={labelCls}>Subject</label><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={inputCls} placeholder="Order help, seller verification…" /></div>
        <div className="mt-4"><label className={labelCls}>Message *</label><textarea required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputCls} /></div>
        <button disabled={busy} className={`${btnEmber} mt-6`}>{busy ? <><Loader2 className="animate-spin" size={17} /> Sending…</> : <><Send size={16} /> Send message</>}</button>
      </form>
    </div>
  );
}
