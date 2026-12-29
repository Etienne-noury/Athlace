// Sommaire collant de la fiche club : il lit les blocs réellement affichés, donc jamais de lien vers une section vide.
import { useEffect, useRef, useState, type RefObject } from 'react';
import { cn } from '@/lib/utils';

interface Entry { id: string; label: string }

export function ClubNav({ content }: { content: RefObject<HTMLElement> }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = content.current;
    if (!root) return;
    const read = () => {
      const next = [...root.querySelectorAll<HTMLElement>('[data-club-section]')].map((el) => ({ id: el.id, label: el.dataset.clubSection ?? '' }));
      setEntries((prev) => (prev.length === next.length && prev.every((e, i) => e.id === next[i].id) ? prev : next));
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [content]);

  useEffect(() => {
    if (!entries.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 180;
      let current = entries[0].id;
      for (const e of entries) {
        const el = document.getElementById(e.id);
        if (el && el.getBoundingClientRect().top <= line) current = e.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = entries[entries.length - 1].id;
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, [entries]);

  // Sur mobile, l'onglet actif reste visible dans la barre qui défile.
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (list && link) list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.clientWidth) / 2, behavior: 'smooth' });
  }, [active]);

  if (entries.length < 3) return null;
  return (
    <nav aria-label="Sections de la fiche" className="sticky top-16 z-30 -mx-4 bg-background px-4 py-3 lg:top-20">
      <div ref={listRef} className="relative flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {entries.map((e) => (
          <a
            key={e.id}
            href={`#${e.id}`}
            aria-current={active === e.id ? 'true' : undefined}
            onClick={(ev) => {
              ev.preventDefault();
              const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              document.getElementById(e.id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
            }}
            className={cn(
              'inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-pill px-4 text-sm font-bold transition-colors',
              active === e.id ? 'bg-bleu-athlace text-creme' : 'bg-blanc text-nuit hover:bg-nuit/10',
            )}
          >
            {e.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
