import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { guestbookAlertEmail, sendEmail } from "@/lib/email";
import type { Theme } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Alerte aux mariés à chaque nouveau message du livre d'or (best-effort).
// Le message du livre d'or est un texte libre : contrairement au RSVP, il n'y a pas
// de version « de confiance » à reconstruire. On le reçoit donc du client, revalidé
// et tronqué ici comme dans le RPC sign_guestbook. On n'envoie que si le mariage est
// publié et a une adresse de notification (notify_email, lue côté serveur).
export async function POST(req: Request) {
  let body: { slug?: string; author?: string; message?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ alerted: false, error: "Requête invalide" }, { status: 400 });
  }
  const slug = (body.slug || "").trim();
  const author = (body.author || "").trim().slice(0, 80);
  const message = (body.message || "").trim().slice(0, 1000);
  if (!slug || !author || !message) {
    return NextResponse.json({ alerted: false, error: "Paramètres manquants" }, { status: 400 });
  }

  const sb = await supabaseServer();
  const { data: w } = await sb
    .from("weddings")
    .select("id, partner1, partner2, theme, notify_email, status")
    .eq("slug", slug)
    .maybeSingle();
  if (!w || w.status !== "published") {
    return NextResponse.json({ alerted: false }, { status: 200 });
  }

  const notifyRaw: string = w.notify_email || "";
  const recipients = notifyRaw.split(",").map((s: string) => s.trim()).filter((s: string) => EMAIL_RE.test(s));
  if (!recipients.length) return NextResponse.json({ alerted: false }, { status: 200 });

  const theme = (w.theme || {}) as Partial<Theme>;
  const mail = guestbookAlertEmail({
    partner1: w.partner1,
    partner2: w.partner2,
    author,
    message,
    adminUrl: `${new URL(req.url).origin}/admin/${w.id}`,
    accent: theme.accent || "#B08D57",
  });

  const alerted = await sendEmail({ to: recipients.join(", "), subject: mail.subject, html: mail.html, text: mail.text });
  return NextResponse.json({ alerted });
}
