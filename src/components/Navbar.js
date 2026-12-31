"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import toast from "react-hot-toast";
import { Search, Menu, X, Bell, ChevronDown, LayoutDashboard, Package, Heart, Settings, LogOut, Recycle, Moon, Sun } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { dashboardPath, notificationPath } from "@/lib/dashboard";
import { initials, avatarUrl } from "@/lib/format";

const links = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const [user, setUser] = useState(null);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const [failedAvatar, setFailedAvatar] = useState("");
  const [held, setHeld] = useState(false);
  const [theme, setTheme] = useState("light");
  const [searchFocused, setSearchFocused] = useState(false);
  const holdTimer = useRef(null);
  const router = useRouter();
  const pathname = usePathname();
  const menuRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (!session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear signed-in UI after logout
      setUser(null);
      setUnread(0);
      return () => { active = false; };
    }
    apiFetch("/api/users/me", { auth: true }).then((nextUser) => {
      if (active) setUser(nextUser);
    }).catch(() => {
      if (active) setUser(null);
    });
    apiFetch("/api/notifications?limit=1", { auth: true }).then((d) => {
      if (active) setUnread(d.unreadCount || 0);
    }).catch(() => {});
    return () => { active = false; };
  }, [session, pathname]);

  useEffect(() => {
    const h = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem("bechedaw-theme");
    const next = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = next;
    const timer = window.setTimeout(() => setTheme(next), 0);
    return () => window.clearTimeout(timer);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("bechedaw-theme", next);
    setTheme(next);
  }

  const dashHref = dashboardPath(user);
  const notificationsHref = notificationPath(user);
  const profileImage = avatarUrl(user);
  const showAuthLinks = !isPending && !session && !user;
  async function logout() { await signOut(); toast.success("Logged out"); router.push("/"); }
  function startLogoutHold() {
    setHeld(true);
    holdTimer.current = window.setTimeout(() => {
      setHeld(false);
      logout();
    }, 900);
  }
  function cancelLogoutHold() {
    window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    setHeld(false);
  }

  const searchSubmit = (e) => { e.preventDefault(); router.push(q.trim() ? `/browse?search=${encodeURIComponent(q.trim())}` : "/browse"); setOpen(false); };

  return (
    <header className="sticky top-0 z-40 border-b border-sage/80 bg-[#F5F4EF]/95 backdrop-blur-xl theme-header">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-3 h-[72px]">
          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="grid size-9 sm:size-10 place-items-center rounded-xl bg-forest text-white shadow-sm"><Recycle size={20} /></span>
            <span className="font-display text-base min-[360px]:text-xl font-bold text-forest leading-none">Bechedaw<span className="text-sea max-[359px]:hidden">.com</span></span>
          </Link>
          <form onSubmit={searchSubmit} onFocus={() => setSearchFocused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchFocused(false); }} className="bd-search-expand hidden md:block relative shrink-0 ml-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-dark" />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search listings" placeholder={searchFocused ? "Search listings…" : ""} className="h-11 w-11 focus:w-[min(22rem,24vw)] rounded-[10px] border border-[#C9D8D3] bg-white px-0 focus:px-10 pr-4 text-sm outline-none focus:border-sea focus:ring-4 focus:ring-sea/10 placeholder:text-transparent focus:placeholder:text-sage-dark" />
          </form>
          <nav className={`${searchFocused ? "hidden" : "hidden lg:flex"} items-center gap-1 text-sm font-semibold text-charcoal/75 ml-auto`}>
            {links.map((l) => {
              const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
              return <Link key={l.href} href={l.href} className={`rounded-full px-3 py-2 transition ${active ? "bg-forest text-white" : "hover:bg-white hover:text-forest"}`}>{l.label}</Link>;
            })}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0 ml-auto">
            {showAuthLinks && <>
              <Link href="/login" className="inline-flex rounded-lg px-2 sm:px-3 py-2 text-sm font-semibold text-forest hover:bg-sage">Login</Link>
              <Link href="/register" className="hidden min-[641px]:inline-flex rounded-lg bg-forest text-white px-3 sm:px-4 py-2 text-sm font-semibold hover:bg-forest-deep">Register</Link>
            </>}
            {session && user && (
              <>
                {user.role !== "admin" && (
                  <Link href={notificationsHref} className="relative hidden sm:inline-flex rounded-full p-2 hover:bg-sage text-forest" aria-label="Notifications">
                    <Bell size={19} />
                    {unread > 0 && <span className="absolute -top-0.5 -right-0.5 bg-ember text-white text-[10px] font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1">{unread}</span>}
                  </Link>
                )}
                <div className="relative" ref={menuRef}>
                  <button onClick={() => setMenu(!menu)} aria-expanded={menu} aria-haspopup="menu" className="flex items-center gap-2 rounded-full hover:bg-sage p-1 pr-2">
                    {profileImage && failedAvatar !== profileImage ? <img src={profileImage} alt="" onError={() => setFailedAvatar(profileImage)} className="w-9 h-9 rounded-full object-cover border border-sage" /> : <span className="w-9 h-9 rounded-full bg-forest text-white flex items-center justify-center text-sm font-bold">{initials(user.name)}</span>}
                    <ChevronDown size={15} className="text-forest" />
                  </button>
                  {menu && (
                    <div className="bd-origin-menu absolute right-0 mt-2 w-60 bg-white rounded-xl border border-sage card-shadow py-2 z-50" role="menu">
                      <div className="px-4 py-2 border-b border-sage"><p className="font-semibold text-sm text-forest truncate">{user.name}</p><p className="text-xs text-charcoal/60 truncate">{user.email}</p><span className="text-[11px] font-bold uppercase tracking-wide text-ember">{user.role}{user.role === "seller" ? ` · ${user.sellerStatus}` : ""}</span></div>
                      <Link onClick={() => setMenu(false)} href={dashHref} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-ivory"><LayoutDashboard size={16} /> Dashboard</Link>
                      {user.role === "seller" && <Link onClick={() => setMenu(false)} href="/dashboard/seller/listings" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-ivory"><Package size={16} /> My Listings</Link>}
                      <Link onClick={() => setMenu(false)} href="/dashboard/user/orders" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-ivory"><Package size={16} /> My Orders</Link>
                      <Link onClick={() => setMenu(false)} href="/dashboard/user/wishlist" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-ivory"><Heart size={16} /> Wishlist</Link>
                      <Link onClick={() => setMenu(false)} href={`${dashHref}/profile`} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-ivory"><Settings size={16} /> Profile Settings</Link>
                      <div className="mx-2 my-1 flex items-center justify-between rounded-lg border-t border-sage px-2 pt-2">
                        <span className="flex items-center gap-2.5 text-sm font-semibold">{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light mode" : "Dark mode"}</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={theme === "dark"}
                          aria-label="Toggle dark mode"
                          onClick={toggleTheme}
                          className="bd-toggle"
                        />
                      </div>
                      <button
                        onPointerDown={startLogoutHold}
                        onPointerUp={cancelLogoutHold}
                        onPointerLeave={cancelLogoutHold}
                        onPointerCancel={cancelLogoutHold}
                        className="bd-hold flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        data-held={held}
                        aria-label="Hold to log out"
                      ><LogOut size={16} /> Hold to log out</button>
                    </div>
                  )}
                </div>
              </>
            )}
            <button className="lg:hidden p-1.5 sm:p-2 text-forest" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
          </div>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-sage bg-ivory px-3 sm:px-4 py-4 space-y-3">
          <form onSubmit={searchSubmit} className="relative md:hidden">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sage-dark" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search listings…" className="w-full rounded-full border border-sage-dark/30 bg-white pl-9 pr-4 py-2.5 text-sm outline-none" />
          </form>
          {links.map((l) => <Link key={l.href} onClick={() => setOpen(false)} href={l.href} className="block font-semibold text-forest py-1">{l.label}</Link>)}
          {showAuthLinks && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link onClick={() => setOpen(false)} href="/login" className="text-center rounded-lg border border-forest px-4 py-2.5 text-sm font-semibold text-forest">Login</Link>
              <Link onClick={() => setOpen(false)} href="/register" className="text-center rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-white">Register</Link>
            </div>
          )}
          {session && user && <>
            {user.role !== "admin" && <Link onClick={() => setOpen(false)} href={notificationsHref} className="block font-semibold text-forest py-1">Notifications{unread > 0 ? ` (${unread})` : ""}</Link>}
            <Link onClick={() => setOpen(false)} href={dashHref} className="block font-semibold text-ember py-1">My Dashboard</Link>
          </>}
        </div>
      )}
    </header>
  );
}
