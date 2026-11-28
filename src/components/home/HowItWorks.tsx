import { Search, CalendarCheck, Bell } from 'lucide-react';

const STEPS = [
  { icon: Search, title: 'Cherche', text: 'Tape ta ville ou ton sport : les clubs près de chez toi s’affichent sur la carte.' },
  { icon: CalendarCheck, title: 'Inscris-toi ou essaie', text: 'Réserve une séance d’essai ou inscris-toi directement depuis la fiche du club.', soon: true },
  { icon: Bell, title: 'Suis ton club', text: 'Actus et infos de ton club, sur sa page et dans ton compte.' },
];

export function HowItWorks() {
  return (
    <section className="py-16 lg:py-24 bg-creme">
      <div className="container mx-auto px-4">
        <h2 className="font-sans text-3xl lg:text-4xl font-black text-foreground mb-10 text-center">Comment ça marche</h2>
        <ol className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-3xl bg-blanc p-6 lg:p-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-pill bg-primary font-black text-primary-foreground">{i + 1}</span>
                <s.icon className="h-6 w-6 text-primary" />
                {s.soon && <span className="ml-auto rounded-pill bg-lime px-3 py-1 text-xs font-bold text-nuit">Bientôt</span>}
              </div>
              <h3 className="font-sans text-xl font-bold mb-2">{s.title}</h3>
              <p className="text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
