// Content for the sections shared by every service page: how to use, the long-form content area, comments, FAQ and
// related blog posts. One entry per service; a new service only needs a new entry here.
// PLACEHOLDER text and comments: the live site will load comments from the Laravel `comments` table (type "page",
// approved only) and the content/FAQ from each page's settings.

import type { BlogCat } from "./blog-en";
import { gvFaq } from "./google-voice-en";
import { rentFaq } from "./rent-en";
import { appleFaq } from "./apple-en";
import { subBySlug, subsFaq, type SubProduct } from "./subs-en";
import { makeT, type T } from "@/i18n/translate";
import { adSteps, tgFaq } from "./telegram-en";

// "apple-id" is the general Apple ID page; "apple-id-usa" and "apple-id-custom" have their own content so the three
// addresses aren't duplicates of each other for search engines.
export type ServiceId = "virtual-number" | "rent-number" | "google-voice" | "apple-id" | "apple-id-usa" | "apple-id-custom" | "subscriptions" | "verification" | "telegram-stars" | "telegram-premium" | "telegram-ads";

// `verified`: written by the buyer from their delivered order (Back: App\Services\OrderReviews).
export type ServiceComment = { id: string; name: string; date: string; text: string; verified?: boolean; replies?: { name: string; date: string; text: string; staff?: boolean }[] };

export type ServiceExtras = {
  name: string;
  howTo: { title: string; text: string }[];
  content: { id: string; title: string; paragraphs: string[] }[];
  faq: { q: string; a: string }[];
  comments: ServiceComment[];
  blogCat: BlogCat;
};

const otpFaq = [
  { q: "What is a virtual number for verification?", a: "A temporary phone number that receives one SMS code, so you can sign up for an app without using your own SIM." },
  { q: "What if the code never arrives?", a: "If no SMS arrives within 20 minutes, the number is cancelled and the full amount goes back to your wallet automatically." },
  { q: "Can I use the number again later?", a: "A one-time number is for one code. To log in again later, rent a number for 7 to 30 days instead." },
  { q: "Which apps does it work with?", a: "More than 2,000, including WhatsApp, Telegram, Google, Instagram and ChatGPT." },
  { q: "How do I choose the best country?", a: "Don't go for the cheapest one by default. A slightly more expensive number that works on the first try saves time." },
];

const support = (text: string) => ({ name: "ShopMajazi support", date: "", text, staff: true });

export const serviceExtras: Record<ServiceId, ServiceExtras> = {
  "virtual-number": {
    name: "Virtual Number",
    howTo: [
      { title: "Choose the app", text: "Pick the app you want to verify, like WhatsApp or Telegram." },
      { title: "Choose country and operator", text: "Each one shows its price." },
      { title: "Enter the number in the app", text: "Copy the number and paste it where the app asks for your phone." },
      { title: "Copy your code", text: "The SMS code appears on the order page within seconds. No code means a refund." },
    ],
    content: [
      { id: "what", title: "What is a virtual number?", paragraphs: [
        "A virtual number is a real phone number that lives online instead of in a SIM card. You rent it for a few minutes, use it to receive one verification SMS, and it's gone. Your personal number never touches the app.",
        "It's the quickest way to create an account on WhatsApp, Telegram, Google or thousands of other services, from any country, without a local SIM.",
      ] },
      { id: "why", title: "Why use one?", paragraphs: [
        "Privacy is the big one: apps can't link the account to your personal phone. It also helps when an app isn't available with your own number, or when you manage several accounts for work.",
      ] },
      { id: "choose", title: "How to choose a country", paragraphs: [
        "Countries close to where you are tend to trigger fewer extra checks later. If a number doesn't work, try another country.",
        "If a number doesn't receive a code, it's cancelled automatically and the money returns to your wallet, so trying another country costs nothing.",
      ] },
      { id: "safe", title: "Keeping your account safe", paragraphs: [
        "After signing up, turn on two-step verification in the app and add a recovery email. That way you never need the same number again to get back in.",
      ] },
    ],
    faq: otpFaq,
    comments: [
      { id: "c1", name: "Ali R.", date: "2 days ago", text: "The Telegram code came in about 20 seconds. Second time buying here.", replies: [support("Thanks Ali, glad it worked first time!")] },
      { id: "c2", name: "Neda K.", date: "1 week ago", text: "First country didn't get a code, but the refund was instant and the second one worked." },
      { id: "c3", name: "Customer M.", date: "2 weeks ago", text: "Does it work for WhatsApp Business too?", replies: [support("Yes, choose WhatsApp when buying; the same code works for both apps.")] },
    ],
    blogCat: "numbers",
  },
  "rent-number": {
    name: "Rent Number",
    howTo: [
      { title: "Choose all apps or one app", text: "All apps takes SMS from any sender; one app is cheaper." },
      { title: "Pick the period and country", text: "From one week to a month. Longer is cheaper per day." },
      { title: "Use the number anywhere", text: "Sign up or log in as often as you need during the rental." },
      { title: "Read every SMS", text: "Messages show up in your inbox here. Extend before it ends to keep the number." },
    ],
    content: [
      { id: "what", title: "What is a rented number?", paragraphs: [
        "A rented number stays yours for the whole rental, from a week to a month. Every SMS sent to it lands in your inbox, so you can log in again, reset a password or verify several accounts with the same number.",
      ] },
      { id: "vs", title: "Rent or one-time number?", paragraphs: [
        "If you need one code, a one-time virtual number is cheaper. If the app may ask you to verify again, or you're setting up more than one service, renting saves you from losing access later.",
      ] },
      { id: "methods", title: "All apps or one app", paragraphs: [
        "An all-apps rental receives messages from any sender. A one-app rental only receives that app's codes and costs less. Pick one app if you know exactly what you need it for.",
      ] },
      { id: "end", title: "When the rental ends", paragraphs: [
        "Extend any time before the end date and the number stays the same. Once a rental ends, the number may go to someone else, so move important accounts to a permanent number like Google Voice.",
      ] },
    ],
    faq: rentFaq,
    comments: [
      { id: "c1", name: "Sina T.", date: "3 days ago", text: "Rented a UK number for a month to verify a few accounts. Every code came through.", replies: [support("Thanks Sina! You can extend it from your orders any time.")] },
      { id: "c2", name: "Customer P.", date: "2 weeks ago", text: "The one-app option is a nice touch, cheaper for just WhatsApp." },
    ],
    blogCat: "numbers",
  },
  "google-voice": {
    name: "Google Voice",
    howTo: [
      { title: "Pick your number", text: "Search by city, area code or digits you like." },
      { title: "Pay once", text: "Wallet, card or crypto. No monthly fee." },
      { title: "Sign in to Google Voice", text: "Use the Gmail and password from your order in the Voice app or voice.google.com." },
      { title: "Make it yours", text: "Change the password and recovery email, and use the number every few weeks." },
    ],
    content: [
      { id: "what", title: "What is Google Voice?", paragraphs: [
        "Google Voice is a US phone service from Google. Your number rings in an app on your phone or computer, so you can call, text and receive verification codes from anywhere in the world.",
        "Each number we sell comes on its own Google account, which you take over completely.",
      ] },
      { id: "uses", title: "What people use it for", paragraphs: [
        "A permanent US number for banks and services that need one, a second number for work, or a way to keep receiving codes for years without renting again.",
      ] },
      { id: "keep", title: "Keeping the number", paragraphs: [
        "Google may reclaim numbers that aren't used for about three months. Make a call or send a text every few weeks and the number stays yours.",
      ] },
    ],
    faq: gvFaq,
    comments: [
      { id: "c1", name: "Reza M.", date: "5 days ago", text: "Got a 415 number, logged in on my phone in a minute. Calls work fine from abroad.", replies: [support("Great to hear, Reza. Remember to use it every few weeks.")] },
      { id: "c2", name: "Customer S.", date: "3 weeks ago", text: "Can I change the recovery email?", replies: [support("Yes, and you should: Google Account → Security → Recovery email.")] },
    ],
    blogCat: "numbers",
  },
  "apple-id": {
    name: "Apple ID",
    howTo: [
      { title: "Choose ready or custom", text: "Ready arrives instantly; custom is made with your own name and email." },
      { title: "Pay", text: "Wallet, card or crypto." },
      { title: "Sign in on your device", text: "Use the Apple ID and password from your order in the App Store or Settings." },
      { title: "Secure it", text: "Change the password and security questions to your own." },
    ],
    content: [
      { id: "why", title: "Why a US Apple ID?", paragraphs: [
        "Many apps, games and subscriptions are only in the US App Store. A US Apple ID lets you download them on any iPhone, iPad or Mac, wherever you live.",
      ] },
      { id: "ready-custom", title: "Ready or custom?", paragraphs: [
        "A ready Apple ID is created in advance and delivered the moment you pay. A custom one is made with your own name, email and birthday, which makes it easier to recover later and better for long-term use.",
      ] },
      { id: "after", title: "After you sign in", paragraphs: [
        "Change the password and security questions, add a trusted phone number, and turn on two-factor authentication. Your purchases and iCloud data then stay under your control.",
      ] },
    ],
    faq: appleFaq,
    comments: [
      { id: "c1", name: "Mina A.", date: "1 day ago", text: "Custom Apple ID with my own email arrived in about 8 minutes. Very clear guide.", replies: [support("Thank you Mina!")] },
      { id: "c2", name: "Customer H.", date: "1 week ago", text: "Bought 3 ready ones for the family, all worked on the first sign-in." },
      { id: "c3", name: "Arash N.", date: "2 weeks ago", text: "Can I add a credit card later?", replies: [support("Yes, any payment method the US App Store accepts can be added in your account settings.")] },
    ],
    blogCat: "apple",
  },
  "apple-id-usa": {
    name: "USA Apple ID",
    howTo: [
      { title: "Choose how many", text: "One for yourself, up to ten for family, or a partner pack." },
      { title: "Pay", text: "The Apple ID is delivered the moment payment goes through." },
      { title: "Sign in", text: "On iPhone: Settings → Sign in, or sign in only to the App Store to keep your own iCloud." },
      { title: "Change the password", text: "Set your own password and security answers right away." },
    ],
    content: [
      { id: "what", title: "What is a ready USA Apple ID?", paragraphs: [
        "It's a United States Apple ID created and verified in advance, so it can be delivered instantly. You get the email, password, date of birth and security answers, and it works on any iPhone, iPad or Mac.",
      ] },
      { id: "store", title: "Using only the App Store", paragraphs: [
        "You don't have to change the Apple ID on your whole phone. In Settings → your name → Media & Purchases, sign out and sign in with the US account. Your photos, contacts and iCloud stay on your own Apple ID; only App Store downloads use the US one.",
      ] },
      { id: "bulk", title: "Buying several at once", paragraphs: [
        "Families and small businesses often buy a few at a time. For 30 or more, partner packs cost less per Apple ID and are delivered together, with a download of all the logins.",
      ] },
      { id: "limits", title: "What a ready Apple ID can't do", paragraphs: [
        "The email address belongs to the account we created, so password recovery goes through the security questions. If you want the account under your own email and name from day one, choose a custom Apple ID instead.",
      ] },
    ],
    faq: [
      { q: "How fast is a ready USA Apple ID delivered?", a: "Instantly. The login appears on your order page as soon as payment goes through." },
      { q: "Can I use it only for the App Store?", a: "Yes. Sign in under Media & Purchases and keep your own Apple ID for iCloud, photos and messages." },
      { q: "Can I buy more than ten?", a: "Yes, with partner packs of 30, 50, 100 or 200, which cost less per Apple ID." },
      { q: "What if the login doesn't work?", a: "Tell support from your order page; we check it right away and replace it or refund you." },
    ],
    comments: [
      { id: "c1", name: "Kian F.", date: "4 days ago", text: "Signed in to the App Store only, kept my own iCloud. Exactly what I needed for one US app.", replies: [support("That's the way we recommend, thanks Kian!")] },
      { id: "c2", name: "Customer L.", date: "2 weeks ago", text: "Bought a pack of 30 for my shop, all delivered together with a spreadsheet." },
    ],
    blogCat: "apple",
  },
  "apple-id-custom": {
    name: "Custom Apple ID",
    howTo: [
      { title: "Enter your details", text: "First and last name, the email you want to use and your date of birth." },
      { title: "Pick a password, or skip", text: "Leave it empty and we'll create a strong one." },
      { title: "Pay and wait about 10 minutes", text: "We create the Apple ID with your details; you can leave the page." },
      { title: "Sign in", text: "Use your own email and the password from your order." },
    ],
    content: [
      { id: "what", title: "What is a custom Apple ID?", paragraphs: [
        "A custom Apple ID is a United States Apple ID created especially for you, with your own first and last name, your own email address and your own date of birth. From day one, the account is under your details.",
      ] },
      { id: "why", title: "Why your own email matters", paragraphs: [
        "Apple sends password resets and security alerts to the account's email. With your own address, you can always recover the account yourself, which makes a custom Apple ID the better choice for long-term use, purchases and iCloud.",
      ] },
      { id: "details", title: "Which details to use", paragraphs: [
        "Use your real name and an email address you can open; Apple may send a confirmation to it. Your date of birth must make you at least 13. If you choose a password, it needs 8 or more characters with an uppercase letter, a lowercase letter and a number.",
      ] },
      { id: "timing", title: "How long it takes", paragraphs: [
        "Most custom Apple IDs are ready in about 10 minutes. The login appears on your order page and you can leave the page in the meantime.",
      ] },
    ],
    faq: [
      { q: "How long does a custom Apple ID take?", a: "About 10 minutes on average. The login appears on your order page when it's ready." },
      { q: "Does my email need to be new?", a: "It must not already be used for another Apple ID. Any email address you can open works, including Gmail or Outlook." },
      { q: "Do I have to give a password?", a: "No. Leave it empty and we create a strong one; you can change it any time." },
      { q: "Can I change my name or birthday later?", a: "Name yes, in your Apple account settings. Apple doesn't let you change the date of birth on most accounts, so enter it correctly." },
    ],
    comments: [
      { id: "c1", name: "Sara T.", date: "2 days ago", text: "Made with my Outlook address, ready in 9 minutes. Recovery emails come to me now.", replies: [support("Glad it's all yours, Sara!")] },
      { id: "c2", name: "Customer D.", date: "1 week ago", text: "Can I use an email that already had an Apple ID?", replies: [support("No, the email has to be new to Apple. Any other address you can open works.")] },
    ],
    blogCat: "apple",
  },
  "telegram-stars": {
    name: "Telegram Stars",
    howTo: [
      { title: "Enter the username", text: "Yours or a friend's. We check the account exists before anything is sent." },
      { title: "Choose how many Stars", text: "Pick a pack or type any amount from 50 to 100,000. From 1,000 Stars each one costs less." },
      { title: "Pay", text: "Wallet, card or crypto." },
      { title: "Open Telegram", text: "The Stars arrive in 1 to 5 minutes. Check them in Settings, then My Stars." },
    ],
    content: [
      { id: "what", title: "What are Telegram Stars?", paragraphs: [
        "Stars are Telegram's own currency. You use them to pay inside bots and mini apps, send collectible gifts, react to posts with paid reactions and unlock paid photos and videos from creators.",
      ] },
      { id: "why", title: "Why buy them here?", paragraphs: [
        "Buying Stars inside Telegram needs an app-store payment or a Fragment account with TON. Here you pay with your wallet, a local card or crypto, and we send the Stars straight to the username you enter. We never ask for your login or a code.",
      ] },
      { id: "price", title: "Pay less for bigger orders", paragraphs: [
        "The price per Star drops as the order grows: about 6% less from 1,000 Stars, 10% from 5,000 and 14% from 25,000. The saving shows on each pack and in your order before you pay.",
      ] },
    ],
    faq: tgFaq.stars,
    comments: [
      { id: "c1", name: "Reza K.", date: "2 days ago", text: "Sent 1,000 Stars to my brother's account, arrived in about two minutes.", replies: [support("Thanks Reza, glad it was quick!")] },
      { id: "c2", name: "Customer S.", date: "5 days ago", text: "Good that it checks the username first, I had a typo and it caught it." },
      { id: "c3", name: "Nazanin T.", date: "1 week ago", text: "Can I use the Stars in any bot?", replies: [support("Yes, in any bot or mini app that accepts Telegram Stars.")] },
    ],
    blogCat: "telegram",
  },
  "telegram-premium": {
    name: "Telegram Premium",
    howTo: [
      { title: "Choose who it's for", text: "Your own account or a friend's. Either way we only need the username." },
      { title: "Pick 3, 6 or 12 months", text: "Longer plans cost less per month." },
      { title: "Pay", text: "Wallet, card or crypto." },
      { title: "Open Telegram", text: "Premium is active in a few minutes. A gift arrives as a message from Telegram." },
    ],
    content: [
      { id: "what", title: "What Telegram Premium adds", paragraphs: [
        "Premium removes ads in public channels, doubles upload size to 4 GB, lifts download speed limits, turns voice messages into text and doubles most limits, from folders to pinned chats. You also get an emoji status, premium stickers and a star next to your name.",
      ] },
      { id: "gift", title: "Gifted to your username", paragraphs: [
        "We send Premium as a Telegram gift to the username you enter, so it lands on the account you already use, with all your chats. We never ask for a password or a login code, and you can send it to a friend the same way.",
      ] },
      { id: "plans", title: "Which plan to choose", paragraphs: [
        "Three months is the easiest way to try it. Twelve months costs the least per month. If you already have Premium, the new months are added after your current period ends.",
      ] },
    ],
    faq: tgFaq.premium,
    comments: [
      { id: "c1", name: "Sina M.", date: "3 days ago", text: "Gifted 12 months to my sister, she had it a few minutes later.", replies: [support("Thanks Sina, enjoy!")] },
      { id: "c2", name: "Customer L.", date: "1 week ago", text: "Activated on my own account, no login needed. Voice to text is great." },
    ],
    blogCat: "telegram",
  },
  // The steps are the page's own "How it works"; the guide only repeats what the form and its help already say.
  // No sample comments: the page shows its real ones (Back: StorefrontCommentController::SLUG_PAGES).
  "telegram-ads": {
    name: "Telegram Ads",
    howTo: adSteps,
    content: [
      { id: "what", title: "What Telegram Ads are", paragraphs: [
        "Telegram Ads are Telegram's own sponsored messages. Your ad is a short text with a button, shown at the end of posts in public channels, inside bots and mini apps, or at the top of Telegram search: right where your audience already spends its time.",
      ] },
      { id: "why", title: "Why run it through us", paragraphs: [
        "Running an ad yourself needs a Telegram Ads account topped up with TON through Fragment. We run your ad in our own account, so you pay from your wallet, a bank card or crypto, and never need TON or Fragment. You send the ad here, we submit it, and you get a report with views and clicks.",
      ] },
      { id: "where", title: "Choosing where it shows", paragraphs: [
        "Channels is the usual choice: pick public channels with more than 1,000 subscribers whose readers fit your offer. 5 to 20 channels on one topic is a good start.",
        "Bots shows the ad to people using the bots and mini apps you name. Search reaches people who type the words you choose. Users reaches people by country and app language, wherever they read.",
      ] },
      { id: "write", title: "Writing an ad Telegram approves", paragraphs: [
        "You have up to 160 characters of plain text, with no emoji. Say what you offer and why it's worth a tap, in the language of the people you want to reach.",
        "Telegram rejects ALL CAPS, \"click here\" and big promises, as well as gambling, adult content, scams and misleading claims. The link can only go to a Telegram channel, a bot or a website.",
      ] },
      { id: "budget", title: "Budget and CPM in plain words", paragraphs: [
        "The budget is the total you pay now, and it's spent as people see the ad. CPM is the price for 1,000 views: a higher CPM is shown first and fills faster, a lower one costs less but may run slowly. Budget ÷ CPM × 1,000 is roughly the views you get.",
        "A daily limit makes the budget last longer. When the ad stops, whatever is left goes back to your wallet.",
      ] },
      { id: "review", title: "After you pay", paragraphs: [
        "Telegram reviews every ad, usually within 24 hours. If it's rejected, we tell you why and help you change it; if it can't be approved, the full budget goes back to your wallet. Once it runs, you can stop it any time.",
      ] },
    ],
    faq: tgFaq.ads,
    comments: [],
    blogCat: "telegram",
  },
  verification: {
    name: "Verification",
    howTo: [
      { title: "Pick a product", text: "A ready verified account, or verifying your own account." },
      { title: "Choose a plan", text: "Each product shows its plans and price." },
      { title: "Send what's asked", text: "Only what the form asks for. Files stay private and are deleted 30 days after the order is done." },
      { title: "Pay and follow it", text: "Our support team does the rest; follow the order on your orders page." },
    ],
    content: [
      { id: "what", title: "Verified accounts and account verification", paragraphs: [
        "Buy an account that's already verified, or have your own account verified. Each product says which it is, what it needs from you and how long it takes.",
      ] },
      { id: "private", title: "Your documents stay private", paragraphs: [
        "Files you send are kept in private storage, never on the website. Only our support team opens them while working on your order, and they are deleted automatically 30 days after it is done.",
      ] },
    ],
    faq: [
      { q: "Who sees my documents?", a: "Only our support team, while they work on your order. They are kept in private storage, never on the website." },
      { q: "When are my files deleted?", a: "30 days after your order is done or cancelled, automatically." },
      { q: "What if it can't be done?", a: "We tell you why, and your money goes back to your wallet." },
    ],
    comments: [],
    blogCat: "guides",
  },
  subscriptions: {
    name: "Subscriptions",
    howTo: [
      { title: "Pick a subscription", text: "Filter by category or search by name." },
      { title: "Choose a plan", text: "Monthly or longer; longer plans cost less per month." },
      { title: "Enter your account", text: "Usually just the email or username of your own account. If a service needs your login to activate it, its page says so." },
      { title: "Pay and enjoy", text: "Each subscription shows how long it takes. Follow the order on your orders page." },
    ],
    content: [
      { id: "what", title: "Premium subscriptions without a foreign card", paragraphs: [
        "Many of the best apps only take international cards. ShopMajazi lets you pay with your wallet, a local card or crypto, and we take care of the subscription for you.",
      ] },
      { id: "own", title: "Always on your own account", paragraphs: [
        "Every subscription is activated on your own account, so your history, playlists and files stay yours. For Claude and Telegram Premium you only give us the email or username; for Spotify, Freepik and TradingView we sign in once to activate the plan, and you change your password afterwards. Each one says which.",
      ] },
      { id: "safe", title: "Safe by design", paragraphs: [
        "Most plans only need your email or username. When a service can only be activated by signing in, we use your login just for that, and you can change your password as soon as it's active. If something stops working before the plan ends, support fixes it, replaces it or refunds the unused time.",
      ] },
    ],
    faq: subsFaq,
    comments: [
      { id: "c2", name: "Customer V.", date: "1 week ago", text: "Spotify yearly plan is great value. Playlists untouched." },
    ],
    blogCat: "guides",
  },
};

// Content for one subscription's own page (/accounts/{slug}), built from the product so every page reads differently
// and isn't a duplicate of /accounts. "subs:{slug}" keys look it up: in the live products when the page has them
// (prices in toman, written with `live.format`), else in the placeholder catalog.
export type LiveSubsExtras = { products: SubProduct[]; format: (n: number) => string };

function subsExtras(slug: string, t: T, live?: LiveSubsExtras): ServiceExtras | null {
  const found = live?.products.find((x) => x.slug === slug);
  const raw = found ? null : subBySlug(slug);
  if (!found && !raw) return null;
  const p = found ?? t.tr(raw!);
  const money = found ? live!.format : t.usd;
  const how = p.activation;
  const field = p.fields.find((f) => !f.options && f.type !== "password");
  // English: "Email of your Spotify account" → "the email of your Spotify account"; Persian uses the field label as is.
  const need = t.locale === "fa" ? (field ? field.label : t("your account email"))
    : field ? (/^your /i.test(field.label) ? `y${field.label.slice(1)}` : `the ${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}`) : "your account email";
  const timed = p.plans.filter((pl) => pl.months > 0);
  const longest = timed.length ? timed.reduce((a, b) => (b.months > a.months ? b : a)) : null;
  const sentence = (...parts: string[]) => parts.filter(Boolean).join(t.locale === "fa" ? "، " : ". ") + ".";
  // Sold by amount («مبلغ دلخواه»): no plans; the currencies and their limits take the plan section's place.
  const byAmount = p.amount?.currencies.length ? p.amount.currencies : null;
  const planSection = byAmount
    ? { id: "plans", title: t("How much you can top up"), paragraphs: [
        byAmount.map((c) => t("{0}: from {1} to {2}", { 0: c.name, 1: t.num(c.min), 2: t.num(c.max) })).join(t.locale === "fa" ? "؛ " : "; ") + ".",
        t("The Toman price follows the day's rate, and you see it before you pay."),
      ] }
    : (() => {
        const cheapest = p.plans.reduce((a, b) => (b.price < a.price ? b : a));
        return { id: "plans", title: t("Which plan to choose"), paragraphs: [p.plans.length > 1
          ? t("The {0} plan costs {1}.", { 0: cheapest.name, 1: money(cheapest.price) })
            + (longest && longest.months > 1 ? " " + t("{0} works out cheapest per month at {1}.", { 0: longest.name, 1: money(longest.price / longest.months) }) : "")
            + (longest?.was ? " " + t("That saves {0}%.", { 0: Math.round((1 - longest.price / longest.was) * 100) }) : "")
          : t("{0} comes as {1} for {2}.", { 0: p.name, 1: cheapest.name, 2: money(cheapest.price) })] };
      })();
  const when = p.delivery ? (t.locale === "fa" ? p.delivery : p.delivery.toLowerCase()) : t("once our team has activated it");
  const content = {
    name: p.name,
    howTo: [
      byAmount
        ? { title: t("Choose the amount"), text: t("Pick a currency in the buy box and type how much to top up.") }
        : { title: t("Choose a {0} plan", { 0: p.name }), text: t("See the plans in the buy box and pick one.") },
      how === "ready"
        ? { title: t("No details needed"), text: t("We deliver a ready {0} account.", { 0: p.name }) }
        : how === "login"
          ? { title: t("Your {0} login", { 0: p.name }), text: t("We sign in to your {0} account once, only to activate the plan.", { 0: p.name }) }
          : { title: field ? field.label : t("Your account"), text: field?.hint ?? t("We activate {0} on your own account.", { 0: p.name }) },
      { title: t("Pay"), text: t(found ? "Wallet or card." : "Wallet, card or crypto.") },
      how === "ready"
        ? { title: t("Sign in"), text: t("The login is on your order page, ready to copy.") }
        : { title: t("Open {0}", { 0: p.name }), text: t("The plan appears on your account {0}.", { 0: when }) },
    ],
    // The admin's own article when the product has one (Persian site), then how it's activated and which plan.
    content: [
      ...(found?.guide?.length
        ? found.guide.map((g, i) => ({ id: `a${i + 1}`, title: g.title, paragraphs: g.paragraphs }))
        : [{ id: "what", title: t("What you get with {0}", { 0: p.name }), paragraphs: [sentence(p.tagline, ...p.notes)] }]),
      { id: "how", title: t(how === "ready" ? "A ready account, delivered to you" : "Activated on your own account"), paragraphs: [
        how === "own" ? t("You keep using your own {0} account; we only need {1}. You never share a password, and everything already on the account stays as it is.", { 0: p.name, 1: need })
        : how === "login" ? t("You keep using your own {0} account. To activate the plan we need to sign in to it once, so the order asks for its email and password. We use them only for that; change your password as soon as the plan is active.", { 0: p.name })
        : t("You receive a working {0} login on your order page. There's nothing to set up on your side; sign in and start using it.", { 0: p.name })] },
      planSection,
    ],
    faq: [
      { q: t("How long does {0} take?", { 0: p.name }), a: `${p.delivery || t("It depends on the queue; we start as soon as you pay")}. ${t(how === "ready" ? "The login appears on your order page." : "You'll see the plan on your account once it's active.")}` },
      how === "own"
        ? { q: t("Do you need my {0} password?", { 0: p.name }), a: t("No. Only {0}. Never share your password with anyone.", { 0: need }) }
        : how === "login"
          ? { q: t("Why do you need my {0} password?", { 0: p.name }), a: t("{0} can only be upgraded from inside the account, so we sign in once to activate the plan. Change your password as soon as it's active.", { 0: p.name }) }
          : { q: t("Can I change the password?"), a: t("Shared ready accounts must keep their password; private profiles can set their own PIN.") },
      { q: t("What if {0} stops working?", { 0: p.name }), a: t("Tell support from your order page. We fix it, replace it or refund the unused time.") },
    ],
    // Live pages show real comments only (none yet); the placeholder catalog keeps a sample.
    comments: found ? [] : [
      { id: `${p.slug}-1`, name: "Customer R.", date: "5 days ago", text: t("{0} {1} quickly, exactly as described.", { 0: p.name, 1: t(how === "ready" ? "login arrived" : "was activated on my account") }), replies: [support("Thanks for the feedback!")] },
    ],
    blogCat: (p.cat === "ai" ? "news" : "guides") as BlogCat,
  };
  // Live text is already in the page's language (t() above); placeholders go through the content translation.
  return found ? content : t.tr(content);
}

// One verification product's own page (/verify/{slug}): its steps, what it needs, and its plans, from the live product.
function verifyExtras(slug: string, t: T, live?: LiveSubsExtras): ServiceExtras | null {
  const p = live?.products.find((x) => x.slug === slug);
  if (!p) return null;
  const money = live!.format;
  const ready = p.activation === "ready";
  const files = p.fields.filter((f) => f.type === "file");
  const asks = p.fields.filter((f) => !f.optional).map((f) => f.label).join(t.locale === "fa" ? "، " : ", ");
  const cheapest = p.plans.reduce((a, b) => (b.price < a.price ? b : a));
  const sentence = (...parts: string[]) => parts.filter(Boolean).join(t.locale === "fa" ? "، " : ". ") + ".";
  return {
    name: p.name,
    howTo: [
      { title: t("Choose a {0} plan", { 0: p.name }), text: t("See the plans in the buy box and pick one.") },
      { title: t("Send what's asked"), text: asks ? t("This product needs: {0}.", { 0: asks }) : t("Nothing to fill in.") },
      { title: t("Pay"), text: t("Wallet or card.") },
      ready ? { title: t("Get the account"), text: t("The login is on your order page, ready to copy.") }
        : { title: t("We verify it"), text: t("Follow it on your order page{0}.", { 0: p.delivery ? (t.locale === "fa" ? `؛ ${p.delivery}` : `; ${p.delivery.toLowerCase()}`) : "" }) },
    ],
    content: [
      { id: "what", title: t("What you get with {0}", { 0: p.name }), paragraphs: [sentence(p.tagline, ...p.notes)] },
      ...(files.length ? [{ id: "private", title: t("Your documents stay private"), paragraphs: [t("Files you send are kept in private storage, never on the website. Only our support team opens them while working on your order, and they are deleted automatically 30 days after it is done.")] }] : []),
      { id: "plans", title: t("Price"), paragraphs: [p.plans.length > 1 ? t("Plans start at {0}.", { 0: money(cheapest.price) }) : t("{0} comes as {1} for {2}.", { 0: p.name, 1: cheapest.name, 2: money(cheapest.price) })] },
    ],
    faq: [
      { q: t("How long does {0} take?", { 0: p.name }), a: p.delivery || t("It depends on the queue; we start as soon as you pay") },
      ...(files.length ? [{ q: t("Who sees my documents?"), a: t("Only our support team, while they work on your order. They are kept in private storage, never on the website.") }] : []),
      ...(ready ? [] : [{ q: t("Do you need my password?"), a: t("No. For your own account we only need what the form asks for.") }]),
      { q: t("What if it can't be done?"), a: t("We tell you why, and your money goes back to your wallet.") },
    ],
    comments: [],
    blogCat: "guides" as BlogCat,
  };
}

// Any extras key: a fixed service, or "subs:{slug}" for a subscription's own page.
// `t` translates the result (English when left out).
// `live`: the page's live subscriptions (see design/subs/live.tsx useServiceExtras).
export function extrasFor(id: string, t: T = makeT("en"), live?: LiveSubsExtras): ServiceExtras {
  if (id.startsWith("subs:")) return subsExtras(id.slice(5), t, live) ?? t.tr(serviceExtras.subscriptions);
  if (id.startsWith("verify:")) return verifyExtras(id.slice(7), t, live) ?? t.tr(serviceExtras.verification);
  return t.tr(serviceExtras[id as ServiceId]);
}
