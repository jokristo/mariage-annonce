import type { Concept } from "@/lib/types";
import { CONCEPTS } from "@/lib/types";
import { CONCEPT_MEDIA } from "@/lib/media";
import { CONCEPT_TITLES } from "@/lib/format";

/* Visuels landing : Pexels (licence Pexels, usage commercial, sans attribution). URLs CDN vérifiées. */
const IMG = {
  band: "https://images.pexels.com/photos/16120234/pexels-photo-16120234.jpeg?auto=compress&cs=tinysrgb&w=1600",
  bouquet: "https://images.pexels.com/photos/14684495/pexels-photo-14684495.jpeg?auto=compress&cs=tinysrgb&w=1200",
  cta: "https://images.pexels.com/photos/36781742/pexels-photo-36781742.jpeg?auto=compress&cs=tinysrgb&w=1600",
};

const paletteOf = (key: Concept) => CONCEPTS.find((c) => c.key === key)!.theme;
const titlesOf = (key: Concept) => CONCEPT_TITLES[key];

const UNIVERSES: { key: Concept; name: string; tagline: string }[] = [
  { key: "cinema", name: "Avant-première de cinéma", tagline: "Une affiche de film pour votre amour. Noir profond, lettres d’or, grain argentique." },
  { key: "boarding", name: "Carte d’embarquement", tagline: "Un voyage à deux. Carte d’embarquement, itinéraire, typographie de voyage." },
];

const FEATURES: { title: string; text: string; icon: React.ReactNode }[] = [
  {
    title: "RSVP par code invité",
    text: "Chaque foyer répond avec son code unique. Vous suivez les présences en direct.",
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4Z" /><path d="M9.5 6v12" strokeDasharray="2 2" /></svg>,
  },
  {
    title: "Programme & dress code",
    text: "Cérémonie, dîner, soirée, avec les lieux, les horaires et les couleurs de tenue à respecter.",
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></svg>,
  },
  {
    title: "Hébergement",
    text: "Vos adresses d’hôtels et leurs liens de réservation, réunis au même endroit.",
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s6.5-5 6.5-10.5A6.5 6.5 0 0 0 5.5 10.5C5.5 16 12 21 12 21Z" /><circle cx="12" cy="10.2" r="2.4" /></svg>,
  },
  {
    title: "Cadeaux & cagnotte",
    text: "Virement, cagnotte en ligne ou liste de cadeaux. Vos invités contribuent simplement.",
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="9" width="17" height="11" rx="1.5" /><path d="M3.5 13h17M12 9v11M12 9c-1.5 0-4.5.3-4.5-1.8S10.5 5.5 12 9Zm0 0c1.5 0 4.5.3 4.5-1.8S13.5 5.5 12 9Z" /></svg>,
  },
  {
    title: "Galerie photo",
    text: "Partagez vos plus belles images en pleine page, dans l’esprit de votre univers.",
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><circle cx="8.8" cy="9.6" r="1.4" /><path d="m4.5 17 4.5-4 3.5 2.6 3-2.2 4 3" /></svg>,
  },
  {
    title: "Livre d’or",
    text: "Vos invités laissent un mot ; vous modérez avant publication. Rien ne vous échappe.",
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5h16a1 1 0 0 1 1 1V16a1 1 0 0 1-1 1H9l-4 3.3V17H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z" /><path d="M8 10h8M8 13h5" /></svg>,
  },
];

const STEPS: { n: string; title: string; text: string }[] = [
  { n: "01", title: "Choisissez un univers", text: "Cinéma ou embarquement. La palette, la typographie et les titres de rubriques s’appliquent partout." },
  { n: "02", title: "Ajoutez vos infos et vos invités", text: "Programme, histoire, photos, codes invités : tout se gère depuis un espace d’administration simple." },
  { n: "03", title: "Partagez le lien", text: "Un lien unique, à envoyer par WhatsApp ou par email. Les réponses arrivent, vous suivez tout." },
];

type ShotProps = { variant: Concept; img: string; kicker: string; a: string; b: string; meta: string; slug: string };
function Shot({ variant, img, kicker, a, b, meta, slug }: ShotProps) {
  return (
    <div className={`lp-shot lp-shot--${variant}`}>
      <div className="lp-shot-bar"><i /><i /><i /><em>nosnoces.fr/{slug}</em></div>
      <div className="lp-shot-body" style={{ backgroundImage: `url(${img})` }}>
        <div className="lp-shot-ov">
          <span className="lp-k">{kicker}</span>
          <h4>{a} <i>&amp;</i> {b}</h4>
          <span className="lp-shot-meta">{meta}</span>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="lp">
      {/* ---------- NAV ---------- */}
      <nav className="lp-nav">
        <a className="lp-brand" href="#top">Nos Noces</a>
        <div className="lp-nav-links">
          <a href="#univers">Univers</a>
          <a href="#fonctions">Fonctionnalités</a>
          <a href="#etapes">Comment ça marche</a>
          <a href="/demo">Exemple</a>
        </div>
        <div className="lp-nav-right">
          <a className="lp-link" href="/admin">Connexion</a>
          <a className="lp-btn" href="/admin">Créer mon site</a>
        </div>
      </nav>

      {/* ---------- HERO ---------- */}
      <header className="lp-hero" id="top">
        <div className="lp-hero-text">
          <h1 className="lp-h1">Votre mariage mérite mieux qu’un <em>template</em>.</h1>
          <p className="lp-sub">
            Nos Noces crée un site unique pour votre grand jour : un univers éditorial fort,
            le RSVP par code invité, le programme, les cadeaux et le livre d’or. Sans écrire une ligne de code.
          </p>
          <div className="lp-hero-cta">
            <a className="lp-btn" href="/admin">Créer mon site</a>
            <a className="lp-btn lp-btn--ghost" href="/demo">Voir un exemple</a>
          </div>
          <p className="lp-trust">Sans code · Prêt en quelques minutes · Un lien unique à partager</p>
        </div>
        <div className="lp-shots" aria-hidden="true">
          <Shot variant="boarding" img={CONCEPT_MEDIA.boarding.image} kicker="Embarquement immédiat" a="Léa" b="Tom" meta="12 SEP 2026 · NICE" slug="lea-tom" />
          <Shot variant="cinema" img={CONCEPT_MEDIA.cinema.image} kicker="Avant-première" a="Daniel" b="Grâce" meta="19 juin 2027 · Paris" slug="daniel-grace" />
        </div>
      </header>

      {/* ---------- PROOF STRIP ---------- */}
      <section className="lp-proof">
        <div className="lp-proof-inner">
          <b>Pensé pour les mariages en France</b>
          <span className="lp-chip">RSVP par code</span>
          <span className="lp-chip">Invitations WhatsApp</span>
          <span className="lp-chip">Programme & dress code</span>
          <span className="lp-chip">Cadeaux & cagnotte</span>
          <span className="lp-chip">Livre d’or</span>
        </div>
      </section>

      {/* ---------- UNIVERS ---------- */}
      <section className="lp-section lp-reveal" id="univers">
        <h2 className="lp-h2">Deux mises en scène. Pas un template de plus.</h2>
        <p className="lp-lead">
          Choisissez le ton de votre histoire. Chaque univers habille tout le site : sa typographie,
          ses couleurs, ses titres de rubriques. Pas seulement la page d’accueil.
        </p>
        <div className="lp-univ">
          {UNIVERSES.map((u) => {
            const pal = paletteOf(u.key);
            const t = titlesOf(u.key);
            const samples = [t.events, t.rsvp, t.gallery];
            return (
              <article className="lp-univ-card" key={u.key}>
                <div className="lp-univ-img" style={{ backgroundImage: `url(${CONCEPT_MEDIA[u.key].image})` }} />
                <div className="lp-univ-body">
                  <div className="lp-univ-pal">
                    <i style={{ background: pal.primary }} />
                    <i style={{ background: pal.accent }} />
                    <i style={{ background: pal.background }} />
                  </div>
                  <h3>{u.name}</h3>
                  <p>{u.tagline}</p>
                  <div className="lp-univ-tags">
                    {samples.map((s) => <span className="lp-tag" key={s}>{s}</span>)}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------- FONCTIONNALITÉS ---------- */}
      <section className="lp-section lp-reveal" id="fonctions">
        <h2 className="lp-h2">Tout ce qu’un mariage demande.</h2>
        <div className="lp-feat">
          {FEATURES.map((f) => (
            <div className="lp-feat-item" key={f.title}>
              <div className="lp-feat-ic">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- ÉTAPES ---------- */}
      <section className="lp-section lp-reveal" id="etapes">
        <h2 className="lp-h2">Votre site en 3 étapes.</h2>
        <div className="lp-steps">
          {STEPS.map((s) => (
            <div className="lp-step" key={s.n}>
              <b>{s.n}</b>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- BANDE LIFESTYLE ---------- */}
      <section className="lp-band lp-reveal" style={{ backgroundImage: `url(${IMG.band})` }}>
        <div className="lp-band-inner">
          <h2>Un souvenir qui commence bien avant le grand jour.</h2>
          <p>Dès l’invitation, vos proches entrent dans votre histoire et savent exactement quoi faire.</p>
        </div>
      </section>

      {/* ---------- MANIFESTE ---------- */}
      <section className="lp-quote lp-reveal">
        <div>
          <blockquote>
            Un mariage n’est pas un formulaire. C’est une histoire, la vôtre.
            Nous lui donnons un écrin à sa hauteur.
          </blockquote>
          <cite>L’équipe Nos Noces</cite>
        </div>
        <div className="lp-quote-img" style={{ backgroundImage: `url(${IMG.bouquet})` }} />
      </section>

      {/* ---------- CTA FINAL ---------- */}
      <section className="lp-cta" style={{ backgroundImage: `url(${IMG.cta})` }}>
        <div className="lp-cta-inner">
          <h2>Créez le site de votre mariage.</h2>
          <p>Commencez maintenant, publiez quand vous êtes prêts.</p>
          <div className="lp-cta-cta">
            <a className="lp-btn lp-btn--light" href="/admin">Créer mon site</a>
            <a className="lp-btn lp-btn--outline" href="/demo">Voir un exemple</a>
          </div>
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <div>
            <div className="lp-footer-brand">Nos Noces</div>
            <small>Sites de mariage élégants · France</small>
          </div>
          <div className="lp-footer-links">
            <a href="/demo">Exemple</a>
            <a href="/admin">Espace administrateur</a>
            <a href="#top">Haut de page</a>
          </div>
        </div>
        <div className="lp-footer-bottom">© {new Date().getFullYear()} Nos Noces</div>
      </footer>
    </main>
  );
}
