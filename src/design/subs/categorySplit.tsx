"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, LayoutGrid, Sparkles } from "lucide-react";
import { MoneyProvider } from "@/lib/money";
import { LocaleProvider, useT } from "@/i18n/client";
import { subCats, subs, type SubCat, type SubProduct } from "@/content/subs-en";
import { catIcon, ProductButton } from "./parts";

// Gallery section "subs-category-split": /accounts split into one section per category (the admin will add, rename,
// reorder and remove categories). Each offer is the catalog column only, next to the buy panel as on the live page.
// sections (A): the chips stay; «همه» shows every category as its own titled section, a chip shows just that one.
// jump (B): every section is always shown; the chips become a sticky bar that scrolls to a section and follows you.
// Picked: C (2026-11-29); live in subs/shelves.tsx.
// shelves (C): one sideways-scrolling row per category with «همه N مورد», which opens that category as a grid.
type Style = "sections" | "jump" | "shelves";
type Group = { id: SubCat; label: string; items: SubProduct[] };

function useGroups(): Group[] {
  const t = useT();
  const list = t.tr(subs);
  return t.tr(subCats).map((c) => ({ ...c, items: list.filter((p) => p.cat === c.id) })).filter((g) => g.items.length > 0);
}

function Heading({ g, id, action }: { g: Group; id: string; action?: React.ReactNode }) {
  const t = useT();
  const Icon = catIcon[g.id];
  return (
    <div className="flex items-end justify-between gap-3">
      <h2 id={id} className="flex items-center gap-2.5 font-display text-xl font-bold text-slate-900 dark:text-white">
        <span aria-hidden className="grid h-9 w-9 place-items-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"><Icon className="h-5 w-5" /></span>
        {g.label}
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{t("{0} accounts", { 0: t.num(g.items.length) })}</span>
      </h2>
      {action}
    </div>
  );
}

function Grid({ items, on, pick }: { items: SubProduct[]; on: string; pick: (s: string) => void }) {
  return <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((p) => <li key={p.slug}><ProductButton more p={p} on={on === p.slug} onPick={() => pick(p.slug)} /></li>)}</ul>;
}

function Chips({ groups, cur, onPick, sticky = false }: { groups: Group[]; cur: string; onPick: (id: string) => void; sticky?: boolean }) {
  const t = useT();
  const all = groups.reduce((n, g) => n + g.items.length, 0);
  const items = [...(sticky ? [] : [{ id: "all", label: t("All"), n: all, Icon: LayoutGrid }]), ...groups.map((g) => ({ id: g.id as string, label: g.label, n: g.items.length, Icon: catIcon[g.id] }))];
  return (
    <div className={`${sticky ? "sticky top-16 z-10 -mx-1 bg-slate-50/90 px-1 py-2 backdrop-blur dark:bg-[#070B14]/90" : ""}`}>
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 [scrollbar-width:none] dark:border-white/10 dark:bg-white/5">
        {items.map(({ id, label, n, Icon }) => (
          <button key={id} type="button" onClick={() => onPick(id)} aria-pressed={cur === id}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${cur === id ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"}`}>
            <Icon aria-hidden className="h-4 w-4" />{label}<span className="text-xs opacity-60">{t.num(n)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Sections({ groups, on, pick }: { groups: Group[]; on: string; pick: (s: string) => void }) {
  const [cur, setCur] = useState("all");
  const shown = cur === "all" ? groups : groups.filter((g) => g.id === cur);
  return (
    <>
      <Chips groups={groups} cur={cur} onPick={setCur} />
      <div className="mt-8 space-y-12">
        {shown.map((g) => <section key={g.id} aria-labelledby={`a-${g.id}`}><Heading g={g} id={`a-${g.id}`} /><Grid items={g.items} on={on} pick={pick} /></section>)}
      </div>
    </>
  );
}

function Jump({ groups, on, pick }: { groups: Group[]; on: string; pick: (s: string) => void }) {
  const [cur, setCur] = useState<string>(groups[0]?.id ?? "");
  const refs = useRef<Record<string, HTMLElement | null>>({});
  useEffect(() => {
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting)[0]; if (v) setCur(v.target.getAttribute("data-cat") ?? ""); }, { rootMargin: "-140px 0px -60% 0px" });
    Object.values(refs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  const go = (id: string) => { setCur(id); refs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return (
    <>
      <Chips groups={groups} cur={cur} onPick={go} sticky />
      <div className="mt-6 space-y-12">
        {groups.map((g) => <section key={g.id} data-cat={g.id} ref={(el) => { refs.current[g.id] = el; }} aria-labelledby={`b-${g.id}`} className="scroll-mt-36"><Heading g={g} id={`b-${g.id}`} /><Grid items={g.items} on={on} pick={pick} /></section>)}
      </div>
    </>
  );
}

function Shelves({ groups, on, pick }: { groups: Group[]; on: string; pick: (s: string) => void }) {
  const t = useT();
  const [open, setOpen] = useState<string | null>(null);
  const one = groups.find((g) => g.id === open);
  if (one) return (
    <section aria-labelledby="c-one">
      <button type="button" onClick={() => setOpen(null)} className="mb-4 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300">{t("All categories")}</button>
      <Heading g={one} id="c-one" /><Grid items={one.items} on={on} pick={pick} />
    </section>
  );
  return (
    <div className="space-y-10">
      {groups.map((g) => (
        <section key={g.id} aria-labelledby={`c-${g.id}`}>
          <Heading g={g} id={`c-${g.id}`} action={g.items.length > 2 && (
            <button type="button" onClick={() => setOpen(g.id)} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300">{t("See all {0}", { 0: t.num(g.items.length) })}<ChevronLeft aria-hidden className="h-4 w-4 ltr:rotate-180" /></button>
          )} />
          <ul className="mt-4 flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]">
            {g.items.map((p) => <li key={p.slug} className="w-64 shrink-0 snap-start"><ProductButton more p={p} on={on === p.slug} onPick={() => pick(p.slug)} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Demo({ style }: { style: Style }) {
  const groups = useGroups();
  const [on, setOn] = useState("chatgpt-plus");
  const View = style === "sections" ? Sections : style === "jump" ? Jump : Shelves;
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-label="فهرست اکانت‌ها"><View groups={groups} on={on} pick={setOn} /></section>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 py-12 text-center dark:border-white/15 dark:bg-[#0E1424]">
          <Sparkles aria-hidden className="mx-auto h-7 w-7 text-violet-600 dark:text-violet-400" />
          <p className="mt-3 font-semibold text-slate-900 dark:text-white">پنل خرید (همان پنل فعلی)</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">پلن‌ها و دکمه خرید اکانتِ انتخاب‌شده</p>
        </div>
      </div>
    </div>
  );
}

const Fa = ({ style }: { style: Style }) => <LocaleProvider locale="fa"><div dir="rtl" className="bg-slate-50 dark:bg-[#070B14]"><MoneyProvider currency="toman"><Demo style={style} /></MoneyProvider></div></LocaleProvider>;
export const SplitSections = () => <Fa style="sections" />;
export const SplitJump = () => <Fa style="jump" />;
export const SplitShelves = () => <Fa style="shelves" />;
