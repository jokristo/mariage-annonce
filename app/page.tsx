export default function Home() {
  return (
    <main className="landing">
      <div>
        <p style={{ letterSpacing: ".3em", textTransform: "uppercase", fontSize: 12, color: "#A07A45" }}>Sites de mariage</p>
        <h1>Nos Noces</h1>
        <p>Un site unique pour chaque mariage : programme, dress code, RSVP par code invité, hébergement, cadeaux et livre d&apos;or.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <a className="a-btn" href="/demo">Voir un exemple</a>
          <a className="a-btn light" href="/admin">Espace administrateur</a>
        </div>
      </div>
    </main>
  );
}
