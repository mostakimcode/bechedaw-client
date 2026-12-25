"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getCategoryImage } from "@/lib/categoryImages";
import { PageHeader, EmptyState } from "@/components/ui";

export default function CategoriesPage() {
  const [cats, setCats] = useState(null);
  useEffect(() => { apiFetch("/api/categories").then(setCats).catch(() => setCats([])); }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PageHeader eyebrow="Browse the marketplace" title="Categories" subtitle="Every category is moderated. Pick a shelf and see what the community is passing on today." />
      {cats === null ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-44 rounded-xl" />)}</div>
        : cats.length === 0 ? <EmptyState title="No categories yet" message="Categories will appear here as the marketplace grows." />
        : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cats.map((c, index) => (
            <Link key={c._id} href={`/categories/${c._id}`} className="group bg-white border border-sage rounded-2xl overflow-hidden card-shadow transition">
              <div className="relative h-36 bg-sage/60 overflow-hidden">
                <Image src={getCategoryImage(c)} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" unoptimized loading={index === 0 ? "eager" : undefined} className="object-cover transition duration-300 group-hover:scale-105" />
              </div>
              <div className="p-5">
                <h2 className="font-display text-xl font-semibold text-forest flex items-center justify-between">{c.name}<ArrowRight size={17} className="text-ember group-hover:translate-x-1 transition" /></h2>
                <p className="text-sm text-charcoal/65 mt-1.5 line-clamp-2 min-h-10">{c.description || "Pre-owned finds from approved sellers."}</p>
                <p className="text-xs font-bold text-sage-dark mt-3">{c.listingCount} active listing{c.listingCount === 1 ? "" : "s"}</p>
              </div>
            </Link>
          ))}
        </div>}
    </div>
  );
}
