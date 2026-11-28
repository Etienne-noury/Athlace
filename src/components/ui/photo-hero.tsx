import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { Photo } from '@/lib/photos';

interface PhotoHeroProps {
  photo?: Photo;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  /** Mention affichée en bas à droite (ex. « Photo d'illustration »). */
  caption?: string;
  /** Fond personnalisé (ex. image signée) à la place de `photo`. */
  background?: ReactNode;
}

/** Bandeau photo + dégradé bleu Athlace par-dessus (texte en crème). */
export function PhotoHero({ photo, children, className, contentClassName, caption, background }: PhotoHeroProps) {
  return (
    <section className={cn('relative overflow-hidden bg-bleu-athlace text-creme', className)}>
      {photo && (
        <img
          src={photo.src}
          alt=""
          aria-hidden="true"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {background}
      <div className="absolute inset-0 bg-gradient-to-b from-bleu-athlace/95 via-bleu-athlace/75 to-bleu-athlace/40" />
      <div className="absolute inset-0 bg-gradient-to-r from-bleu-athlace/60 to-transparent" />
      <div className={cn('relative container mx-auto px-4', contentClassName)}>{children}</div>
      {(caption || photo?.credit) && (
        <p className="absolute top-2 right-3 text-[10px] text-creme/80">
          {caption}
          {photo?.credit && (
            <>
              {caption ? ' · ' : ''}
              <a href={photo.credit.url} target="_blank" rel="noopener noreferrer" className="underline">
                {photo.credit.author}
              </a>{' '}
              ({photo.credit.license})
            </>
          )}
        </p>
      )}
    </section>
  );
}
