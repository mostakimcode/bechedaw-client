"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, Recycle } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/dashboard";
import { RedirectAuthenticatedUser } from "@/components/Dashboard";
import { inputCls, labelCls, btnPrimary } from "@/components/ui";

function GoogleIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" /><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3a7.3 7.3 0 0 1-10.4-3.7H1.5v3.1A12 12 0 0 0 12 24Z" /><path fill="#FBBC05" d="M5.6 14.4a7.2 7.2 0 0 1 0-4.8V6.5H1.5a12 12 0 0 0 0 11l4.1-3.1Z" /><path fill="#EA4335" d="M12 4.9c1.8 0 3 .8 3.7 1.4l3.3-3.2A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.5 6.5l4.1 3.1C6.6 7 9 4.9 12 4.9Z" /></svg>;
}

export function GoogleButton({ next }) {
  return (
    <button type="button" onClick={() => signIn.social({ provider: "google", callbackURL: next || "/dashboard/user" })} className="w-full flex items-center justify-center gap-3 rounded-lg border border-sage-dark/30 bg-white font-semibold text-sm py-2.5 hover:border-forest transition">
      <GoogleIcon /> Continue with Google
    </button>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "";
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const result = await signIn.email({ email: form.email.trim().toLowerCase(), password: form.password });
      if (result?.error) {
        toast.error(result.error.message || "Login failed. Check your email and password.");
        return;
      }
      if (!result?.data) {
        toast.error("Login could not be completed. Please try again.");
        return;
      }
      toast.success("Welcome back to Bechedaw");
      const loggedInUser = result.data.user || result.data;
      const defaultDashboard = dashboardPath(loggedInUser);
      router.push(next || defaultDashboard);
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Unable to reach the login service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-sage rounded-2xl p-8 card-shadow">
        <span className="inline-flex bg-forest text-white rounded-lg p-2.5"><Recycle size={20} /></span>
        <h1 className="font-display text-3xl font-semibold text-forest mt-4">Welcome back</h1>
        <p className="text-sm text-charcoal/65 mt-1.5">Log in to buy, sell and track your orders.</p>
        <div className="mt-6"><GoogleButton next={next} /></div>
        <div className="flex items-center gap-3 my-5"><span className="flex-1 h-px bg-sage" /><span className="text-xs font-bold text-charcoal/40">OR</span><span className="flex-1 h-px bg-sage" /></div>
        <form onSubmit={submit} className="space-y-4">
          <div><label className={labelCls}>Email</label><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} placeholder="you@example.com" /></div>
          <div><label className={labelCls}>Password</label><input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} placeholder="••••••" /></div>
          <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? <><Loader2 className="animate-spin" size={17} /> Logging in…</> : "Login"}</button>
        </form>
        <p className="text-sm text-center text-charcoal/65 mt-6">New to Bechedaw? <Link href="/register" className="font-bold text-forest hover:text-ember">Create an account</Link></p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><RedirectAuthenticatedUser><LoginInner /></RedirectAuthenticatedUser></Suspense>;
}
