// Cookie that turns on the shopping-assistant widget preview for one browser (value "1", "2" or "3", the offer shown).
// Kept out of the client module so the server layout can import the plain string (see design/service/heroPreview.ts).
export const CHAT_PREVIEW_COOKIE = "chat-preview";
export const CHAT_OFFERS = ["1", "2", "3"] as const;
export type ChatOffer = (typeof CHAT_OFFERS)[number];
export const isChatOffer = (v: string | undefined): v is ChatOffer => !!v && (CHAT_OFFERS as readonly string[]).includes(v);
