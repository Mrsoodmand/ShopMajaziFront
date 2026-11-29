"use client";
import { useId } from "react";
import { useT } from "@/i18n/client";
import { field } from "../googleVoice/clean";
import { planTones, PLAN_TONE } from "./planSelect";
import { parseAmount, quickAmounts, type Subs } from "./parts";

// «مبلغ دلخواه» in the buy box (gallery subs-custom-amount A, chosen 2026-11-29): the currencies the admin allowed as
// segments, the amount with its limits, and quick amounts. The total under it (Receipt) follows as the buyer types.
// State lives in useSubs (currency, amountText); the backend prices and checks it again (AccountOrders::spec).
export function AmountPicker({ s }: { s: Subs }) {
  const t = useT();
  const name = useId();
  const tone = planTones[PLAN_TONE];
  const list = s.product?.amount?.currencies ?? [];
  const cur = s.currency;
  if (!cur) return null;
  const error = s.errors.amount;
  const typed = parseAmount(s.amountText);
  return (
    <div className="space-y-4">
      {list.length > 1 && (
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900 dark:text-white">{t("Currency")}</legend>
          <div className={`mt-2 grid gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5 ${list.length === 2 ? "grid-cols-2" : list.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
            {list.map((c) => {
              const on = c.id === cur.id;
              return (
                <label key={c.id} className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-2 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-600 dark:has-[:focus-visible]:ring-violet-400 ${on ? `bg-white shadow-sm dark:bg-white/15 ${tone.price}` : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`}>
                  <input type="radio" autoComplete="off" name={name} checked={on} onChange={() => s.setCurrency(c)} className="sr-only" />
                  {c.name}<span aria-hidden className="text-xs opacity-60">{c.sign}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      <div>
        <label htmlFor="sub-amount" className="text-sm font-semibold text-slate-900 dark:text-white">{t("Top-up amount")}</label>
        <div className="relative mt-1.5">
          <input id="sub-amount" inputMode="decimal" autoComplete="off" value={s.amountText} onChange={(e) => s.setAmountText(e.target.value)}
            aria-invalid={!!error} aria-describedby="sub-amount-hint"
            className={`${field} py-2.5 pe-16 text-[17px] font-semibold tabular-nums ${error ? "!border-rose-600 dark:!border-rose-400" : ""}`} />
          <span className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-sm font-semibold text-slate-500 dark:text-slate-400">{cur.name}</span>
        </div>
        {error
          ? <p id="sub-amount-hint" className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">{error}</p>
          : <p id="sub-amount-hint" className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{t("From {0} to {1} {2}", { 0: t.num(cur.min), 1: t.num(cur.max), 2: cur.name })}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {quickAmounts(cur).map((q) => {
            const on = typed === q;
            return (
              <button key={q} type="button" onClick={() => s.setAmountText(String(q))} aria-pressed={on}
                className={`rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${on ? "border-violet-700 bg-violet-50 text-violet-800 dark:border-violet-400 dark:bg-violet-500/15 dark:text-violet-200" : "border-slate-200 text-slate-700 hover:border-slate-400 dark:border-white/15 dark:text-slate-300 dark:hover:border-white/40"}`}>
                {t.num(q)} {cur.sign}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
