"use client";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { UploadCloud, X, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

/** Reads files in the browser, uploads through the Express ImgBB proxy, returns public URLs only. */
export default function ImageUploadField({ images = [], onChange, multiple = true, label = "Product images" }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function handle(files) {
    const list = [...files].slice(0, multiple ? 8 : 1);
    if (!list.length) return;
    setBusy(true);
    try {
      const urls = [];
      for (const file of list) {
        if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) { toast.error(`${file.name}: unsupported type`); continue; }
        if (file.size > 8 * 1024 * 1024) { toast.error(`${file.name}: larger than 8MB`); continue; }
        const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
        const uploaded = await apiFetch("/api/uploads/image", { auth: true, method: "POST", body: { image: dataUrl, name: file.name.replace(/\.[^.]+$/, "") } });
        urls.push(uploaded.url);
      }
      if (urls.length) { onChange(multiple ? [...images, ...urls].slice(0, 8) : [urls[0]]); toast.success("Image uploaded"); }
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); if (inputRef.current) inputRef.current.value = ""; }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-3">
        {images.map((src, i) => (
          <span key={i} className="relative w-24 h-20 rounded-lg overflow-hidden border border-sage group">
            <img src={src} alt="" className="w-full h-full object-cover" />
            <button type="button" onClick={() => onChange(images.filter((_, x) => x !== i))} className="absolute top-1 right-1 bg-charcoal/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition" aria-label="Remove image"><X size={12} /></button>
          </span>
        ))}
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="w-24 h-20 rounded-lg border-2 border-dashed border-sage-dark/40 flex flex-col items-center justify-center gap-1 text-sage-dark text-xs font-semibold hover:border-forest hover:text-forest transition">
          {busy ? <Loader2 className="animate-spin" size={20} /> : <UploadCloud size={20} />}
          {busy ? "Uploading" : label}
        </button>
      </div>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple={multiple} hidden onChange={(e) => handle(e.target.files)} />
      <p className="text-xs text-charcoal/50">PNG, JPEG, WEBP or GIF · max 8MB each · stored via ImgBB</p>
    </div>
  );
}
