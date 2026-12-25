// En-tête du site : liens des méga-menus (lien avec icône, titre de colonne, lien vers un sport).
import { useAvailableDisciplines, formatClubCount } from '@/hooks/useAvailableDisciplines';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { SoonBadge } from '@/components/ui/SoonBadge';
import { slugifyDiscipline } from '@/data/disciplines';
import type { MenuLink } from './header-nav';

export function MegaMenuLink({ link, onClick }: { link: MenuLink; onClick?: () => void }) {
  const body = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-creme text-primary">
        <link.icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-sm font-bold text-foreground">
          {link.label}
          {!link.href && <SoonBadge />}
        </span>
        <span className="block text-xs text-muted-foreground">{link.description}</span>
      </span>
    </>
  );
  if (!link.href) {
    return <span className="flex items-start gap-3 rounded-lg p-2 opacity-60 cursor-not-allowed" aria-disabled="true">{body}</span>;
  }
  return (
    <Link to={link.href} onClick={onClick} className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted">
      {body}
    </Link>
  );
}

/** En-tête de colonne de méga-menu. */
export function MegaMenuHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-2 px-2 text-sm font-bold text-nuit/70">{children}</h3>;
}

type Avail = ReturnType<typeof useAvailableDisciplines>;

export function SportMenuLink({
  sport,
  avail,
  className,
  onClick,
}: {
  sport: string;
  avail: Avail;
  className?: string;
  onClick?: () => void;
}) {
  const id = slugifyDiscipline(sport);
  if (!avail.isSportAvailable(id)) {
    return (
      <span className={cn(className, 'opacity-50 cursor-not-allowed hover:text-muted-foreground')} aria-disabled="true">
        {sport} <span className="text-xs">· Bientôt</span>
      </span>
    );
  }
  return (
    <Link to={`/sports/${id}/`} onClick={onClick} className={className}>
      {sport}
      {avail.isReady && (
        <span className="ml-1 text-xs opacity-70">({formatClubCount(avail.sportCount(id))})</span>
      )}
    </Link>
  );
}
