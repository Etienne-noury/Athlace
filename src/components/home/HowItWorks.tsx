const STEPS = [
  { title: 'Cherche', text: 'Tape ta ville ou ton sport : les clubs près de chez toi s’affichent sur la carte.' },
  { title: 'Inscris-toi ou essaie', text: 'Réserve une séance d’essai ou inscris-toi directement depuis la fiche du club.', soon: true },
  { title: 'Suis ton club', text: 'Actus et infos de ton club, sur sa page et dans ton compte.' },
];

export function HowItWorks() {
  return (
    <section className="py-16 md:py-24 lg:py-32 bg-creme">
      <div className="container mx-auto px-4">
        <h2 className="font-sans font-black text-foreground leading-[1.05] text-[length:var(--text-section)] mb-12 lg:mb-16">
          Comment ça marche
        </h2>
        <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-nuit pt-6">
              <span aria-hidden="true" className="block font-black text-bleu-athlace leading-none text-5xl md:text-[length:var(--text-display)] mb-4 md:mb-6">
                {i + 1}
              </span>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h3 className="font-sans font-bold text-[length:var(--text-title)] leading-tight">{s.title}</h3>
                {s.soon && <span className="rounded-pill bg-lime px-3 py-1 text-sm font-bold text-nuit">Bientôt</span>}
              </div>
              <p className="text-nuit/75 max-w-[34ch] text-base">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
