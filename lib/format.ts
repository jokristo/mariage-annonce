import type { Concept, SectionKey } from "./types";

export function fmtDate(iso: string | null, tz: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("fr-FR", { ...opts, timeZone: tz }).format(new Date(iso));
  } catch {
    return new Intl.DateTimeFormat("fr-FR", opts).format(new Date(iso));
  }
}

export function fmtTime(iso: string | null, tz: string) {
  return fmtDate(iso, tz, { hour: "2-digit", minute: "2-digit" }).replace(":", "h");
}

export function fmtShort(iso: string | null, tz: string) {
  return fmtDate(iso, tz, { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** Titres de section, adaptés à chaque concept */
export const CONCEPT_TITLES: Record<Concept, Record<SectionKey, string>> = {
  cinema: {
    story: "Le synopsis", events: "À l'affiche", dresscode: "Costumes", rsvp: "Réservez votre place",
    hotels: "Où dormir", gifts: "Soutenir la production", gallery: "Coulisses", faq: "Questions du public", guestbook: "Critiques",
  },
  magazine: {
    story: "L'interview", events: "Au sommaire", dresscode: "Le style", rsvp: "Répondez-nous",
    hotels: "Carnet d'adresses", gifts: "Nos envies", gallery: "Le shooting", faq: "Courrier des lecteurs", guestbook: "Mots doux",
  },
  boarding: {
    story: "Journal de bord", events: "Itinéraire", dresscode: "Tenue à bord", rsvp: "Enregistrement",
    hotels: "Escales", gifts: "Bagages à main", gallery: "Souvenirs de voyage", faq: "Infos passagers", guestbook: "Messages des passagers",
  },
  wax: {
    story: "Notre histoire", events: "Le programme", dresscode: "Dress code", rsvp: "Confirmez votre présence",
    hotels: "Hébergement", gifts: "Cadeaux & contributions", gallery: "Galerie", faq: "Questions fréquentes", guestbook: "Livre d'or",
  },
};

export function initials(a: string, b: string) {
  return `${(a || " ")[0]}${(b || " ")[0]}`.toUpperCase();
}
