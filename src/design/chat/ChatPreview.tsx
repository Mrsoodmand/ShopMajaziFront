"use client";

// The shopping-assistant widget, connected to the real backend (POST /api/v1/storefront/chat, Back/app/Services/Chatbot).
// Still a preview: shown only while the cookie `chat-preview` is set (see /design/chat-assistant), in one of three looks:
//   1 classic corner panel, 2 text pill + topic buttons up front, 3 ask-bar at the top + side drawer.
// Visitors may pick a topic first (optional; on a product page it is picked from the page). The conversation lives in
// sessionStorage, so it survives page changes in the same tab; a random id in localStorage counts the daily limit.

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, BadgeCheck, Crown, MessageCircle, Phone, PhoneCall, RotateCcw, Search, Smartphone, Sparkles, Star, Users, X, type LucideIcon } from "lucide-react";
import { useLocale } from "@/i18n/client";
import { CHAT_PREVIEW_COOKIE, CHAT_OFFERS, type ChatOffer } from "./preview";

type Product = { id: string; kind: string; name: string; group: string | null; price: number | null; url: string; popular: boolean };
type Msg = { from: "me" | "bot"; text: string; products?: Product[]; redirect?: boolean; error?: boolean };
type Category = { id: string; name: string; name_en: string };
type Saved = { msgs: Msg[]; category: string | null };

const API = "/api/v1/storefront/chat";
const STORE = "sm-chat";
const VISITOR = "sm-chat-visitor";

const copy = {
  fa: {
    title: "دستیار خرید شاپ‌مجازی", short: "دستیار خرید", sub: "محصول مناسب را با هم پیدا می‌کنیم",
    placeholder: "چه چیزی لازم دارید؟", pill: "دنبال چی می‌گردید؟", ask: "از دستیار بپرسید…",
    hello: "سلام! دنبال چه چیزی هستید؟", helloSub: "یک دسته را انتخاب کنید یا هر چه لازم دارید بنویسید:",
    foot: "پاسخ‌ها را هوش مصنوعی می‌نویسد؛ قیمت‌ها از خود سایت است.", support: "گفتگو با پشتیبانی",
    view: "مشاهده", toman: "تومان", from: "از", anyAmount: "مبلغ دلخواه", topic: "موضوع:", clearTopic: "حذف موضوع",
    close: "بستن", send: "ارسال", newChat: "گفتگوی تازه", left: (n: number) => `${n.toLocaleString("fa-IR")} پیام دیگر می‌توانید بفرستید`,
    offline: "اتصال برقرار نشد. لطفاً دوباره امتحان کنید.", popular: "پرفروش",
  },
  en: {
    title: "ShopMajazi shopping assistant", short: "Shopping assistant", sub: "Let's find the right product together",
    placeholder: "What do you need?", pill: "What are you looking for?", ask: "Ask the assistant…",
    hello: "Hi! What are you looking for?", helloSub: "Pick a topic, or just type what you need:",
    foot: "Answers are written by AI; prices come from the site itself.", support: "Chat with support",
    view: "View", toman: "toman", from: "from", anyAmount: "any amount", topic: "Topic:", clearTopic: "Remove topic",
    close: "Close", send: "Send", newChat: "New chat", left: (n: number) => `${n} more message${n === 1 ? "" : "s"} available`,
    offline: "Couldn't connect. Please try again.", popular: "Popular",
  },
};

// The topic a product page opens the chat on. Longest match wins; the home page has none.
const PAGE_TOPIC: [string, string][] = [
  ["/virtual-number", "virtual_number"], ["/rent-number", "virtual_number"], ["/virtual-service", "social"],
  ["/accounts", "subscriptions"], ["/verify", "subscriptions"], ["/apple-id", "apple_id"], ["/telegram", "telegram"], ["/google-voice", "google_voice"],
];
const kindIcon: Record<string, LucideIcon> = {
  virtual_number: Phone, social_service: Users, subscription: Crown, verification: BadgeCheck, apple_id: Smartphone, telegram: Star, google_voice: PhoneCall,
};

function visitorId() {
  try {
    let id = localStorage.getItem(VISITOR);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR, id);
    }
    return id;
  } catch {
    return undefined;
  }
}

function setOffer(o: ChatOffer | null) {
  document.cookie = o ? `${CHAT_PREVIEW_COOKIE}=${o}; path=/; max-age=2592000; samesite=lax` : `${CHAT_PREVIEW_COOKIE}=; path=/; max-age=0`;
  location.reload();
}

export default function ChatPreview({ offer }: { offer: ChatOffer }) {
  const locale = useLocale();
  const fa = locale === "fa";
  const t = fa ? copy.fa : copy.en;
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const loaded = useRef(false);

  // Restore this tab's conversation once; otherwise open on the page's topic.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as Saved | null;
      if (saved?.msgs?.length) {
        setMsgs(saved.msgs);
        setCategory(saved.category);
      }
    } catch { /* nothing saved */ }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (loaded.current) sessionStorage.setItem(STORE, JSON.stringify({ msgs, category } satisfies Saved));
  }, [msgs, category]);
  // A fresh chat follows the page it is opened on.
  useEffect(() => {
    if (!open || msgs.length) return;
    const hit = PAGE_TOPIC.filter(([p]) => path === p || path.startsWith(p + "/")).sort((a, b) => b[0].length - a[0].length)[0];
    setCategory(hit ? hit[1] : null);
  }, [open, path, msgs.length]);
  // Topic buttons: only topics with something on sale.
  useEffect(() => {
    if (!open || categories.length) return;
    fetch(`${API}/categories`).then((r) => r.json()).then((j) => setCategories(j?.data?.categories ?? [])).catch(() => {});
  }, [open, categories.length]);

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      const el = e.target as HTMLElement;
      if (offer === "3" && e.key === "/" && !/INPUT|TEXTAREA/.test(el.tagName) && !el.isContentEditable) { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [offer]);

  async function send(text: string) {
    const q = text.trim().slice(0, 500);
    if (!q || busy) return;
    setInput("");
    const next: Msg[] = [...msgs, { from: "me", text: q }];
    setMsgs(next);
    setBusy(true);
    try {
      // Only the words go back to the server; replies that were errors are left out.
      const history = next.filter((m) => !m.error).map((m) => ({ role: m.from === "me" ? "user" : "assistant", content: m.text }));
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ locale, category, visitor: visitorId(), messages: history }),
      });
      const j = await res.json().catch(() => null);
      if (res.ok && j?.data) {
        setMsgs((m) => [...m, { from: "bot", text: j.data.reply, products: j.data.products, redirect: j.data.redirect }]);
        setRemaining(typeof j.data.remaining === "number" ? j.data.remaining : null);
      } else {
        setMsgs((m) => [...m, { from: "bot", text: j?.message || t.offline, error: true }]);
        if (j?.errors?.limit) setRemaining(0);
      }
    } catch {
      setMsgs((m) => [...m, { from: "bot", text: t.offline, error: true }]);
    } finally {
      setBusy(false);
    }
  }
  const onSubmit = (e: FormEvent) => { e.preventDefault(); send(input); };
  function newChat() {
    setMsgs([]);
    setRemaining(null);
    sessionStorage.removeItem(STORE);
  }

  const catName = (id: string | null) => {
    const c = categories.find((x) => x.id === id);
    return c ? (fa ? c.name : c.name_en) : null;
  };
  const price = (p: Product) => p.price === null ? t.anyAmount : `${t.from} ${p.price.toLocaleString(fa ? "fa-IR" : "en-US")} ${t.toman}`;

  const Icon = ({ p, size = "h-9 w-9" }: { p: Product; size?: string }) => {
    const I = kindIcon[p.kind] ?? Sparkles;
    return <span className={`grid ${size} shrink-0 place-items-center rounded-[10px] bg-indigo-50 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300`}><I className="h-4 w-4" /></span>;
  };

  // Offer 1: compact rows. Offer 2: sideways cards. Offer 3: two-column tiles.
  const Products = ({ list }: { list: Product[] }) => {
    if (offer === "2")
      return (
        <div className="-me-4 flex snap-x gap-2.5 overflow-x-auto pb-1 pe-4">
          {list.map((p) => (
            <a key={p.id} href={p.url} className="flex w-44 shrink-0 snap-start flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 hover:border-indigo-300 dark:border-white/15 dark:bg-[#0E1424]">
              <Icon p={p} size="h-8 w-8" />
              <b className="line-clamp-2 text-[13px] font-medium leading-6 text-slate-900 dark:text-white">{p.name}</b>
              <span className="mt-auto text-[13px] font-bold tabular-nums text-slate-900 dark:text-white">{price(p)}</span>
              <span className="mt-1 rounded-[10px] border border-slate-300 py-2 text-center text-xs font-medium text-slate-800 dark:border-white/20 dark:text-slate-100">{t.view}</span>
            </a>
          ))}
        </div>
      );
    if (offer === "3")
      return (
        <div className="grid grid-cols-2 gap-2.5">
          {list.map((p) => (
            <a key={p.id} href={p.url} className="flex flex-col gap-1 rounded-2xl border border-slate-200 p-3 hover:border-indigo-300 dark:border-white/15">
              <span className="flex items-center justify-between"><Icon p={p} size="h-8 w-8" />{p.popular && <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">{t.popular}</span>}</span>
              <b className="line-clamp-2 text-[13px] font-medium text-slate-900 dark:text-white">{p.name}</b>
              <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">{price(p)}</span>
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{t.view} <span className="inline-block rtl:rotate-180">›</span></span>
            </a>
          ))}
        </div>
      );
    return (
      <div className="flex flex-col gap-2">
        {list.map((p) => (
          <a key={p.id} href={p.url} className="flex items-center gap-2.5 rounded-2xl border border-slate-200 px-3 py-2.5 hover:border-indigo-300 dark:border-white/15">
            <Icon p={p} />
            <span className="min-w-0 flex-1">
              <b className="block truncate text-[13.5px] font-medium text-slate-900 dark:text-white">{p.name}</b>
              <span className="text-xs tabular-nums text-slate-600 dark:text-slate-400">{price(p)}</span>
            </span>
            <span className="whitespace-nowrap text-xs font-bold text-indigo-700 dark:text-indigo-300">{t.view} <span className="inline-block rtl:rotate-180">›</span></span>
          </a>
        ))}
      </div>
    );
  };

  const TopicButtons = () => (
    <div className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => { setCategory(c.id); inputRef.current?.focus(); }}
          className={`rounded-full border px-3 py-1.5 text-[12.5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${category === c.id ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-300 dark:bg-indigo-400/15 dark:text-indigo-200" : "border-slate-300 bg-white text-slate-800 hover:border-indigo-400 dark:border-white/20 dark:bg-transparent dark:text-slate-100"}`}>
          {fa ? c.name : c.name_en}
        </button>
      ))}
    </div>
  );

  const HeadIcon = offer === "1" ? MessageCircle : offer === "2" ? Search : Sparkles;
  const empty = msgs.length === 0;
  const out = remaining === 0;

  const panelBody = (
    <>
      <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-white/15">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300"><HeadIcon className="h-5 w-5" /></span>
        <span className="min-w-0">
          <b className="block text-[15px] text-slate-900 dark:text-white">{offer === "1" ? t.title : t.short}</b>
          <small className="text-xs text-slate-600 dark:text-slate-400">{t.sub}</small>
        </span>
        {!empty && <button type="button" onClick={newChat} aria-label={t.newChat} title={t.newChat} className="ms-auto grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"><RotateCcw className="h-4 w-4" /></button>}
        <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className={`${empty ? "ms-auto " : ""}grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10`}><X className="h-4 w-4" /></button>
      </div>

      <div ref={listRef} className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {empty && (
          <div className="pt-1">
            <b className="mb-1 block text-lg text-slate-900 dark:text-white">{t.hello}</b>
            <p className="mb-3.5 text-slate-600 dark:text-slate-400">{t.helloSub}</p>
            <TopicButtons />
          </div>
        )}
        {msgs.map((m, i) =>
          m.from === "me" ? (
            <div key={i} className="max-w-[80%] self-start whitespace-pre-line rounded-2xl rounded-ss-md bg-indigo-600 px-3.5 py-2 text-white dark:bg-indigo-400 dark:text-[#0b1020]">{m.text}</div>
          ) : (
            <div key={i} className="flex flex-col gap-2.5 self-stretch">
              <div className={m.error ? "self-end rounded-2xl rounded-se-md border border-red-200 bg-red-50 px-3.5 py-2 text-red-800 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-200"
                : m.redirect ? (offer === "2" ? "rounded-2xl border border-dashed border-slate-300 px-3 py-2.5 text-slate-700 dark:border-white/20 dark:text-slate-300" : "self-end rounded-2xl rounded-se-md bg-slate-100 px-3.5 py-2 text-slate-700 dark:bg-white/5 dark:text-slate-300")
                : "whitespace-pre-line text-slate-700 dark:text-slate-300"}>
                {m.text}
                {m.redirect && offer === "2" && i === msgs.length - 1 && <div className="mt-2.5"><TopicButtons /></div>}
              </div>
              {m.products && m.products.length > 0 && <Products list={m.products} />}
            </div>
          ),
        )}
        {busy && <span className="flex gap-1 self-end py-2" role="status" aria-label="…">{[0, 1, 2].map((d) => <i key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-slate-400" style={{ animationDelay: `${d * 150}ms` }} />)}</span>}
      </div>

      {category && catName(category) && (
        <div className="flex items-center gap-2 px-4 pb-1 text-xs text-slate-600 dark:text-slate-400">
          {t.topic}
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 py-1 pe-1.5 ps-2.5 font-medium text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-200">
            {catName(category)}
            <button type="button" onClick={() => setCategory(null)} aria-label={t.clearTopic} className="grid h-4 w-4 place-items-center rounded-full hover:bg-indigo-100 dark:hover:bg-white/10"><X className="h-3 w-3" /></button>
          </span>
        </div>
      )}
      <form onSubmit={onSubmit} className="flex gap-2 border-t border-slate-200 px-3.5 py-3 dark:border-white/15">
        <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder={t.placeholder} disabled={out}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50 dark:border-white/20 dark:bg-white/5 dark:text-white" />
        <button type="submit" aria-label={t.send} disabled={busy || out || !input.trim()} className="grid w-11 place-items-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-40 dark:bg-indigo-400 dark:text-[#0b1020]"><ArrowUp className="h-4 w-4" /></button>
      </form>
      <div className="flex justify-between gap-2 px-4 pb-3 text-[11.5px] text-slate-600 dark:text-slate-400">
        <span>{remaining !== null && remaining <= 5 ? t.left(remaining) : t.foot}</span>
        <a href="#" onClick={(e) => { e.preventDefault(); setOpen(false); }} className="shrink-0 font-medium text-indigo-700 dark:text-indigo-300">{t.support}</a>
      </div>
    </>
  );

  return (
    <>
      {/* Preview switcher, for the owner only */}
      <div dir="ltr" className="fixed left-1/2 top-[4.5rem] z-[70] flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-white/15 bg-slate-900/90 p-1 ps-3 text-xs font-medium text-white shadow-xl backdrop-blur lg:bottom-5 lg:top-auto">
        <span className="flex items-center gap-1.5 pe-1"><span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />Assistant preview</span>
        {CHAT_OFFERS.map((o) => (
          <button key={o} type="button" onClick={() => setOffer(o)} className={`rounded-full px-2.5 py-1 ${o === offer ? "bg-white text-slate-900" : "hover:bg-white/10"}`}>{o}</button>
        ))}
        <a href="/design/chat-assistant" className="rounded-full px-2.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white">Options</a>
        <button type="button" onClick={() => setOffer(null)} className="rounded-full bg-white/10 px-2.5 py-1 hover:bg-white/20">Off</button>
      </div>

      {/* Launchers. Goftino sits in the bottom-left corner; offers 1 and 2 take the bottom-right. */}
      {!open && offer === "1" && (
        <button type="button" onClick={() => setOpen(true)} aria-label={t.title}
          className="fixed bottom-24 right-4 z-[65] grid h-14 w-14 place-items-center rounded-full bg-indigo-600 text-white shadow-[0_10px_24px_-10px_rgba(15,23,42,.45)] hover:bg-indigo-700 lg:bottom-5 lg:right-5 dark:bg-indigo-400 dark:text-[#0b1020]">
          <MessageCircle className="h-6 w-6" />
        </button>
      )}
      {!open && offer === "2" && (
        <button type="button" onClick={() => setOpen(true)}
          className="fixed bottom-24 right-4 z-[65] flex items-center gap-2 rounded-full border border-slate-200 bg-white py-2 pe-4 ps-2 font-medium text-slate-900 shadow-[0_10px_24px_-10px_rgba(15,23,42,.35)] lg:bottom-5 lg:right-5 dark:border-white/15 dark:bg-[#0E1424] dark:text-white">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-600 text-white dark:bg-indigo-400 dark:text-[#0b1020]"><Search className="h-4 w-4" /></span>{t.pill}
        </button>
      )}
      {!open && offer === "3" && (
        // Stands in for the field that would live inside the site header.
        <button type="button" onClick={() => setOpen(true)}
          className="fixed left-1/2 top-[7.25rem] z-[65] flex w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 items-center gap-2 rounded-full border border-slate-300 bg-white/95 px-4 py-2.5 text-slate-600 shadow-[0_10px_24px_-12px_rgba(15,23,42,.3)] backdrop-blur dark:border-white/20 dark:bg-[#0E1424]/95 dark:text-slate-300">
          <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />{t.ask}
          <kbd className="ms-auto rounded-md border border-slate-200 px-2 py-0.5 font-sans text-[11px] dark:border-white/15">/</kbd>
        </button>
      )}

      {open && offer !== "3" && (
        <div className="fixed inset-0 z-[66] flex flex-col overflow-hidden bg-white sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[620px] sm:max-h-[calc(100vh-7rem)] sm:w-[380px] sm:rounded-3xl sm:border sm:border-slate-200 sm:shadow-[0_24px_48px_-16px_rgba(15,23,42,.28)] dark:bg-[#0E1424] sm:dark:border-white/15">
          {panelBody}
        </div>
      )}
      {open && offer === "3" && (
        <>
          <div className="fixed inset-0 z-[66] bg-slate-900/35" onClick={() => setOpen(false)} />
          <div className="fixed inset-x-0 bottom-0 z-[67] flex h-[85vh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_24px_48px_-16px_rgba(15,23,42,.28)] sm:inset-y-0 sm:end-0 sm:start-auto sm:h-auto sm:w-[420px] sm:rounded-none sm:border-s sm:border-slate-200 dark:bg-[#0E1424] sm:dark:border-white/15">
            {panelBody}
          </div>
        </>
      )}
    </>
  );
}
