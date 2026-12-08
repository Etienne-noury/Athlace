import { cn } from '@/lib/utils';

// Hauteurs (en % de la frise) d'une rangée de « A » de tailles variées, comme sur la maquette Figma.
const HEIGHTS = [14, 45, 75, 48, 100, 22, 70, 18, 95, 30, 80, 20, 62, 28, 92, 25, 15, 55, 74, 35, 85, 24, 66, 12, 50, 88, 20, 60, 40, 78];

/** « A » officiel de la marque (public/brand/motif-A-filigrane.png), utilisé comme masque : forme exacte, couleur au choix. */
const A_MASK = "url('/brand/motif-A-filigrane.png') center / contain no-repeat";
function A({ height }: { height: number }) {
  return (
    <span
      aria-hidden="true"
      className="block shrink-0 bg-current"
      style={{ height: `${height}%`, aspectRatio: '1232 / 1299', mask: A_MASK, WebkitMask: A_MASK }}
    />
  );
}

/** Frise de « A » posée sur le haut d'une bande de couleur (la couleur suit `text-*`). */
export function ASkyline({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex h-14 items-end justify-between gap-0.5 overflow-hidden sm:h-20 lg:h-28', className)}>
      {HEIGHTS.map((h, i) => <A key={i} height={h} />)}
    </div>
  );
}
