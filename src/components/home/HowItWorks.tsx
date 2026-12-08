import { Search, CalendarCheck, Bell } from 'lucide-react';

const STEPS = [
  { icon: Search, title: 'Cherche', text: 'Tape ta ville ou ton sport : les clubs près de chez toi s’affichent sur la carte.' },
  { icon: CalendarCheck, title: 'Inscris-toi ou essaie', text: 'Réserve une séance d’essai ou inscris-toi directement depuis la fiche du club.', soon: true },
  { icon: Bell, title: 'Suis ton club', text: 'Actus et infos de ton club, sur sa page et dans ton compte.' },
];

export function HowItWorks() {
  return (
    <section className="py-16 md:py-24 bg-blanc">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center mb-12 lg:mb-16">
          <h2 className="font-sans font-black text-bleu-athlace leading-[1.08] text-3xl md:text-[2.75rem] mb-4">
            Inscris-toi dans ton nouveau club en 3&nbsp;étapes
          </h2>
          <p className="text-bleu-athlace text-lg">
            Athlace simplifie tes démarches pour que tu te concentres sur le sport.
          </p>
        </div>
        <ol className="grid gap-6 md:grid-cols-3 lg:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-3xl bg-creme p-8 lg:p-10">
              <div className="flex items-start justify-between mb-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-bleu-athlace text-creme">
                  <s.icon className="h-5 w-5" aria-hidden />
                </span>
                <span aria-hidden className="font-black leading-none text-5xl text-nuit/10">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h3 className="font-sans font-black text-xl text-bleu-athlace">{s.title}</h3>
                {s.soon && <span className="rounded-pill bg-lime px-3 py-1 text-xs font-bold text-nuit">Bientôt</span>}
              </div>
              <p className="text-nuit">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
