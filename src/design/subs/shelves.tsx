"use client";
import type { ReactNode } from "react";
import { useT } from "@/i18n/client";
import type { SubCatInfo, SubProduct } from "@/content/subs-en";
import { iconOf, ProductButton } from "./parts";
import { useFlavor } from "./live";

// /accounts split by category (gallery subs-category-split C, chosen 2026-11-29): one row per category in the admin's
// order (admin › اکانت‌های خارجی › دسته‌بندی‌ها). Each category's cards wrap into a grid going down (no sideways
// scrolling; asked 2026-12-05), so every account is in view without a «همه» button. Categories with nothing in them are left out; a product in no known category shows under «سایر».
type Group = SubCatInfo & { items: SubProduct[] };

function useGroups(list: SubProduct[]): Group[] {
  const t = useT();
  const cats = t.tr(useFlavor().cats);
  const known = new Set(cats.map((c) => c.id));
  const catOf = (p: SubProduct) => (known.has(p.cat) ? p.cat : "other");
  return cats.map((c) => ({ ...c, items: list.filter((p) => catOf(p) === c.id) })).filter((g) => g.items.length > 0);
}

function Heading({ g, id }: { g: Group; id: string }) {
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
    </div>
  );
}

export function Shelves({ list, on, onPick, after }: { list: SubProduct[]; on: string | undefined; onPick: (p: SubProduct) => void; after?: ReactNode }) {
  const groups = useGroups(list);

  return (
    <div className="scroll-mt-24">
      <div className="space-y-10">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`shelf-${g.id}`}>
            <Heading g={g} id={`shelf-${g.id}`} />
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {g.items.map((p) => <li key={p.slug}><ProductButton more p={p} on={on === p.slug} onPick={() => onPick(p)} /></li>)}
            </ul>
          </section>
        ))}
      </div>
      {after}
    </div>
  );
}
