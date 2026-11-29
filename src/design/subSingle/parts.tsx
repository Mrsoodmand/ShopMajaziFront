"use client";
import Link from "@/i18n/Link";
import { Check, ChevronRight, Lock, RotateCcw, Zap } from "lucide-react";
import { useMoney } from "@/lib/money";
import { useOrgPrice } from "@/lib/account";
import { OrgPrice } from "@/components/OrgPrice";
import { fromPrice, monthly, perMonth, savePct, type SubProduct } from "@/content/subs-en";
import { ring } from "../googleVoice/clean";
import { panels } from "../subs/panels";
import { ActivationBadge, AmountFrom, PopularBadge, Tile, type Subs } from "../subs/parts";
import { useFlavor, useSubsList } from "../subs/live";
import { useT } from "@/i18n/client";
import { HOW_STYLE, howStyles } from "./howDelivered";

// Pieces shared by the single-subscription page offers (/accounts/{slug}): breadcrumb, buy box (uses the chosen
// product panel), what you get, how it's delivered, plan table, related subscriptions.

export const DEFAULT_SLUG = "chatgpt-plus";

export function Crumbs({ p, light = false }: { p: SubProduct; light?: boolean }) {
  const tx = useT();
  const flavor = useFlavor();
  const a = `rounded font-medium underline-offset-4 hover:underline ${light ? "text-white/85 hover:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"} ${ring}`;
  return (
    <nav aria-label={tx("Breadcrumb")}>
      <ol className={`flex flex-wrap items-center gap-1.5 text-sm ${light ? "text-white/60" : "text-slate-500"}`}>
        <li><Link href="/" className={a}>{tx("Home")}</Link></li><ChevronRight aria-hidden className="h-3.5 w-3.5 rtl:rotate-180" />
        <li><Link href={flavor.base} className={a}>{tx(flavor.title)}</Link></li><ChevronRight aria-hidden className="h-3.5 w-3.5 rtl:rotate-180" />
        <li><span aria-current="page" className={`font-semibold ${light ? "text-white" : "text-slate-900 dark:text-white"}`}>{p.name}</span></li>
      </ol>
    </nav>
  );
}

// The buy box: the chosen product panel (plans, field, Continue) in a card.
export function BuyBox({ s, panel = "A", className = "" }: { s: Subs; panel?: string; className?: string }) {
  const tx = useT();
  const Panel = panels[panel] ?? panels.A;
  return (
    <section aria-label={tx("Buy {0}", { 0: s.product!.name })} className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-[#0E1424] ${className}`}>
      <Panel s={s} />
    </section>
  );
}

export function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{children}</h2>;
}

export function WhatYouGet({ p }: { p: SubProduct }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {[p.tagline, ...p.notes].filter(Boolean).map((t) => (
        <li key={t} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-[15px] text-slate-800 dark:border-white/15 dark:bg-[#0E1424] dark:text-slate-200">
          <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>{t}
        </li>
      ))}
    </ul>
  );
}

// How the plan reaches you, depending on "own account" or "ready account". The style is picked in howDelivered.tsx.
export function HowDelivered({ p }: { p: SubProduct }) {
  const Style = howStyles[HOW_STYLE] ?? howStyles.A;
  return <Style p={p} />;
}

export function PlanTable({ p }: { p: SubProduct }) {
  const usd = useMoney().format;
  const tx = useT();
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-300 dark:border-white/15">
      <table className="w-full min-w-[420px] text-[15px]">
        <caption className="sr-only">{tx("{0} plans compared", { 0: p.name })}</caption>
        <thead className="bg-slate-50 dark:bg-white/5">
          <tr>{[tx("Plan"), tx("Per month"), tx("Total"), tx("Saving")].map((h) => <th key={h} scope="col" className="px-4 py-3 text-start font-semibold text-slate-900 dark:text-white">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-white/10">
          {p.plans.map((pl) => (
            <tr key={pl.id}>
              <th scope="row" className="px-4 py-3 text-start font-medium text-slate-900 dark:text-white"><span className="flex flex-wrap items-center gap-2">{pl.name}{pl.popular && <PopularBadge />}</span></th>
              <td className="px-4 py-3 text-slate-800 dark:text-slate-200">{pl.months > 0 ? usd(perMonth(pl)) : <span className="text-slate-500">—</span>}</td>
              <td className="px-4 py-3 text-slate-800 dark:text-slate-200">{usd(pl.price)}{pl.was && <span className="ms-2 text-sm text-slate-500 line-through"><span className="sr-only">{tx("was")}{" "}</span>{usd(pl.was)}</span>}</td>
              <td className="px-4 py-3">{savePct(pl) > 0 ? <span className="font-semibold text-amber-800 dark:text-amber-300">{savePct(pl)}%</span> : <span className="text-slate-500">—</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Trust({ p, className = "" }: { p: SubProduct; className?: string }) {
  const tx = useT();
  const { verify } = useFlavor();
  if (verify) return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700 dark:text-slate-300 ${className}`}>
      {p.delivery && <li className="flex items-center gap-1.5"><Zap aria-hidden className="h-4 w-4 text-amber-600 dark:text-amber-400" />{p.delivery}</li>}
      {p.fields.some((f) => f.type === "file") && <li className="flex items-center gap-1.5"><Lock aria-hidden className="h-4 w-4 text-violet-700 dark:text-violet-400" />{tx("Documents kept private")}</li>}
      <li className="flex items-center gap-1.5"><RotateCcw aria-hidden className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />{tx("Not possible? Money back to your wallet")}</li>
    </ul>
  );
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700 dark:text-slate-300 ${className}`}>
      {p.delivery && <li className="flex items-center gap-1.5"><Zap aria-hidden className="h-4 w-4 text-amber-600 dark:text-amber-400" />{p.delivery}</li>}
      <li className="flex items-center gap-1.5"><Lock aria-hidden className="h-4 w-4 text-violet-700 dark:text-violet-400" />{p.activation === "own" ? tx("No password needed") : p.activation === "login" ? tx("On your own account") : tx("Secure delivery")}</li>
      <li className="flex items-center gap-1.5"><RotateCcw aria-hidden className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />{tx("Fixed, replaced or refunded")}</li>
    </ul>
  );
}

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// Other subscriptions in the same category (then popular ones), linking to their pages.
export function Related({ p }: { p: SubProduct }) {
  const usd = useMoney().format;
  const tx = useT();
  const all = useSubsList();
  const flavor = useFlavor();
  const list = [...all.filter((x) => x.cat === p.cat && x.slug !== p.slug), ...all.filter((x) => x.popular && x.cat !== p.cat && x.slug !== p.slug), ...all.filter((x) => !x.popular && x.cat !== p.cat && x.slug !== p.slug)].slice(0, 4);
  const cat = tx.tr(flavor.cats).find((c) => c.id === p.cat)?.label;
  if (!list.length) return null;
  return (
    <section aria-labelledby="related">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <H2 id="related">{cat && list.some((x) => x.cat === p.cat) && p.cat !== "other" ? <>{tx("More in")}{" "}{cat}</> : tx(flavor.more)}</H2>
        <Link href={flavor.base} className={`rounded-lg text-sm font-semibold text-violet-800 underline-offset-4 hover:underline dark:text-violet-300 ${ring}`}>{tx(flavor.all)}</Link>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((x) => {
          // Same motion as the catalog's "Read more" cards (subs/parts.tsx): a wash of the product's own colour with a
          // soft glow in the corner; on hover the card lifts slowly, the glow swells and the logo follows.
          const hex = x.color.match(/#[0-9a-f]{6}/i)?.[0] ?? "#64748b";
          const wash = { backgroundImage: `linear-gradient(color-mix(in srgb, ${hex} 9%, transparent), color-mix(in srgb, ${hex} 9%, transparent))` };
          return (
          <li key={x.slug}>
            <Link href={`${flavor.base}/${x.slug}`} style={wash} className={`group relative flex h-full items-center gap-3 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 transition-[translate,box-shadow,border-color] duration-700 ${ease} hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_18px_40px_-18px_rgba(15,23,42,.28)] dark:border-white/15 dark:bg-[#0E1424] dark:hover:border-white/25 dark:hover:shadow-[0_18px_40px_-18px_rgba(0,0,0,.8)] ${ring}`}>
              <span aria-hidden style={{ backgroundColor: hex }} className={`pointer-events-none absolute -end-8 -top-8 h-24 w-24 rounded-full opacity-15 blur-2xl transition-[scale,opacity] duration-1000 ${ease} group-hover:scale-150 group-hover:opacity-30`} />
              <span className={`relative block shrink-0 transition-[translate,scale] duration-700 ${ease} group-hover:-translate-y-0.5 group-hover:scale-[1.06]`}><Tile p={x} size="sm" /></span>
              <span className="relative min-w-0"><span className="block truncate font-semibold text-slate-900 dark:text-white">{x.name}</span><span className="text-sm text-slate-600 dark:text-slate-400">{x.amount ? <AmountFrom p={x} strong="font-semibold" /> : <>{tx("from")}{" "}<OrgPrice value={fromPrice(x)} family={flavor.org(x.slug)} format={usd} />{monthly(x) ? tx("/mo") : ""}</>}</span></span>
            </Link>
          </li>
          );
        })}
      </ul>
    </section>
  );
}

export function TitleBlock({ p, as = "h1", center = false }: { p: SubProduct; as?: "h1" | "h2"; center?: boolean }) {
  const usd = useMoney().format;
  const tx = useT();
  const H = as;
  return (
    <div className={center ? "text-center" : ""}>
      <div className={`flex items-center gap-4 ${center ? "justify-center" : ""}`}>
        <Tile p={p} size="lg" />
        <div className="text-start">
          <H className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">{p.name}</H>
          <p className="mt-1.5"><ActivationBadge p={p} /></p>
        </div>
      </div>
      <p className={`mt-4 max-w-2xl text-lg leading-relaxed text-slate-700 dark:text-slate-300 ${center ? "mx-auto" : ""}`}><FromLine p={p} usd={usd} /></p>
    </div>
  );
}

// "ChatGPT for work. From $20 a month." The tagline and the per-month part only when the product has them.
export function FromLine({ p, usd }: { p: SubProduct; usd: (n: number) => string }) {
  const tx = useT();
  // A business account reads its own company price here (a sentence, so no crossed-out figure).
  const price = usd(useOrgPrice()(fromPrice(p), useFlavor().org(p.slug)).price);
  // Sold by amount: the smallest top-up in the first currency instead of a Toman price.
  const c = p.amount?.currencies[0];
  if (c) {
    const any = tx("Top up any amount, from {0} {1}.", { 0: tx.num(c.min), 1: c.name });
    return <>{p.tagline ? <>{p.tagline}{". "}</> : null}{any}</>;
  }
  if (!p.tagline) return <>{monthly(p) ? tx("From {0} a month.", { 0: price }) : tx("From {0}.", { 0: price })}</>;
  return <>{p.tagline}{tx(". From")}{" "}{price}{monthly(p) ? <>{" "}{tx("a month.")}</> : "."}</>;
}
