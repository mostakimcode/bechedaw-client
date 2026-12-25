"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";

function Inner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [state, setState] = useState("verifying");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    (async () => {
      if (!sessionId) { setState("failed"); setDetail("Missing Stripe session id."); return; }
      try {
        const data = await apiFetch("/api/payments/verify", { auth: true, method: "POST", body: { sessionId } });
        setState("done");
        setDetail(data.alreadyVerified ? "This payment was already verified." : `Transaction ${data.transactionId || ""} recorded.`);
        toast.success("Payment verified — order confirmed");
      } catch (e) { setState("failed"); setDetail(e.message); }
    })();
  }, [sessionId]);

  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      {state === "verifying" && <><Loader2 className="mx-auto animate-spin text-forest" size={52} /><h1 className="font-display text-3xl font-semibold text-forest mt-5">Verifying your payment…</h1><p className="mt-3 text-charcoal/70">We are confirming with Stripe on the server — please don&apos;t close this page.</p></>}
      {state === "done" && <><CheckCircle2 className="mx-auto text-forest" size={56} /><h1 className="font-display text-3xl font-semibold text-forest mt-5">Payment successful</h1><p className="mt-3 text-charcoal/70">{detail} The seller has been notified and your order is confirmed.</p><div className="mt-7 flex gap-3 justify-center"><Link href="/dashboard/user/orders" className="rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">View my orders</Link><Link href="/browse" className="rounded-lg border border-sage-dark/40 bg-white font-semibold px-5 py-2.5 text-sm text-forest">Continue browsing</Link></div></>}
      {state === "failed" && <><XCircle className="mx-auto text-red-500" size={56} /><h1 className="font-display text-3xl font-semibold text-forest mt-5">We couldn&apos;t verify that payment</h1><p className="mt-3 text-charcoal/70">{detail} Your order has <strong>not</strong> been marked paid. If money left your account, contact support with your order details.</p><Link href="/dashboard/user/orders" className="mt-7 inline-flex rounded-lg bg-forest text-white font-semibold px-5 py-2.5 text-sm">Check my orders</Link></>}
    </div>
  );
}
export default function PaymentSuccess() { return <Suspense><Inner /></Suspense>; }
