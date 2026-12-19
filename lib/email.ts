import { Resend } from "resend";

const FROM = process.env.RESEND_FROM || "Nos Noces <onboarding@resend.dev>";

/** Envoi bas niveau. Renvoie true si l'email est parti, false sinon (clé absente, erreur). */
export async function sendEmail(opts: { to: string; subject: string; html: string; text: string; replyTo?: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[email] RESEND_API_KEY absente — email non envoyé.");
    return false;
  }
  try {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({
      from: FROM,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      replyTo: opts.replyTo,
    });
    if (error) {
      console.error("[email] Resend a renvoyé une erreur :", error);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[email] Échec de l'envoi :", e);
    return false;
  }
}

export type RsvpConfirmationData = {
  partner1: string;
  partner2: string;
  guestName: string;
  attending: boolean;
  seats: number;
  weddingDateLabel: string; // déjà formaté (ex : "samedi 12 juin 2027") ou ""
  eventNames: string[];
  menu: string | null;
  dietary: string | null;
  message: string | null;
  siteUrl: string;
  accent: string; // couleur d'accent du concept (#hex)
};

/** Construit le sujet + HTML + texte de l'email de confirmation RSVP. */
export function rsvpConfirmationEmail(d: RsvpConfirmationData): { subject: string; html: string; text: string } {
  const couple = `${d.partner1} & ${d.partner2}`;
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(d.accent) ? d.accent : "#B08D57";
  const subject = d.attending
    ? `Présence confirmée — mariage de ${couple}`
    : `Réponse enregistrée — mariage de ${couple}`;

  const rows: [string, string][] = [["Réponse", d.attending ? "Présent(e)" : "Absent(e)"]];
  if (d.attending) {
    rows.push(["Nombre de personnes", String(d.seats)]);
    if (d.eventNames.length) rows.push(["Événements", d.eventNames.join(", ")]);
    if (d.menu) rows.push(["Menu", d.menu]);
    if (d.dietary) rows.push(["Allergies / régime", d.dietary]);
  }
  if (d.message) rows.push(["Votre mot", d.message]);

  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const rowsHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;color:#6b665d;font-size:13px;width:42%;vertical-align:top;">${esc(k)}</td>` +
        `<td style="padding:10px 0;color:#1d1d1f;font-size:15px;font-weight:500;">${esc(v)}</td></tr>`
    )
    .join("");

  const intro = d.attending
    ? `Merci ${esc(d.guestName)} ! Votre présence est bien enregistrée, nous avons hâte de vous retrouver.`
    : `Merci ${esc(d.guestName)}, votre réponse est enregistrée. Vous nous manquerez.`;

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;background:#f6f5f2;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f5f2;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e6e3dc;border-radius:16px;overflow:hidden;">
        <tr><td style="height:5px;background:${accent};"></td></tr>
        <tr><td style="padding:32px 32px 8px;">
          <p style="margin:0;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:${accent};">Confirmation de réponse</p>
          <h1 style="margin:8px 0 0;font-size:26px;color:#1d1d1f;font-weight:700;">${esc(couple)}</h1>
          ${d.weddingDateLabel ? `<p style="margin:6px 0 0;color:#6b665d;font-size:15px;">${esc(d.weddingDateLabel)}</p>` : ""}
        </td></tr>
        <tr><td style="padding:16px 32px 0;">
          <p style="margin:0;color:#1d1d1f;font-size:16px;line-height:1.6;">${intro}</p>
        </td></tr>
        <tr><td style="padding:12px 32px 8px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee9e0;">${rowsHtml}</table>
        </td></tr>
        <tr><td style="padding:16px 32px 8px;">
          <a href="${esc(d.siteUrl)}" style="display:inline-block;background:#1d1d1f;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:14px;font-weight:600;">Revoir le site du mariage</a>
        </td></tr>
        <tr><td style="padding:16px 32px 32px;">
          <p style="margin:0;color:#8a847a;font-size:13px;line-height:1.6;">Besoin de changer votre réponse ? Revenez sur le site avec votre code personnel, à tout moment avant la date limite.</p>
        </td></tr>
      </table>
      <p style="max-width:520px;margin:18px auto 0;color:#b4afa6;font-size:12px;text-align:center;">Email envoyé par Nos Noces pour le mariage de ${esc(couple)}.</p>
    </td></tr>
  </table>
</body></html>`;

  const text =
    `${intro}\n\n` +
    rows.map(([k, v]) => `${k} : ${v}`).join("\n") +
    `\n\nRevoir le site : ${d.siteUrl}\n\n` +
    `Pour modifier votre réponse, revenez sur le site avec votre code personnel avant la date limite.\n— Nos Noces, pour ${couple}`;

  return { subject, html, text };
}

export type RsvpAlertData = {
  partner1: string;
  partner2: string;
  guestName: string;
  attending: boolean;
  seats: number;
  eventNames: string[];
  menu: string | null;
  dietary: string | null;
  message: string | null;
  adminUrl: string; // lien vers l'éditeur du mariage (onglet Invités)
  accent: string;
};

/** Email d'alerte envoyé aux mariés/organisateurs à chaque nouvelle réponse. */
export function rsvpAlertEmail(d: RsvpAlertData): { subject: string; html: string; text: string } {
  const couple = `${d.partner1} & ${d.partner2}`;
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(d.accent) ? d.accent : "#B08D57";
  const verdict = d.attending ? "sera présent(e)" : "ne pourra pas venir";
  const subject = d.attending
    ? `✓ ${d.guestName} sera présent(e) — ${d.seats} place${d.seats > 1 ? "s" : ""}`
    : `✗ ${d.guestName} ne pourra pas venir`;

  const rows: [string, string][] = [["Réponse", d.attending ? "Présent(e)" : "Absent(e)"]];
  if (d.attending) {
    rows.push(["Nombre de personnes", String(d.seats)]);
    if (d.eventNames.length) rows.push(["Événements", d.eventNames.join(", ")]);
    if (d.menu) rows.push(["Menu", d.menu]);
    if (d.dietary) rows.push(["Allergies / régime", d.dietary]);
  }
  if (d.message) rows.push(["Message", d.message]);

  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const rowsHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;color:#6b665d;font-size:13px;width:42%;vertical-align:top;">${esc(k)}</td>` +
        `<td style="padding:10px 0;color:#1d1d1f;font-size:15px;font-weight:500;">${esc(v)}</td></tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;background:#f6f5f2;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f5f2;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e6e3dc;border-radius:16px;overflow:hidden;">
        <tr><td style="height:5px;background:${accent};"></td></tr>
        <tr><td style="padding:32px 32px 8px;">
          <p style="margin:0;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:${accent};">Nouvelle réponse RSVP</p>
          <h1 style="margin:8px 0 0;font-size:24px;color:#1d1d1f;font-weight:700;">${esc(d.guestName)} ${esc(verdict)}</h1>
          <p style="margin:6px 0 0;color:#8a847a;font-size:13px;">Mariage de ${esc(couple)}</p>
        </td></tr>
        <tr><td style="padding:12px 32px 8px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee9e0;">${rowsHtml}</table>
        </td></tr>
        <tr><td style="padding:16px 32px 32px;">
          <a href="${esc(d.adminUrl)}" style="display:inline-block;background:#1d1d1f;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:14px;font-weight:600;">Voir toutes les réponses</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text =
    `${d.guestName} ${verdict} — mariage de ${couple}\n\n` +
    rows.map(([k, v]) => `${k} : ${v}`).join("\n") +
    `\n\nVoir toutes les réponses : ${d.adminUrl}`;

  return { subject, html, text };
}

export type GuestbookAlertData = {
  partner1: string;
  partner2: string;
  author: string;
  message: string;
  adminUrl: string; // lien vers l'onglet Livre d'or de l'éditeur
  accent: string;
};

/** Email d'alerte envoyé aux mariés à chaque nouveau message du livre d'or. */
export function guestbookAlertEmail(d: GuestbookAlertData): { subject: string; html: string; text: string } {
  const couple = `${d.partner1} & ${d.partner2}`;
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(d.accent) ? d.accent : "#B08D57";
  const subject = `Nouveau mot dans votre livre d'or — ${d.author}`;
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;background:#f6f5f2;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f5f2;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e6e3dc;border-radius:16px;overflow:hidden;">
        <tr><td style="height:5px;background:${accent};"></td></tr>
        <tr><td style="padding:32px 32px 8px;">
          <p style="margin:0;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:${accent};">Nouveau mot — livre d'or</p>
          <h1 style="margin:8px 0 0;font-size:24px;color:#1d1d1f;font-weight:700;">${esc(d.author)}</h1>
          <p style="margin:6px 0 0;color:#8a847a;font-size:13px;">Mariage de ${esc(couple)}</p>
        </td></tr>
        <tr><td style="padding:12px 32px 8px;">
          <blockquote style="margin:0;padding:16px 18px;border-left:3px solid ${accent};background:#faf8f4;color:#1d1d1f;font-size:16px;line-height:1.6;white-space:pre-line;">« ${esc(d.message)} »</blockquote>
        </td></tr>
        <tr><td style="padding:16px 32px 10px;">
          <a href="${esc(d.adminUrl)}" style="display:inline-block;background:#1d1d1f;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:14px;font-weight:600;">Valider le message</a>
        </td></tr>
        <tr><td style="padding:0 32px 32px;">
          <p style="margin:0;color:#8a847a;font-size:13px;line-height:1.6;">Ce message n'apparaîtra sur votre site qu'une fois validé dans l'onglet « Livre d'or ».</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text =
    `Nouveau mot dans votre livre d'or — mariage de ${couple}\n\n` +
    `De : ${d.author}\n« ${d.message} »\n\n` +
    `À valider ici : ${d.adminUrl}\n(Le message n'apparaît sur le site qu'après validation.)`;

  return { subject, html, text };
}
