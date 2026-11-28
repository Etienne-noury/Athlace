import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { sportCover } from '@/lib/photos';
import { useAvailableDisciplines, formatClubCount } from '@/hooks/useAvailableDisciplines';

interface Item { id: string; name: string }

/** Index typographique : grands noms de sports, photo qui suit le survol. */
export function SportsTypoIndex({ items, className }: { items: Item[]; className?: string }) {
  const avail = useAvailableDisciplines();
  const [active, setActive] = useState(items[0]?.id);
  const current = items.find((i) => i.id === active) ?? items[0];
  const photo = sportCover(current?.id);

  return (
    <div className={cn('grid lg:grid-cols-[1fr_minmax(0,420px)] gap-8 lg:gap-12 items-start', className)}>
      <ul className="divide-y divide-border border-y border-border">
        {items.map((item) => {
          const ok = avail.isSportAvailable(item.id);
          const isActive = item.id === current?.id;
          const row = (
            <div className="flex items-center justify-between gap-4 py-3 lg:py-4">
              <span
                className={cn(
                  'font-sans font-black tracking-tight leading-none text-3xl sm:text-4xl lg:text-5xl transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground/50',
                )}
              >
                {item.name}
              </span>
              <span className="flex items-center gap-3 shrink-0">
                {avail.isReady && (
                  <span className="hidden sm:inline text-sm text-muted-foreground">
                    {ok ? `${formatClubCount(avail.sportCount(item.id))} clubs` : 'Bientôt'}
                  </span>
                )}
                {ok && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-pill bg-lime px-4 py-2 text-sm font-bold text-nuit transition-opacity',
                      isActive ? 'opacity-100' : 'opacity-0',
                    )}
                  >
                    Voir <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </span>
            </div>
          );
          return (
            <li key={item.id} onMouseEnter={() => setActive(item.id)} onFocus={() => setActive(item.id)}>
              {ok ? (
                <Link to={`/sports/${item.id}/`} className="block focus-visible:outline-none">
                  {row}
                </Link>
              ) : (
                <div aria-disabled="true" className="cursor-default">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="hidden lg:block sticky top-24">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-muted">
          {photo && <img key={photo.src} src={photo.src} alt="" className="h-full w-full object-cover animate-fade-up" />}
          <div className="absolute inset-0 bg-gradient-to-t from-bleu-athlace/70 via-transparent to-transparent" />
          <span className="absolute bottom-5 left-5 font-black text-2xl text-creme">{current?.name}</span>
          {photo?.credit && (
            <a href={photo.credit.url} target="_blank" rel="noopener noreferrer" className="absolute bottom-1 right-3 text-[10px] text-creme/80 underline">
              {photo.credit.author} ({photo.credit.license})
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
