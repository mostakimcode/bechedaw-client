"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, Recycle, ShoppingBag, Store } from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { RedirectAuthenticatedUser } from "@/components/Dashboard";
import { GoogleButton } from "@/app/login/page";
import { inputCls, labelCls, btnPrimary } from "@/components/ui";

export const passwordValid = (p) => p.length >= 6 && /[A-Z]/.test(p) && /[a-z]/.test(p);

function RegisterInner() {
  const router = useRouter();
  const params = useSearchParams();
  const intent = params.get("intent") === "sell" ? "sell" : "buy";
  const [mode, setMode] = useState(intent);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!passwordValid(form.password)) { setPwMsg("Password needs 6+ characters with at least one uppercase and one lowercase letter."); return; }
    setPwMsg("");
    setBusy(true);
    try {
      const role = mode === "sell" ? "seller" : "user";
      const result = await signUp.email({
        name: form.name.trim(), email: form.email.trim().toLowerCase(), password: form.password,
        role, sellerStatus: mode === "sell" ? "pending" : undefined, phone: form.phone.trim(),
        businessName: "", businessDescription: "",
      });
      if (result?.error) {
        toast.error(result.error.message || "Registration failed");
        return;
      }
      if (!result?.data) {
        toast.error("Account could not be created. Please try again.");
        return;
      }
      toast.success(mode === "sell" ? "Account created — your seller application is pending admin approval" : "Account created — welcome to Bechedaw");
      router.push(mode === "sell" ? "/dashboard/user/become-seller" : "/dashboard/user");
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Unable to reach the account service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-sage rounded-2xl p-8 card-shadow">
        <span className="inline-flex bg-forest text-white rounded-lg p-2.5"><Recycle size={20} /></span>
        <h1 className="font-display text-3xl font-semibold text-forest mt-4">Join Bechedaw</h1>
        <p className="text-sm text-charcoal/65 mt-1.5">Give good things another life — as a buyer, a seller, or both.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
          <button type="button" onClick={() => setMode("buy")} className={`rounded-xl border-2 p-4 text-left transition ${mode === "buy" ? "border-forest bg-sage/50" : "border-sage hover:border-sage-dark"}`}>
            <ShoppingBag size={20} className="text-forest" /><span className="block font-bold text-forest mt-2 text-sm">I want to Buy</span><span className="block text-xs text-charcoal/60 mt-0.5">Instant access, no approval needed</span>
          </button>
          <button type="button" onClick={() => setMode("sell")} className={`rounded-xl border-2 p-4 text-left transition ${mode === "sell" ? "border-forest bg-sage/50" : "border-sage hover:border-sage-dark"}`}>
            <Store size={20} className="text-forest" /><span className="block font-bold text-forest mt-2 text-sm">I want to Sell</span><span className="block text-xs text-charcoal/60 mt-0.5">Pending verification, then list freely</span>
          </button>
        </div>

        <div className="mt-5"><GoogleButton next="/dashboard/user" /></div>
        <p className="text-[11px] text-charcoal/50 mt-2 text-center">Google accounts start as buyers — you can apply to sell later from your dashboard.</p>
        <div className="flex items-center gap-3 my-5"><span className="flex-1 h-px bg-sage" /><span className="text-xs font-bold text-charcoal/40">OR</span><span className="flex-1 h-px bg-sage" /></div>

        <form onSubmit={submit} className="space-y-4">
          <div><label className={labelCls}>Full name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="Your name" /></div>
          <div><label className={labelCls}>Email *</label><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} placeholder="you@example.com" /></div>
          <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} placeholder="01XXXXXXXXX" /></div>
          <div><label className={labelCls}>Password *</label><input required type="password" value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); setPwMsg(e.target.value && !passwordValid(e.target.value) ? "Use 6+ characters with one uppercase and one lowercase letter." : ""); }} className={inputCls} placeholder="At least 6 characters" />{pwMsg && <p className="text-xs text-red-600 mt-1.5 font-medium">{pwMsg}</p>}</div>
          {mode === "sell" && <p className="text-xs bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-3 py-2.5">Seller accounts start as <strong>pending</strong>. You can log in right away and complete your business application, but listings unlock after admin approval.</p>}
          <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? <><Loader2 className="animate-spin" size={17} /> Creating account…</> : mode === "sell" ? "Create seller account" : "Create buyer account"}</button>
        </form>
        <p className="text-sm text-center text-charcoal/65 mt-6">Already have an account? <Link href="/login" className="font-bold text-forest hover:text-ember">Login</Link></p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return <Suspense><RedirectAuthenticatedUser><RegisterInner /></RedirectAuthenticatedUser></Suspense>;
}
