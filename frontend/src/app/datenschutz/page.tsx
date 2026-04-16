export const metadata = {
  title: "Datenschutz",
};

export default function DatenschutzPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading text-4xl font-bold mb-8">
          Datenschutzerklärung
        </h1>

        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted">
          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              1. Verantwortlicher
            </h2>
            <p>
              I&apos;J Effect
              <br />
              Laxenburger Straße 86, 1100 Wien
              <br />
              E-Mail: info@ij-effect.at
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              2. Erhebung und Verarbeitung personenbezogener Daten
            </h2>
            <p>
              Bei der Nutzung unserer Website und der Online-Terminbuchung
              erheben wir folgende Daten:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Name (für die Terminbuchung)</li>
              <li>Telefonnummer (für Terminbestätigungen)</li>
              <li>E-Mail-Adresse (optional, für Buchungsbestätigungen)</li>
              <li>Gewählter Service, Standort und Zeitfenster</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              3. Zweck der Datenverarbeitung
            </h2>
            <p>
              Ihre Daten werden ausschließlich zur Durchführung der
              Terminbuchung und zur Kontaktaufnahme im Zusammenhang mit Ihrem
              Termin verwendet.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              4. Rechtsgrundlage
            </h2>
            <p>
              Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b
              DSGVO (Vertragserfüllung) und Art. 6 Abs. 1 lit. a DSGVO
              (Einwilligung).
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              5. Ihre Rechte
            </h2>
            <p>
              Sie haben das Recht auf Auskunft, Berichtigung, Löschung und
              Einschränkung der Verarbeitung Ihrer Daten. Kontaktieren Sie
              uns unter info@ij-effect.at.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">
              6. Hosting
            </h2>
            <p>
              Diese Website wird bei Vercel Inc. gehostet. Server befinden
              sich in der EU. Weitere Informationen: vercel.com/legal/privacy-policy
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
