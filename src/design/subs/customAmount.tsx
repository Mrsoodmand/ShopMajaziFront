"use client";
import { useId, useMemo, useState, type ReactNode } from "react";
import { ArrowDownUp, ChevronDown, Info } from "lucide-react";
import { MoneyProvider, useMoney } from "@/lib/money";
import { LocaleProvider, useT } from "@/i18n/client";
import type { SubProduct } from "@/content/subs-en";
import { ActivationBadge, Tile } from "./parts";
import { planTones, PLAN_TONE } from "./planSelect";
import { field, primary } from "../googleVoice/clean";

// «مبلغ دلخواه»: a subscription with no plans where the buyer picks a currency and types the amount (e.g. topping
// up a LightNode balance). The admin turns it on per product (admin › اکانت‌ها) with the currencies offered and a
// minimum / maximum; the server prices it as amount × market rate × (1 + product profit), like a plan.
// Gallery section "subs-custom-amount": four versions of panel J's buy box for such a product, each next to the
// catalog card it gets on /accounts («مبلغ دلخواه» in place of «از … تومان»). Rates and limits are examples.
// Picked: A (2026-11-29); live in subs/amountPicker.tsx.
// segmented (A): currency as segments, the amount, quick amounts, the total.
// inline (B): one field with the currency picker inside it, and the rate under it.
// tiles (C): currency tiles that show their rate, then the amount with a slider.
// budget (D): type the foreign amount or the toman you want to spend; the other side follows.
type Style = "segmented" | "inline" | "tiles" | "budget";

type Cur = { code: string; name: string; sign: string; rate: number };
const PROFIT = 0.1;
const currencies: Cur[] = [
  { code: "USD", name: "دلار", sign: "$", rate: 305_000 },
  { code: "EUR", name: "یورو", sign: "€", rate: 330_980 },
  { code: "USDT", name: "تتر", sign: "₮", rate: 308_000 },
].map((c) => ({ ...c, rate: Math.round((c.rate * (1 + PROFIT)) / 10) * 10 }));
const MIN = 5;
const MAX = 500;
const QUICK = [10, 25, 50, 100];

const product: SubProduct = {
  slug: "light-node-charge", name: "Light Node", cat: "other", letter: "L", color: "#1e69d2",
  tagline: "سرور مجازی در کشور دلخواه، با پرداخت ریالی", activation: "login", delivery: "", plans: [], fields: [], notes: [],
};

const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";
// Persian / Arabic digits and the Persian decimal sign typed on a phone keyboard → a number.
const parse = (s: string) => {
  const n = Number(s.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String(AR.indexOf(d))).replace(/[٫,]/g, ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && s.trim() !== "" ? n : null;
};
const fa = (n: number) => n.toLocaleString("fa-IR", { maximumFractionDigits: 2 });

function useAmount(initial = 25) {
  const [cur, setCur] = useState(currencies[0]);
  const [text, setText] = useState(String(initial));
  const amount = parse(text);
  const error = amount === null ? "مبلغ را وارد کنید." : amount < MIN || amount > MAX ? `مبلغ باید بین ${fa(MIN)} تا ${fa(MAX)} ${cur.name} باشد.` : null;
  const total = amount && !error ? Math.round((amount * cur.rate) / 1000) * 1000 : 0;
  return { cur, setCur, text, setText, amount, error, total };
}
type A = ReturnType<typeof useAmount>;

const label = "text-sm font-semibold text-slate-900 dark:text-white";
const muted = "text-xs text-slate-500 dark:text-slate-400";

function Segments({ a }: { a: A }) {
  const name = useId();
  const tone = planTones[PLAN_TONE];
  return (
    <fieldset>
      <legend className={label}>ارز</legend>
      <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
        {currencies.map((c) => {
          const on = a.cur.code === c.code;
          return (
            <label key={c.code} className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-2 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-600 ${on ? `bg-white shadow-sm dark:bg-white/15 ${tone.price}` : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`}>
              <input type="radio" name={name} checked={on} onChange={() => a.setCur(c)} className="sr-only" />
              {c.name}<span aria-hidden className="text-xs opacity-60">{c.sign}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function AmountField({ a, id, children, wide = false }: { a: A; id: string; children?: ReactNode; wide?: boolean }) {
  return (
    <div className="relative mt-1.5">
      <input id={id} inputMode="decimal" value={a.text} onChange={(e) => a.setText(e.target.value)} aria-invalid={!!a.error} aria-describedby={`${id}-hint`}
        className={`${field} py-2.5 ${wide ? "pe-28" : "pe-16"} text-[17px] font-semibold tabular-nums ${a.error ? "!border-rose-500" : ""}`} />
      {children ?? <span className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-sm font-semibold text-slate-500">{a.cur.name}</span>}
    </div>
  );
}

function Hint({ a, id }: { a: A; id: string }) {
  return a.error
    ? <p id={`${id}-hint`} className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{a.error}</p>
    : <p id={`${id}-hint`} className={`mt-1.5 ${muted}`}>از {fa(MIN)} تا {fa(MAX)} {a.cur.name}</p>;
}

function Quick({ a }: { a: A }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {QUICK.map((q) => {
        const on = a.amount === q;
        return (
          <button key={q} type="button" onClick={() => a.setText(String(q))} aria-pressed={on}
            className={`rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${on ? "border-violet-700 bg-violet-50 text-violet-800 dark:border-violet-400 dark:bg-violet-500/15 dark:text-violet-200" : "border-slate-200 text-slate-700 hover:border-slate-400 dark:border-white/15 dark:text-slate-300"}`}>
            {fa(q)} {a.cur.sign}
          </button>
        );
      })}
    </div>
  );
}

function Rate({ a }: { a: A }) {
  const usd = useMoney().format;
  return <p className={muted}>هر ۱ {a.cur.name} = {usd(a.cur.rate)}</p>;
}

function Total({ a }: { a: A }) {
  const t = useT();
  const usd = useMoney().format;
  return (
    <div aria-live="polite" className="flex items-baseline justify-between gap-3 border-t border-dashed border-slate-300 pt-2 text-sm dark:border-white/15">
      <span className="font-semibold text-slate-900 dark:text-white">{t("Total")}{a.amount && !a.error ? <span className="ms-1 font-normal text-slate-500 dark:text-slate-400">· شارژ {fa(a.amount)} {a.cur.name}</span> : null}</span>
      <span className="font-display text-lg font-bold tabular-nums text-slate-900 dark:text-white">{a.total ? usd(a.total) : "—"}</span>
    </div>
  );
}

function Login() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="block"><span className="text-sm font-semibold text-slate-900 dark:text-white">ایمیل حساب</span><input type="email" dir="ltr" placeholder="you@example.com" className={`${field} mt-1.5 py-2.5 text-[15px]`} /></label>
      <label className="block"><span className="text-sm font-semibold text-slate-900 dark:text-white">کلمه عبور</span><input type="password" dir="ltr" className={`${field} mt-1.5 py-2.5 text-[15px]`} /></label>
    </div>
  );
}

// A: segments, amount, quick amounts.
function Segmented({ a }: { a: A }) {
  const id = useId();
  return (
    <>
      <Segments a={a} />
      <div>
        <label htmlFor={id} className={label}>مبلغ شارژ</label>
        <AmountField a={a} id={id} />
        <Hint a={a} id={id} />
        <Quick a={a} />
      </div>
    </>
  );
}

// B: the currency picker sits inside the amount field.
function Inline({ a }: { a: A }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={label}>چقدر شارژ می‌کنید؟</label>
      <AmountField a={a} id={id} wide>
        <span className="absolute inset-y-1.5 end-1.5 flex">
          <select aria-label="ارز" value={a.cur.code} onChange={(e) => a.setCur(currencies.find((c) => c.code === e.target.value)!)}
            className="appearance-none rounded-lg bg-slate-100 pe-7 ps-3 text-sm font-semibold text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 dark:bg-white/10 dark:text-slate-100">
            {currencies.map((c) => <option key={c.code} value={c.code}>{c.name} {c.sign}</option>)}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute end-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        </span>
      </AmountField>
      <Hint a={a} id={id} />
      <div className="mt-2 flex items-center gap-1.5"><Info aria-hidden className="h-3.5 w-3.5 text-slate-400" /><Rate a={a} /></div>
    </div>
  );
}

// C: currency tiles with their rate, then the amount with a slider.
function Tiles({ a }: { a: A }) {
  const id = useId();
  const name = useId();
  const usd = useMoney().format;
  const tone = planTones[PLAN_TONE];
  return (
    <>
      <fieldset>
        <legend className={label}>با چه ارزی شارژ می‌کنید؟</legend>
        <div className="mt-2 space-y-1.5">
          {currencies.map((c) => {
            const on = a.cur.code === c.code;
            return (
              <label key={c.code} className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-600 ${on ? tone.row : "border-slate-200 text-slate-700 hover:border-slate-400 dark:border-white/15 dark:text-slate-300"}`}>
                <input type="radio" name={name} checked={on} onChange={() => a.setCur(c)} className="sr-only" />
                <span className="flex items-center gap-2 font-semibold"><span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-slate-100 text-xs dark:bg-white/10">{c.sign}</span>{c.name}</span>
                <span className={`whitespace-nowrap text-xs tabular-nums ${on ? tone.price : "text-slate-500 dark:text-slate-400"}`}>هر ۱ {c.name}: {usd(c.rate)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div>
        <label htmlFor={id} className={label}>مبلغ شارژ</label>
        <AmountField a={a} id={id} />
        <input type="range" aria-label="مبلغ شارژ" min={MIN} max={MAX} step={5} value={a.amount && !a.error ? a.amount : MIN} onChange={(e) => a.setText(e.target.value)} className="mt-3 w-full accent-violet-700" />
        <div className={`flex justify-between ${muted}`}><span>{fa(MIN)} {a.cur.sign}</span><span>{fa(MAX)} {a.cur.sign}</span></div>
        {a.error && <Hint a={a} id={id} />}
      </div>
    </>
  );
}

// D: type either side; the other follows.
function Budget({ a }: { a: A }) {
  const usd = useMoney().format;
  const id = useId();
  const [toman, setToman] = useState(false);
  const [budget, setBudget] = useState("");
  // Toman side: the amount follows the budget, rounded down to cents.
  const fromBudget = useMemo(() => { const b = parse(budget); return b ? Math.floor((b / a.cur.rate) * 100) / 100 : null; }, [budget, a.cur.rate]);
  const flip = () => {
    if (!toman) setBudget(a.total ? String(a.total) : "");
    else if (fromBudget) a.setText(String(fromBudget));
    setToman(!toman);
  };
  const onBudget = (v: string) => { setBudget(v); const b = parse(v); a.setText(b ? String(Math.floor((b / a.cur.rate) * 100) / 100) : ""); };
  return (
    <>
      <Segments a={a} />
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor={id} className={label}>{toman ? "چقدر می‌خواهید بپردازید؟" : "مبلغ شارژ"}</label>
          <button type="button" onClick={flip} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-violet-800 hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-violet-500/10">
            <ArrowDownUp aria-hidden className="h-3.5 w-3.5" />{toman ? `به ${a.cur.name} بنویسم` : "به تومان بنویسم"}
          </button>
        </div>
        {toman ? (
          <div className="relative mt-1.5">
            <input id={id} inputMode="numeric" value={budget} onChange={(e) => onBudget(e.target.value)} className={`${field} py-2.5 pe-16 text-[17px] font-semibold tabular-nums`} />
            <span className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-sm font-semibold text-slate-500">تومان</span>
          </div>
        ) : <AmountField a={a} id={id} />}
        <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:bg-white/5 dark:text-slate-300">
          {toman
            ? <>حسابتان <b className="tabular-nums">{fromBudget ? fa(fromBudget) : "—"} {a.cur.name}</b> شارژ می‌شود.</>
            : <>می‌پردازید: <b className="tabular-nums">{a.total ? usd(a.total) : "—"}</b></>}
        </p>
        <Hint a={a} id={id} />
      </div>
    </>
  );
}

const bodies: Record<Style, (p: { a: A }) => ReactNode> = { segmented: Segmented, inline: Inline, tiles: Tiles, budget: Budget };

function Panel({ style }: { style: Style }) {
  const t = useT();
  const Body = bodies[style];
  const a = useAmount();
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <Tile p={product} size="sm" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base font-bold leading-tight text-slate-900 dark:text-white">{product.name}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400"><ActivationBadge p={product} /></p>
        </div>
      </div>
      <Body a={a} />
      <Login />
      {style !== "budget" && <Total a={a} />}
      <button type="button" className={`${primary} w-full !py-3`}>{t("Continue")}</button>
    </div>
  );
}

// The catalog card on /accounts for such a product: «مبلغ دلخواه» where plans show «از … تومان».
function Card() {
  const hex = product.color;
  return (
    <div style={{ backgroundImage: `linear-gradient(color-mix(in srgb, ${hex} 9%, transparent), color-mix(in srgb, ${hex} 9%, transparent))` }}
      className="relative flex flex-col overflow-hidden rounded-3xl border-2 border-violet-700 bg-white p-5 dark:border-violet-400 dark:bg-[#0E1424]">
      <span aria-hidden style={{ backgroundColor: hex }} className="pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full opacity-15 blur-2xl" />
      <Tile p={product} />
      <span className="mt-4 block font-display text-lg font-bold text-slate-900 dark:text-white">{product.name}</span>
      <span className="mt-1 block text-sm text-slate-700 dark:text-slate-300">{product.tagline}</span>
      <span className="mb-5 mt-4 flex"><ActivationBadge p={product} /></span>
      <span className="mt-auto flex items-baseline justify-between gap-3 border-t border-slate-900/10 pt-4 text-sm dark:border-white/10">
        <span className="text-slate-700 dark:text-slate-300"><b className="font-display text-base text-slate-900 dark:text-white">مبلغ دلخواه</b> · از {fa(MIN)} دلار</span>
        <span className="font-semibold text-violet-800 dark:text-violet-300">اطلاعات بیشتر</span>
      </span>
    </div>
  );
}

function Demo({ style }: { style: Style }) {
  const box = "rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-[#0E1424]";
  return (
    <div className="mx-auto grid w-full max-w-3xl items-start gap-6 px-4 py-8 md:grid-cols-[1fr_24rem]">
      <div className="max-w-xs"><p className="mb-2 text-xs font-semibold text-slate-500">کارت در فهرست اکانت‌ها</p><Card /></div>
      <section className={box}><Panel style={style} /></section>
    </div>
  );
}
const Fa = ({ style }: { style: Style }) => <LocaleProvider locale="fa"><div dir="rtl" className="bg-slate-50 dark:bg-[#070B14]"><MoneyProvider currency="toman"><Demo style={style} /></MoneyProvider></div></LocaleProvider>;
export const AmountSegmented = () => <Fa style="segmented" />;
export const AmountInline = () => <Fa style="inline" />;
export const AmountTiles = () => <Fa style="tiles" />;
export const AmountBudget = () => <Fa style="budget" />;
