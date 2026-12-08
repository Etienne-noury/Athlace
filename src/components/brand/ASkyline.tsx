import { cn } from '@/lib/utils';

// Hauteurs (en % de la frise) d'une rangée de « A » de tailles variées, comme sur la maquette Figma.
const HEIGHTS = [14, 45, 75, 48, 100, 22, 70, 18, 95, 30, 80, 20, 62, 28, 92, 25, 15, 55, 74, 35, 85, 24, 66, 12, 50, 88, 20, 60, 40, 78];

/** « A » de la marque : chevron plein avec son évidement, sans barre. */
function A({ height }: { height: number }) {
  return (
    <svg viewBox="0 0 90 100" aria-hidden="true" className="w-auto shrink-0" style={{ height: `${height}%`, aspectRatio: '0.9' }}>
      <polygon points="0,100 34,0 56,0 90,100 66,100 45,40 24,100" />
    </svg>
  );
}

/** Frise de « A » posée sur le haut d'une bande de couleur (la couleur suit `text-*`). */
export function ASkyline({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex h-14 items-end justify-between gap-0.5 overflow-hidden fill-current sm:h-20 lg:h-28', className)}>
      {HEIGHTS.map((h, i) => <A key={i} height={h} />)}
    </div>
  );
}
