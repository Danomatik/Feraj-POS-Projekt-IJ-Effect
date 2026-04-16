export const metadata = {
  title: "Impressum",
};

export default function ImpressumPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading text-4xl font-bold mb-8">Impressum</h1>

        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted">
          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              Angaben gemäß § 5 ECG
            </h2>
            <p>
              I&apos;J Effect
              <br />
              Laxenburger Straße 86
              <br />
              1100 Wien, Österreich
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              Kontakt
            </h2>
            <p>
              E-Mail: info@ij-effect.at
              <br />
              Telefon: Auf Anfrage
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              Weitere Standorte
            </h2>
            <p>
              I&apos;J Effect for Her and Him
              <br />
              Glockengasse 3
              <br />
              1020 Wien, Österreich
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              Haftungsausschluss
            </h2>
            <p>
              Trotz sorgfältiger inhaltlicher Kontrolle übernehmen wir keine
              Haftung für die Inhalte externer Links. Für den Inhalt der
              verlinkten Seiten sind ausschließlich deren Betreiber
              verantwortlich.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
