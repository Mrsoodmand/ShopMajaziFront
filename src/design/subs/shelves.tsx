"use client";
import { useRef, useState, type ReactNode } from "react";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { useT } from "@/i18n/client";
import type { SubCatInfo, SubProduct } from "@/content/subs-en";
import { iconOf, ProductButton } from "./parts";
import { useFlavor } from "./live";

// /accounts split by category (gallery subs-category-split C, chosen 2026-11-29): one row per category in the admin's
// order (admin › اکانت‌های خارجی › دسته‌بندی‌ها), each scrolling sideways, with «همه (N)» to open that category as a
// grid. Categories with nothing in them are left out; a product in no known category shows under «سایر».
type Group = SubCatInfo & { items: SubProduct[] };

function useGroups(list: SubProduct[]): Group[] {
  const t = useT();
  const cats = t.tr(useFlavor().cats);
  const known = new Set(cats.map((c) => c.id));
  const catOf = (p: SubProduct) => (known.has(p.cat) ? p.cat : "other");
  return cats.map((c) => ({ ...c, items: list.filter((p) => catOf(p) === c.id) })).filter((g) => g.items.length > 0);
}

function Heading({ g, id, action }: { g: Group; id: string; action?: ReactNode }) {
  const t = useT();
  const Icon = iconOf(g);
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 id={id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-xl font-bold text-slate-900 dark:text-white">
          <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"><Icon className="h-5 w-5" /></span>
          {g.label}
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{t("{0} accounts", { 0: t.num(g.items.length) })}</span>
        </h2>
        {g.description && <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{g.description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Shelves({ list, on, onPick, after }: { list: SubProduct[]; on: string | undefined; onPick: (p: SubProduct) => void; after?: ReactNode }) {
  const t = useT();
  const groups = useGroups(list);
  const [open, setOpen] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const one = groups.find((g) => g.id === open);
  const go = (id: string | null) => {
    setOpen(id);
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      if (id) top.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true }); // «همه دسته‌ها»
    });
  };

  return (
    <div ref={top} className="scroll-mt-24">
      {one ? (
        <section aria-labelledby="shelf-open">
          <button type="button" onClick={() => go(null)} className="mb-4 inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-violet-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 dark:text-violet-300">
            <ArrowRight aria-hidden className="h-4 w-4 ltr:rotate-180" />{t("All categories")}
          </button>
          <Heading g={one} id="shelf-open" />
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {one.items.map((p) => <li key={p.slug}><ProductButton more p={p} on={on === p.slug} onPick={() => onPick(p)} /></li>)}
          </ul>
        </section>
      ) : (
        <div className="space-y-10">
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`shelf-${g.id}`}>
              <Heading g={g} id={`shelf-${g.id}`} action={g.items.length > 2 && (
                <button type="button" onClick={() => go(g.id)} aria-label={t("See all {0}: {1}", { 0: t.num(g.items.length), 1: g.label })}
                  className="flex shrink-0 items-center gap-1 rounded-lg pt-1.5 text-sm font-semibold text-violet-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 dark:text-violet-300">
                  {t("See all {0}", { 0: t.num(g.items.length) })}<ChevronLeft aria-hidden className="h-4 w-4 ltr:rotate-180" />
                </button>
              )} />
              <ul className="-mx-1 mt-4 flex snap-x gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:thin]">
                {g.items.map((p) => <li key={p.slug} className="w-[16.5rem] shrink-0 snap-start"><ProductButton more p={p} on={on === p.slug} onPick={() => onPick(p)} /></li>)}
              </ul>
            </section>
          ))}
        </div>
      )}
      {after}
    </div>
  );
}
