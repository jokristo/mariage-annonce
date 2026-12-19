export type Concept = "cinema" | "magazine" | "boarding" | "wax";

export type Theme = { primary: string; accent: string; background: string; text: string };
export type Color = { name: string; hex: string };
export type SectionKey =
  | "story" | "events" | "dresscode" | "rsvp" | "hotels" | "gifts" | "gallery" | "faq" | "guestbook";
export type SectionToggle = { key: SectionKey; on: boolean };
export type StoryItem = { date: string; title: string; text: string };
export type PartyMember = { name: string; role: string };

export type Wedding = {
  id: string;
  slug: string;
  status: "draft" | "published";
  partner1: string;
  partner2: string;
  wedding_date: string | null;
  timezone: string;
  language: string;
  concept: Concept;
  theme: Theme;
  tagline: string | null;
  cover_url: string | null;
  video_url: string | null;
  og_image_url: string | null;
  music_url: string | null;
  story: string | null;
  story_items: StoryItem[];
  wedding_party: PartyMember[];
  verse_text: string | null;
  verse_ref: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  notify_email: string | null;
  rsvp_deadline: string | null;
  rsvp_note: string | null;
  menu_options: string[];
  gift_intro: string | null;
  gift_list_url: string | null;
  practical_info: string | null;
  sections: SectionToggle[];
};

export type EventItem = {
  id: string; wedding_id: string; position: number; name: string; starts_at: string | null;
  venue: string | null; address: string | null; maps_url: string | null; description: string | null;
  dresscode_text: string | null; dresscode_colors: Color[];
};
export type Hotel = { id: string; wedding_id: string; position: number; name: string; address: string | null; distance_text: string | null; booking_url: string | null };
export type Faq = { id: string; wedding_id: string; position: number; question: string; answer: string };
export type PaymentMethod = { id: string; wedding_id: string; position: number; label: string; value: string; holder_name: string | null };
export type Photo = { id: string; wedding_id: string; position: number; url: string; caption: string | null };
export type GuestbookEntry = { id: string; wedding_id: string; author: string; message: string; approved: boolean; created_at: string };
export type Guest = { id: string; wedding_id: string; name: string; code: string; max_seats: number; phone: string | null; group_label: string | null; notes: string | null; created_at: string };
export type Rsvp = { id: string; guest_id: string; attending: boolean; seats: number; event_ids: string[]; attendee_names: string | null; menu_choice: string | null; dietary: string | null; message: string | null; responded_at: string };

export const SECTION_LABELS: Record<SectionKey, string> = {
  story: "Notre histoire",
  events: "Programme",
  dresscode: "Dress code",
  rsvp: "RSVP",
  hotels: "Hébergement",
  gifts: "Cadeaux",
  gallery: "Galerie",
  faq: "FAQ",
  guestbook: "Livre d'or",
};

export const CONCEPTS: { key: Concept; label: string; theme: Theme }[] = [
  { key: "cinema", label: "Avant-première de cinéma", theme: { primary: "#B3122E", accent: "#D9B36C", background: "#0D0C0F", text: "#F4EFE6" } },
  { key: "magazine", label: "Couverture de magazine", theme: { primary: "#141414", accent: "#86897B", background: "#FAFAF8", text: "#141414" } },
  { key: "boarding", label: "Carte d'embarquement", theme: { primary: "#1F3A5F", accent: "#E07A5F", background: "#EEF2F5", text: "#14213D" } },
  { key: "wax", label: "Élégance africaine", theme: { primary: "#7A2E1D", accent: "#C99A2E", background: "#FBF5EA", text: "#2B1A12" } },
];
