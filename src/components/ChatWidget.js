"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { MessageCircle, X, Send, Trash2, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { usd } from "@/lib/format";
import ListingCard from "./ListingCard";

const greeting = (content) => ({ role: "assistant", content, listings: [] });

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    greeting("Hello! I'm the Bechedaw Assistant. Tell me what you're looking for — budget, city or condition — and I'll search live approved listings for you."),
  ]);
  const { data: session } = useSession();
  const bottomRef = useRef(null);
  const identityRef = useRef(null);
  const conversationVersion = useRef(0);
  const identity = session?.user?.id || session?.user?.email || null;
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open, busy]);
  useEffect(() => {
    if (identityRef.current === identity) return;
    identityRef.current = identity;
    conversationVersion.current += 1;
    setBusy(false);
    setInput("");
    setMessages([greeting(identity
      ? "Hi! I'm the Bechedaw Assistant. How can I help with your account or find something for you?"
      : "Hello! I'm the Bechedaw Assistant. Tell me what you're looking for — budget, city or condition — and I'll search live approved listings for you.")]);
  }, [identity]);

  async function send(text) {
    const message = (text ?? input).trim();
    if (!message || busy) return;
    const version = conversationVersion.current;
    setInput("");
    const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.content, listings: m.listings || [] }));
    setMessages((m) => [...m, { role: "user", content: message, listings: [] }]);
    setBusy(true);
    try {
      const data = await apiFetch("/api/chatbot/message", { auth: !!session, method: "POST", body: { message, history } });
      if (conversationVersion.current === version) setMessages((m) => [...m, { role: "assistant", content: data.reply, listings: data.listings || [] }]);
    } catch (e) {
      if (conversationVersion.current === version) setMessages((m) => [...m, { role: "assistant", content: `Sorry — ${e.message}. Please try again in a moment.`, listings: [], error: true }]);
    } finally { setBusy(false); }
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-forest text-white pl-4 pr-5 py-3 shadow-lg hover:bg-forest-deep transition" aria-label="Open Bechedaw Assistant">
        {open ? <X size={20} /> : <MessageCircle size={20} />} <span className="font-semibold text-sm hidden sm:inline">Bechedaw Assistant</span>
      </button>
      {open && (
        <div className="fixed bottom-20 right-3 sm:right-5 z-50 w-[calc(100vw-1.5rem)] sm:w-[400px] max-w-[400px] bg-white rounded-2xl border border-sage card-shadow flex flex-col overflow-hidden" style={{ height: "min(560px, calc(100vh - 7rem))" }}>
          <div className="bg-forest text-white px-4 py-3 flex items-center gap-2">
            <Sparkles size={18} className="text-ember" />
            <div className="flex-1"><p className="font-display font-semibold leading-none">Bechedaw Assistant</p><p className="text-[11px] text-sage/80 mt-0.5">Live search over approved listings only</p></div>
            <button onClick={() => {
              conversationVersion.current += 1;
              setMessages([greeting("Conversation cleared. How can I help you today?")]);
            }} className="p-1.5 hover:bg-white/10 rounded" aria-label="Clear conversation"><Trash2 size={16} /></button>
            <button onClick={() => setOpen(false)} className="p-1.5 hover:bg-white/10 rounded" aria-label="Close chat"><X size={16} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-ivory">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-forest text-white rounded-br-sm" : m.error ? "bg-red-50 text-red-700 border border-red-200 rounded-bl-sm" : "bg-white border border-sage rounded-bl-sm"}`}>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.listings?.length > 0 && (
                    <div className="mt-3 space-y-2 min-w-[230px]">
                      {m.listings.map((l) => (
                        <Link key={l._id} href={`/listings/${l._id}`} onClick={() => setOpen(false)} className="flex gap-3 bg-ivory border border-sage rounded-lg p-2 hover:border-forest transition">
                          <img src={l.images?.[0]} alt="" className="w-14 h-14 rounded object-cover bg-sage shrink-0" />
                          <span className="min-w-0"><span className="block text-xs font-semibold text-charcoal truncate">{l.title}</span><span className="block text-sm font-bold text-forest">{usd(l.price)}</span><span className="block text-[11px] text-charcoal/60 truncate">{l.location} · {l.condition}</span></span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <div className="flex"><div className="bg-white border border-sage rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5"><span className="typing-dot w-2 h-2 rounded-full bg-forest" /><span className="typing-dot w-2 h-2 rounded-full bg-forest" /><span className="typing-dot w-2 h-2 rounded-full bg-forest" /></div></div>}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 p-3 border-t border-sage bg-white">
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Ask for a product, budget, city…" className="flex-1 rounded-lg border border-sage-dark/30 px-3 py-2.5 text-sm outline-none focus:border-forest min-w-0" />
            <button disabled={busy || !input.trim()} className="bg-ember text-white rounded-lg px-3.5 disabled:opacity-50 hover:bg-ember-dark" aria-label="Send message"><Send size={17} /></button>
          </form>
        </div>
      )}
    </>
  );
}
