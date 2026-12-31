"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LayoutDashboard, Package, ShoppingBag, Heart, Star, Store, User, Bell, Tag, Users, Layers, CreditCard, MessageSquare, Home, LogOut, PlusCircle, Receipt, ArrowLeftRight } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { dashboardPath } from "@/lib/dashboard";
import { Spinner, badgeCls } from "./ui";
import { usd, fmtDate } from "@/lib/format";

export function useMe() {
  const { data: session, isPending } = useSession();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (isPending) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- session resolved logged-out
    if (!session) { setUser(null); setError(""); setLoading(false); return; }
    setLoading(true);
    setError("");
    apiFetch("/api/users/me", { auth: true })
      .then((u) => setUser(u))
      .catch((err) => { setUser(null); setError(err?.message || "Could not load your account."); })
      .finally(() => setLoading(false));
  }, [session, isPending, attempt]);
  return { session, user, loading, isPending, error, retry: () => setAttempt((value) => value + 1) };
}

/** Client-side gate: keeps users on refresh (waits for session), then enforces role. Backend re-checks everything. */
export function AuthGate({ children, roles, render }) {
  const { session, user, loading, error, retry } = useMe();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (loading) return;
    if (!session) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user && roles && !roles.includes(user.role)) router.replace("/unauthorized");
  }, [loading, session, user, roles, router, pathname]);
  if (loading || !session) return <Spinner label="Checking your session…" />;
  if (!user) return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <div className="bg-white border border-sage rounded-2xl p-8 card-shadow">
        <h1 className="font-display text-2xl font-semibold text-forest">We could not load your account</h1>
        <p className="text-sm text-charcoal/65 mt-2">{error || "Please check your connection and try again."}</p>
        <div className="flex justify-center gap-3 mt-5">
          <button type="button" onClick={retry} className="rounded-lg border border-forest px-5 py-2.5 text-sm font-bold text-forest">Try again</button>
          <button type="button" onClick={() => router.replace("/login")} className="rounded-lg bg-forest px-5 py-2.5 text-sm font-bold text-white">Login again</button>
        </div>
      </div>
    </div>
  );
  if (roles && !roles.includes(user.role)) return <Spinner label="Redirecting…" />;
  return render ? render(user) : children;
}

export function RedirectAuthenticatedUser({ children }) {
  const { session, user, loading, error, retry } = useMe();
  const router = useRouter();

  useEffect(() => {
    if (!loading && session && user) router.replace(dashboardPath(user));
  }, [loading, session, user, router]);

  if (loading || (session && user)) return <Spinner label={session ? "Redirecting to your dashboard…" : "Checking your session…"} />;
  if (session) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-sage rounded-2xl p-8 card-shadow">
          <h1 className="font-display text-2xl font-semibold text-forest">We could not confirm your account</h1>
          <p className="text-sm text-charcoal/65 mt-2">{error || "Please check your connection and try again."}</p>
          <button type="button" onClick={retry} className="mt-5 rounded-lg border border-forest px-5 py-2.5 text-sm font-bold text-forest">Try again</button>
        </div>
      </div>
    );
  }
  return children;
}

const NAVS = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
    { href: "/dashboard/user/notifications", label: "Notifications", icon: Bell },
    { href: "/dashboard/user/profile", label: "Profile", icon: User },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
    { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: Receipt },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ArrowLeftRight },
    { href: "/dashboard/seller/notifications", label: "Notifications", icon: Bell },
    { href: "/dashboard/seller/profile", label: "Profile", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: Store },
    { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tag },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquare },
  ],
};

const DRAFT_TTL = 60 * 60 * 1000;
const DRAFT_PREFIX = "bechedaw:dashboard-draft:";

function isDraftField(field) {
  if (!field || !["INPUT", "TEXTAREA", "SELECT"].includes(field.tagName) || field.disabled || field.readOnly) return false;
  return !["button", "submit", "reset", "image", "file", "hidden", "password"].includes(field.type);
}

function draftFieldBase(field, index) {
  return field.name || field.id || `field-${index}`;
}

function setNativeProperty(element, property, value) {
  let prototype = Object.getPrototypeOf(element);
  while (prototype) {
    const setter = Object.getOwnPropertyDescriptor(prototype, property)?.set;
    if (setter) {
      setter.call(element, value);
      return;
    }
    prototype = Object.getPrototypeOf(prototype);
  }
  element[property] = value;
}

export function DashboardShell({ role, user, title, children }) {
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);
  const [draftNotice, setDraftNotice] = useState({ pathname: "", message: "" });
  const [logoutHeld, setLogoutHeld] = useState(false);
  const logoutTimer = useRef(null);
  const contentRef = useRef(null);
  const restoringDraft = useRef(false);
  useEffect(() => { apiFetch("/api/notifications?limit=1", { auth: true }).then((d) => setUnread(d.unreadCount || 0)).catch(() => {}); }, [pathname]);
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const storageKey = `${DRAFT_PREFIX}${pathname}`;
    let saved;
    try {
      const serialized = sessionStorage.getItem(storageKey);
      if (serialized) saved = JSON.parse(serialized);
    } catch (error) {
      console.error("Could not read this dashboard draft from session storage.", error);
      return;
    }
    if (!saved) return;
    if (saved.expiresAt <= Date.now()) {
      try {
        sessionStorage.removeItem(storageKey);
      } catch (error) {
        console.error("Could not remove this expired dashboard draft from session storage.", error);
      }
      return;
    }

    let restored = false;
    const restore = () => {
      if (restored) return;
      const forms = [...content.querySelectorAll("form")];
      if (!forms.length) return;

      restoringDraft.current = true;
      let restoredFields = 0;
      forms.forEach((form, formIndex) => {
        const savedFields = saved.forms?.[formIndex];
        if (!savedFields) return;
        const occurrences = new Map();
        [...form.elements].forEach((field, fieldIndex) => {
          if (!isDraftField(field)) return;
          const base = draftFieldBase(field, fieldIndex);
          const occurrence = occurrences.get(base) || 0;
          occurrences.set(base, occurrence + 1);
          const draft = savedFields.find((entry) => entry.base === base && entry.occurrence === occurrence);
          if (!draft) return;

          if (field.type === "checkbox" || field.type === "radio") {
            setNativeProperty(field, "checked", draft.checked);
          } else if (field.tagName === "SELECT" && field.multiple) {
            const selected = new Set(draft.value);
            [...field.options].forEach((option) => setNativeProperty(option, "selected", selected.has(option.value)));
          } else {
            setNativeProperty(field, "value", draft.value);
          }
          field.dispatchEvent(new Event(field.type === "checkbox" || field.type === "radio" || field.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
          restoredFields += 1;
        });
      });
      restoringDraft.current = false;

      if (restoredFields) {
        restored = true;
        setDraftNotice({ pathname, message: "Draft restored. It stays in this tab for up to one hour after your last edit." });
      }
    };

    restore();
    const observer = new MutationObserver(restore);
    observer.observe(content, { childList: true, subtree: true });
    const observerTimeout = window.setTimeout(() => observer.disconnect(), 60_000);

    const save = (event) => {
      const changedField = event.target;
      if (restoringDraft.current || !isDraftField(changedField) || !changedField.form || !content.contains(changedField)) return;
      const forms = [...content.querySelectorAll("form")].map((form) => {
        const occurrences = new Map();
        return [...form.elements].flatMap((field, fieldIndex) => {
          if (!isDraftField(field)) return [];
          const base = draftFieldBase(field, fieldIndex);
          const occurrence = occurrences.get(base) || 0;
          occurrences.set(base, occurrence + 1);
          const value = field.tagName === "SELECT" && field.multiple
            ? [...field.selectedOptions].map((option) => option.value)
            : field.value;
          return [{ base, occurrence, value, checked: field.checked }];
        });
      });

      try {
        sessionStorage.setItem(storageKey, JSON.stringify({ expiresAt: Date.now() + DRAFT_TTL, forms }));
        setDraftNotice({ pathname, message: "Draft saved in this tab. It stays for up to one hour after your last edit." });
      } catch (error) {
        console.error("Could not save this dashboard draft to session storage.", error);
      }
    };
    content.addEventListener("input", save);
    content.addEventListener("change", save);

    return () => {
      observer.disconnect();
      window.clearTimeout(observerTimeout);
      content.removeEventListener("input", save);
      content.removeEventListener("change", save);
    };
  }, [pathname]);
  const nav = NAVS[role] || NAVS.user;
  const sellerStatus = role === "seller" ? user?.sellerStatus || "pending" : null;
  const activeHref = nav.reduce((current, item) => {
    const matchesPath = pathname === item.href || pathname.startsWith(`${item.href}/`);
    return matchesPath && item.href.length > (current?.length || 0) ? item.href : current;
  }, null);
  function startLogoutHold() {
    setLogoutHeld(true);
    logoutTimer.current = window.setTimeout(async () => {
      setLogoutHeld(false);
      await signOut();
      toast.success("Logged out");
    }, 900);
  }
  function cancelLogoutHold() {
    window.clearTimeout(logoutTimer.current);
    logoutTimer.current = null;
    setLogoutHeld(false);
  }
  return (
    <div className="bd-shell dashboard-shell max-w-[88rem] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 grid lg:grid-cols-[248px_minmax(0,1fr)] gap-6 items-start">
      <aside className="no-print bd-panel-dark p-3 lg:p-4 lg:sticky lg:top-24">
        <div className="px-2 pt-1 pb-3 lg:pb-4 border-b border-white/10">
          <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#65D3C2]">{role} dashboard</p>
          <h2 className="font-display text-lg lg:text-xl text-white font-semibold mt-1 truncate">{title}</h2>
          <p className="hidden sm:block text-xs text-sage/60 truncate mt-0.5">{user?.email}</p>
        </div>
        <nav className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5 lg:mt-4 lg:block lg:space-y-1" aria-label={`${role} dashboard navigation`}>
          {nav.map((n) => {
            const active = n.href === activeHref;
            return (
              <Link key={n.href} href={n.href} className={`flex min-h-11 min-w-0 items-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold leading-tight whitespace-normal transition sm:px-3 sm:text-sm lg:min-h-0 lg:gap-2.5 lg:py-2.5 lg:whitespace-nowrap ${active ? "bg-[#20B9AE] text-[#102B32] shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)]" : "text-sage/80 hover:bg-white/8 hover:text-white"}`}>
                <n.icon size={17} className="shrink-0" /> {n.label}
                {n.label === "Notifications" && unread > 0 && <span className="ml-auto bg-ember text-[#172A2A] text-[10px] font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1">{unread}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/15 mt-5 pt-4 space-y-1 hidden lg:block">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-white/10 hover:text-white"><Home size={16} /> Back to site</Link>
          <button
            onPointerDown={startLogoutHold}
            onPointerUp={cancelLogoutHold}
            onPointerLeave={cancelLogoutHold}
            onPointerCancel={cancelLogoutHold}
            data-held={logoutHeld}
            className="bd-hold flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-200 hover:bg-white/10"
            aria-label="Hold to log out"
          ><LogOut size={16} /> Hold to log out</button>
        </div>
      </aside>
      <section className="min-w-0" ref={contentRef}>
        {draftNotice.pathname === pathname && draftNotice.message && <p className="mb-4 text-xs text-sage-dark" role="status" aria-live="polite">{draftNotice.message}</p>}
        {sellerStatus && sellerStatus !== "approved" && (
          <div className={`mb-5 rounded-xl border p-4 ${sellerStatus === "rejected" ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"}`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className={`font-bold text-sm ${sellerStatus === "rejected" ? "text-red-800" : "text-amber-900"}`}>
                  {sellerStatus === "rejected" ? "Seller application rejected" : "Seller application pending"}
                </p>
                <p className={`text-sm mt-1 ${sellerStatus === "rejected" ? "text-red-700" : "text-amber-800"}`}>
                  {sellerStatus === "rejected"
                    ? "Update your documents and submit a fresh application."
                    : "Your account is active. Seller tools and listings will unlock after admin approval."}
                </p>
              </div>
              <Link href="/dashboard/user/become-seller" className={`shrink-0 text-center rounded-lg px-4 py-2 text-sm font-bold ${sellerStatus === "rejected" ? "bg-red-600 text-white" : "bg-amber-600 text-white"}`}>
                View application
              </Link>
            </div>
          </div>
        )}
        {children}
      </section>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="bd-panel p-3 sm:p-5 min-w-0">
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex bg-[#E8F0ED] text-forest rounded-xl p-2 sm:p-2.5"><Icon size={19} /></span>
        <span className="h-2 w-2 mt-1 rounded-full bg-sea" aria-hidden="true" />
      </div>
      <p className="font-display text-[clamp(1rem,5vw,2rem)] leading-tight font-bold text-forest mt-3 sm:mt-4 break-words">{value}</p>
      <p className="text-sm font-semibold text-charcoal/75 mt-2">{label}</p>
      {sub && <p className="text-xs text-charcoal/55 mt-1">{sub}</p>}
    </div>
  );
}

export function OrdersTable({ orders, mode = "buyer" }) {
  if (!orders?.length) return <p className="text-sm text-charcoal/65 bg-white border border-sage rounded-xl p-6">No orders yet.</p>;
  return (
    <div className="bg-white border border-sage rounded-xl overflow-x-auto card-shadow">
      <table className="w-full text-sm min-w-[640px]">
        <thead><tr className="text-left text-xs uppercase tracking-wide text-charcoal/55 border-b border-sage">{["Order", "Item", mode === "seller" ? "Buyer" : "Seller", "Amount", "Payment", "Status", ""].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
        <tbody>{orders.map((o) => (
          <tr key={o._id} className="border-b border-sage/60 last:border-0 hover:bg-ivory">
            <td className="px-4 py-3 font-mono text-xs">#{String(o._id).slice(-8)}</td>
            <td className="px-4 py-3 font-medium">{o.listing?.title || "Listing"}</td>
            <td className="px-4 py-3">{(mode === "seller" ? o.buyer : o.seller)?.name || "—"}</td>
            <td className="px-4 py-3 font-semibold">{usd(o.amount)}</td>
            <td className="px-4 py-3"><span className={badgeCls(o.paymentStatus)}>{o.paymentStatus}</span></td>
            <td className="px-4 py-3"><span className={badgeCls(o.status)}>{o.status}</span></td>
            <td className="px-4 py-3"><Link href={mode === "seller" ? `/dashboard/seller/sales/${o._id}` : `/dashboard/user/orders/${o._id}`} className="font-bold text-forest hover:text-ember">Details</Link></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export function ConfirmButton({ children, confirmText, onConfirm, className }) {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [held, setHeld] = useState(false);
  const holdTimer = useRef(null);
  function startHold() {
    setHeld(true);
    holdTimer.current = window.setTimeout(async () => {
      setHeld(false);
      setBusy(true);
      try { await onConfirm(); setShow(false); }
      catch (e) { toast.error(e.message); }
      finally { setBusy(false); }
    }, 900);
  }
  function cancelHold() {
    window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    setHeld(false);
  }
  return (
    <>
      <button type="button" onClick={() => setShow(true)} className={className}>{children}</button>
      {show && (
        <div className="fixed inset-0 z-[60] bg-charcoal/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 card-shadow">
            <h3 className="font-display text-lg font-semibold text-forest">Are you sure?</h3>
            <p className="text-sm text-charcoal/70 mt-2">{confirmText}</p>
            <div className="flex gap-3 mt-5 justify-end">
              <button onClick={() => setShow(false)} className="rounded-lg border border-sage-dark/40 font-semibold px-4 py-2 text-sm text-forest">Cancel</button>
              <button
                disabled={busy}
                onPointerDown={startHold}
                onPointerUp={cancelHold}
                onPointerLeave={cancelHold}
                onPointerCancel={cancelHold}
                onKeyDown={(event) => {
                  if ((event.key === " " || event.key === "Enter") && !event.repeat) {
                    event.preventDefault();
                    startHold();
                  }
                }}
                onKeyUp={(event) => {
                  if (event.key === " " || event.key === "Enter") cancelHold();
                }}
                data-held={held}
                className="bd-hold rounded-lg bg-red-600 text-white font-semibold px-4 py-2 text-sm disabled:opacity-60"
              >{busy ? "Working…" : held ? "Keep holding…" : "Hold to continue"}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function NotificationList({ base }) {
  const [data, setData] = useState(null);
  async function load() { setData(await apiFetch("/api/notifications?limit=50", { auth: true }).catch(() => null)); }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch, state set after await
  useEffect(() => { load(); }, []);
  if (!data) return <Spinner label="Loading notifications…" />;
  async function read(id) { await apiFetch(`/api/notifications/${id}/read`, { auth: true, method: "PATCH" }).catch(() => {}); load(); }
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-3xl font-semibold text-forest">Notifications</h1>
        {data.unreadCount > 0 && <button onClick={async () => { await apiFetch("/api/notifications/read-all", { auth: true, method: "PATCH" }); load(); }} className="text-sm font-bold text-forest hover:text-ember">Mark all read ({data.unreadCount})</button>}
      </div>
      {data.notifications.length === 0 ? <p className="bg-white border border-sage rounded-xl p-8 text-center text-charcoal/65 text-sm">No notifications yet. Order and application updates will appear here.</p> : (
        <div className="space-y-3">
          {data.notifications.map((n) => (
            <button key={n._id} onClick={() => read(n._id)} className={`w-full text-left bg-white border rounded-xl p-4 transition hover:border-forest ${n.isRead ? "border-sage opacity-75" : "border-forest/40"}`}>
              <span className="flex items-center justify-between gap-3"><span className="font-bold text-forest text-sm">{n.title}</span><span className="text-xs text-charcoal/50 shrink-0">{fmtDate(n.createdAt)}</span></span>
              <span className="block text-sm text-charcoal/70 mt-1">{n.message}</span>
              {!n.isRead && <span className="inline-block mt-2 text-[11px] font-bold rounded-full bg-ember text-white px-2 py-0.5">NEW</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfileForm({ user, onSaved, sellerFields = false }) {
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "", address: user?.address || "", profileImage: user?.profileImage || user?.image || "", businessName: user?.businessName || "", businessDescription: user?.businessDescription || "" });
  const [busy, setBusy] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync form when the loaded user arrives
  useEffect(() => { if (user) setForm({ name: user.name || "", phone: user.phone || "", address: user.address || "", profileImage: user.profileImage || user.image || "", businessName: user.businessName || "", businessDescription: user.businessDescription || "" }); }, [user]);
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try { const u = await apiFetch("/api/users/me", { auth: true, method: "PATCH", body: form }); toast.success("Profile updated"); onSaved?.(u); }
    catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="bg-white border border-sage rounded-2xl p-6 card-shadow space-y-4 max-w-2xl">
      <div><label className="block text-sm font-semibold text-forest mb-1.5">Profile photo URL</label>
        <div className="flex gap-3 items-center">
          {form.profileImage ? <img src={form.profileImage} alt="" className="w-14 h-14 rounded-full object-cover border border-sage" /> : null}
          <input value={form.profileImage} onChange={(e) => setForm({ ...form, profileImage: e.target.value })} className="flex-1 rounded-lg border border-sage-dark/30 px-3.5 py-2.5 text-sm outline-none focus:border-forest min-w-0" placeholder="Upload below or paste an image URL" />
        </div>
        <ProfileImageUpload value={form.profileImage} onChange={(url) => setForm((f) => ({ ...f, profileImage: url }))} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="block text-sm font-semibold text-forest mb-1.5">Full name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-sage-dark/30 px-3.5 py-2.5 text-sm outline-none focus:border-forest" /></div>
        <div><label className="block text-sm font-semibold text-forest mb-1.5">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-sage-dark/30 px-3.5 py-2.5 text-sm outline-none focus:border-forest" /></div>
      </div>
      <div><label className="block text-sm font-semibold text-forest mb-1.5">Address</label><textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border border-sage-dark/30 px-3.5 py-2.5 text-sm outline-none focus:border-forest" /></div>
      {sellerFields && <>
        <div><label className="block text-sm font-semibold text-forest mb-1.5">Business name</label><input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="w-full rounded-lg border border-sage-dark/30 px-3.5 py-2.5 text-sm outline-none focus:border-forest" /></div>
        <div><label className="block text-sm font-semibold text-forest mb-1.5">Business description</label><textarea rows={3} value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} className="w-full rounded-lg border border-sage-dark/30 px-3.5 py-2.5 text-sm outline-none focus:border-forest" /></div>
      </>}
      <button disabled={busy} className="rounded-lg bg-forest text-white font-semibold px-6 py-2.5 text-sm hover:bg-forest-deep disabled:opacity-60">{busy ? "Saving…" : "Save profile"}</button>
    </form>
  );
}

function ProfileImageUpload({ value, onChange }) {
  const [busy, setBusy] = useState(false);
  async function handle(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
      const up = await apiFetch("/api/uploads/image", { auth: true, method: "POST", body: { image: dataUrl, name: "profile" } });
      onChange(up.url); toast.success("Photo uploaded");
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  return <label className="inline-flex mt-2 cursor-pointer items-center gap-2 text-sm font-semibold text-forest hover:text-ember">{busy ? "Uploading…" : "Upload a photo instead"}<input type="file" accept="image/*" hidden onChange={handle} /></label>;
}

export function OrderTimeline({ status }) {
  const steps = ["pending", "confirmed", "shipped", "delivered"];
  const idx = steps.indexOf(status === "refunded" || status === "cancelled" ? -1 : status);
  if (status === "cancelled" || status === "refunded") return <p className="text-sm font-bold text-red-600 capitalize">Order {status}</p>;
  return (
    <ol className="flex items-center gap-0 my-2">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center flex-1 last:flex-none">
          <span className={`flex items-center gap-2 text-xs font-bold capitalize ${i <= idx ? "text-forest" : "text-charcoal/40"}`}><span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${i <= idx ? "bg-forest text-white" : "bg-sage text-charcoal/50"}`}>{i + 1}</span>{s}</span>
          {i < steps.length - 1 && <span className={`flex-1 h-0.5 mx-2 ${i < idx ? "bg-forest" : "bg-sage"}`} />}
        </li>
      ))}
    </ol>
  );
}
