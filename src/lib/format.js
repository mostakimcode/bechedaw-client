export const usd = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(n || 0));
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");
export const CONDITION_LABELS = { new: "Brand new", "like-new": "Like new", used: "Used", refurbished: "Refurbished" };
export const initials = (name = "?") => name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
export const avatarUrl = (user) => user?.profileImage || user?.image || "";
