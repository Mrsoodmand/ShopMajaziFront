import Link from "@/components/Link";
import { cookies } from "next/headers";
import { ExternalLink } from "lucide-react";
import { readDecisions } from "@/components/design/decisions";
import ChooseButton from "@/components/design/ChooseButton";
import { CHAT_PREVIEW_COOKIE, type ChatOffer } from "@/design/chat/preview";
import OfferSwitch from "./OfferSwitch";

export const dynamic = "force-dynamic";

// Preview hub for the shopping-assistant widget (design/chat/ChatPreview.tsx). "Preview on site" sets a cookie, so the
// real pages show that widget for you only; the pill under the header switches offers or turns it off. Replies are
// real answers from the Laravel + Claude backend (Back/app/Services/Chatbot).
const offers: { id: ChatOffer; name: string; note: string }[] = [
  { id: "1", name: "Classic corner panel", note: "Round button in the bottom-right corner (Goftino keeps the bottom-left). 380px panel; products as compact rows. Full screen on phones." },
  { id: "2", name: "Text pill + ready-made suggestions", note: "Pill that says what it is. Opens with tap-able suggestions; products as cards you swipe sideways; off-topic reply offers suggestions too." },
  { id: "3", name: "Ask-bar + side drawer", note: "No new corner button. An ask-bar (stands in for a field in the header, also the / key) opens a full-height drawer; products in a 2-column grid with badges. Bottom sheet on phones." },
];
const pages = [
  { name: "Home", href: "/" },
  { name: "Virtual number", href: "/virtual-number" },
  { name: "Virtual service (single)", href: "/virtual-service/instagram/buy-instagram-like" },
  { name: "Telegram Stars", href: "/telegram/stars" },
  { name: "Apple ID", href: "/apple-id" },
];
const tries = ["یه شماره مجازی آمریکا برای واتساپ می‌خوام", "فالوور اینستاگرام", "شماره تلگرام", "سلام، هوا امروز چطوره؟", "یه شعر برام بگو"];

export default async function ChatAssistantPreview() {
  const [decisions, jar] = await Promise.all([readDecisions(), cookies()]);
  const current = jar.get(CHAT_PREVIEW_COOKIE)?.value;
  const chosen = decisions["chat-assistant"]?.offer;
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-white/10 bg-slate-950/90 px-6 py-3 backdrop-blur">
        <Link href="/design" className="text-sm text-slate-400 hover:text-white">← All sections</Link>
        <span className="font-display font-semibold">Shopping assistant · widget</span>
        <span />
      </header>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="font-display text-3xl font-bold tracking-tight">Chat widget on the live site</h1>
        <p className="mt-3 max-w-2xl text-slate-400">
          Pick an offer to see it on the real pages, for your browser only. The pill under the header switches between 1, 2 and 3 or turns the preview off.
          It is connected to the real assistant: answers, cards and prices come from the backend (it needs ANTHROPIC_API_KEY in Back/.env).
        </p>

        <ul className="mt-8 space-y-3">
          {offers.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="max-w-xl">
                <div className="font-display text-lg font-semibold">{o.id} · {o.name}</div>
                <p className="mt-1 text-sm text-slate-400">{o.note}</p>
              </div>
              <div className="flex items-center gap-2">
                <OfferSwitch offer={o.id} active={current === o.id} />
                <ChooseButton section="chat-assistant" offer={o.id} chosen={chosen === o.id} />
              </div>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 font-display text-xl font-semibold">Things to type</h2>
        <ul dir="rtl" className="mt-3 flex flex-wrap gap-2">
          {tries.map((q) => <li key={q} className="rounded-full border border-white/15 px-3 py-1 text-sm text-slate-300">{q}</li>)}
        </ul>

        <h2 className="mt-12 font-display text-xl font-semibold">Pages to try it on</h2>
        <ul className="mt-3 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10">
          {pages.map((p) => (
            <li key={p.href}>
              <a href={p.href} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-white/5">
                <span className="font-semibold">{p.name}</span>
                <span className="flex items-center gap-2 font-mono text-xs text-slate-500">{p.href}<ExternalLink className="h-3.5 w-3.5" /></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
