import { Link } from 'react-router-dom';
import type { JournalArticle } from '@/data/journal';

export function FurtherReading({ link }: { link: JournalArticle['further'] }) {
  return (
    <section className="mt-14 border-t-2 border-nuit pt-6">
      <p className="text-sm font-bold text-nuit/70 mb-3">Pour aller plus loin</p>
      <h2 className="font-black text-2xl leading-snug">
      <Link
        to={link.href}
        className="text-bleu-athlace underline active:text-nuit decoration-lime decoration-[3px] underline-offset-[6px] hover:decoration-bleu-athlace"
      >
        {link.label}
      </Link>
      </h2>
    </section>
  );
}
