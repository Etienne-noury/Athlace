import { useState } from 'react';
import { Link } from 'react-router-dom';
import { peoplePhoto } from '@/lib/photos';
import { cn } from '@/lib/utils';

interface InfoCardProps {
  question: string;
  answer: string;
  text: string;
  action: string;
  to: string;
  photo?: { src: string };
  tone: 'bleu' | 'lime';
}

/** Carte photo « Sportif ? » qui se retourne au survol, au focus ou au toucher. */
function InfoCard({ question, answer, text, action, to, photo, tone }: InfoCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="group relative aspect-[10/11] overflow-hidden rounded-2xl bg-bleu-athlace"
      onMouseLeave={() => setOpen(false)}
    >
      {/* Recto : photo + question */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={cn(
          'absolute inset-0 flex h-full w-full items-center justify-center transition-opacity duration-300',
          'group-hover:opacity-0 group-focus-within:opacity-0',
          open && 'opacity-0 pointer-events-none',
        )}
      >
        {photo && <img src={photo.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
        <span className="absolute inset-0 bg-bleu-athlace/35" />
        <span className="relative font-black text-creme text-4xl lg:text-5xl [text-shadow:0_2px_12px_hsl(var(--nuit)/0.45)]">
          {question}
        </span>
      </button>

      {/* Verso : réponse + action */}
      <div
        className={cn(
          'absolute inset-0 flex flex-col items-center justify-center gap-6 p-8 text-center invisible opacity-0 transition-[opacity,visibility] duration-300',
          'group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100',
          open && 'visible opacity-100',
          tone === 'bleu' ? 'bg-bleu-athlace text-creme' : 'bg-lime text-nuit',
        )}
      >
        <p className="font-black text-4xl lg:text-5xl">{answer}</p>
        <p className="max-w-[30ch] text-sm lg:text-base">{text}</p>
        <Link
          to={to}
          className={cn(
            'mt-4 rounded-pill px-6 py-3 text-sm font-bold transition-colors',
            tone === 'bleu' ? 'bg-creme text-bleu-athlace hover:bg-blanc focus-visible:outline-lime' : 'bg-nuit text-creme hover:bg-nuit/85 focus-visible:outline-nuit',
          )}
        >
          {action}
        </Link>
      </div>
    </div>
  );
}

export function CTASection() {
  return (
    <section className="py-16 md:py-24 bg-blanc">
      <div className="container mx-auto px-4">
        <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:gap-10">
          <InfoCard
            question="Sportif ?"
            answer="Sportif !"
            text="Crée ton compte gratuit pour enregistrer tes clubs favoris et retrouver en un clic leur lien d’inscription."
            action="Créer mon compte"
            to="/compte/inscription/"
            photo={peoplePhoto('sportif')}
            tone="bleu"
          />
          <InfoCard
            question="Club ?"
            answer="Club !"
            text="Ta fiche existe déjà grâce aux données de ta fédération. Complète-la gratuitement, et découvre bientôt Athlace Club."
            action="Découvrir l’offre club"
            to="/pour-les-clubs/"
            photo={peoplePhoto('asso')}
            tone="lime"
          />
        </div>
      </div>
    </section>
  );
}
