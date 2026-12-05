"use client";

import { CHAT_PREVIEW_COOKIE, type ChatOffer } from "@/design/chat/preview";

// Sets the preview cookie and opens the home page with that offer's widget on it.
export default function OfferSwitch({ offer, active }: { offer: ChatOffer; active: boolean }) {
  function go() {
    document.cookie = `${CHAT_PREVIEW_COOKIE}=${offer}; path=/; max-age=2592000; samesite=lax`;
    location.href = "/";
  }
  return (
    <button type="button" onClick={go} className={`rounded-full px-4 py-1.5 text-xs font-semibold ${active ? "bg-indigo-400 text-indigo-950" : "border border-white/20 text-white hover:bg-white/10"}`}>
      {active ? "Previewing · open site" : "Preview on site"}
    </button>
  );
}
