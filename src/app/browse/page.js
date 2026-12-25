"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
import { CardGridSkeleton, EmptyState, btnGhost, inputCls, labelCls } from "@/components/ui";
import { CONDITION_LABELS } from "@/lib/format";

const SORTS = [
  { v: "newest", label: "Newest first" },
  { v: "priceAsc", label: "Price: low to high" },
  { v: "priceDesc", label: "Price: high to low" },
  { v: "popular", label: "Most popular (views)" },
];
const CONDITIONS = ["", "new", "like-new", "used", "refurbished"];
const LOCATIONS = ["", "Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Mymensingh"];

function BrowseInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState({
    search: params.get("search") || "", categoryId: params.get("categoryId") || "",
    minPrice: params.get("minPrice") || "", maxPrice: params.get("maxPrice") || "",
    condition: params.get("condition") || "", location: params.get("location") || "",
    sort: params.get("sort") || "newest", page: params.get("page") || "1",
  });

  const load = useCallback(async (filters) => {
    try { setData(await apiFetch(`/api/listings${qs(filters)}`)); }
    catch { setData({ listings: [], total: 0, totalPages: 1, page: 1 }); }
  }, []);

  useEffect(() => { apiFetch("/api/categories").then(setCategories).catch(() => {}); }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch, state set after await
  useEffect(() => { load({ ...draft, page: params.get("page") || draft.page }); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { apiFetch("/api/users/me/wishlist", { auth: true }).then((x) => setWishlist(x.map((i) => String(i._id)))).catch(() => {}); }, []);

  function apply(e) {
    e?.preventDefault();
    setFiltersOpen(false);
    setData(null);
    const next = { ...draft, page: "1" };
    setDraft(next);
    router.push(`/browse${qs(next)}`);
    load(next);
  }
  function setPage(p) {
    setData(null);
    const next = { ...draft, page: String(p) };
    setDraft(next);
    router.push(`/browse${qs(next)}`, { scroll: false });
    load(next);
  }
  const refreshWish = () => apiFetch("/api/users/me/wishlist", { auth: true }).then((x) => setWishlist(x.map((i) => String(i._id)))).catch(() => {});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <p className="text-xs font-bold tracking-[0.18em] uppercase text-ember">Marketplace</p>
      <h1 className="font-display text-4xl font-semibold text-forest mt-1">Browse listings</h1>
      <p className="text-charcoal/70 mt-2">Every result below is live, approved and searchable — filtering happens on the server.</p>

      <button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} aria-controls="browse-filter-form" className={`${btnGhost} mt-6 w-full justify-between lg:hidden`}>
        <span className="flex items-center gap-2"><SlidersHorizontal size={17} /> {filtersOpen ? "Hide filters" : "Show filters"}</span>
        <ChevronDown size={17} className={`transition-transform ${filtersOpen ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      <form id="browse-filter-form" onSubmit={apply} className={`${filtersOpen ? "block" : "hidden"} mt-3 bg-white border border-sage rounded-2xl p-5 card-shadow lg:mt-8 lg:block`}>
        <div className="flex items-center gap-2 font-bold text-forest mb-4"><SlidersHorizontal size={17} /> Search & filters</div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2"><label className={labelCls}>Search title or description</label>
            <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sage-dark" /><input value={draft.search} onChange={(e) => setDraft({ ...draft, search: e.target.value })} placeholder="e.g. iPhone 12, dining table…" className={`${inputCls} pl-9`} /></div></div>
          <div><label className={labelCls}>Category</label><select value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })} className={inputCls}><option value="">All categories</option>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
          <div><label className={labelCls}>Sort by</label><select value={draft.sort} onChange={(e) => setDraft({ ...draft, sort: e.target.value })} className={inputCls}>{SORTS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}</select></div>
          <div><label className={labelCls}>Min price (USD)</label><input type="number" min="0" step="0.01" value={draft.minPrice} onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })} placeholder="0.00" className={inputCls} /></div>
          <div><label className={labelCls}>Max price (USD)</label><input type="number" min="0" step="0.01" value={draft.maxPrice} onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })} placeholder="Any" className={inputCls} /></div>
          <div><label className={labelCls}>Condition</label><select value={draft.condition} onChange={(e) => setDraft({ ...draft, condition: e.target.value })} className={inputCls}>{CONDITIONS.map((c) => <option key={c} value={c}>{c ? CONDITION_LABELS[c] : "Any condition"}</option>)}</select></div>
          <div><label className={labelCls}>Location</label><select value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} className={inputCls}>{LOCATIONS.map((l) => <option key={l} value={l}>{l || "All of Bangladesh"}</option>)}</select></div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className="rounded-lg bg-forest text-white font-semibold px-6 py-2.5 text-sm hover:bg-forest-deep">Apply filters</button>
          <button type="button" onClick={() => { setFiltersOpen(false); setData(null); const blank = { search: "", categoryId: "", minPrice: "", maxPrice: "", condition: "", location: "", sort: "newest", page: "1" }; setDraft(blank); router.push("/browse"); load(blank); }} className={btnGhost}>Clear all</button>
        </div>
      </form>

      <div className="mt-8">
        {!data ? <CardGridSkeleton /> : data.listings.length === 0 ? (
          <EmptyState title="No listings match your search" message="Try a different keyword, widen the price range, or clear filters to see everything approved on Bechedaw right now." />
        ) : (<>
          <p className="text-sm text-charcoal/70 mb-4">{data.total} result{data.total === 1 ? "" : "s"} · Page {data.page} of {data.totalPages}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.listings.map((l) => <ListingCard key={l._id} listing={l} wishlist={wishlist} refreshWishlist={refreshWish} />)}
          </div>
          {data.totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              <button disabled={!data.hasPrevPage} onClick={() => setPage(data.page - 1)} className={`${btnGhost} disabled:opacity-40`}>Previous</button>
              {Array.from({ length: data.totalPages }).slice(0, 12).map((_, i) => (
                <button key={i + 1} onClick={() => setPage(i + 1)} className={`w-10 h-10 rounded-lg font-bold text-sm ${data.page === i + 1 ? "bg-forest text-white" : "bg-white border border-sage hover:border-forest"}`}>{i + 1}</button>
              ))}
              <button disabled={!data.hasNextPage} onClick={() => setPage(data.page + 1)} className={`${btnGhost} disabled:opacity-40`}>Next</button>
            </nav>
          )}
        </>)}
      </div>
    </div>
  );
}

export default function BrowsePage() {
  return <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-10"><CardGridSkeleton /></div>}><BrowseInner /></Suspense>;
}
