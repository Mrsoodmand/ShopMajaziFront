"use client";
import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import { useT } from "@/i18n/client";

// A field's guide text («فقط برای فعال‌سازی پلن…») behind an ⓘ next to its label, instead of a line under it.
// Opens on hover, keyboard focus or tap; Escape or a tap elsewhere closes it. The text stays in the page (only faded
// out), so the field's aria-describedby still reads it to screen readers.
export function FieldTip({ id, label, text }: { id: string; label: string; text: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <span ref={box} className="group relative inline-flex">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-describedby={id} aria-label={t("About {0}", { 0: label })}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 dark:text-slate-400 dark:hover:text-white dark:focus-visible:ring-violet-400">
        <Info aria-hidden className="h-4 w-4" />
      </button>
      <span id={id} role="tooltip"
        className={`absolute start-0 top-full z-20 mt-1.5 w-max max-w-[15rem] rounded-lg bg-slate-900 px-3 py-2 text-xs font-normal leading-5 text-white shadow-lg transition-opacity dark:bg-slate-700 ${open ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:opacity-100"}`}>
        {text}
      </span>
    </span>
  );
}
