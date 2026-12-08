import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { FavoriteButton } from '@/components/clubs/FavoriteButton';
import { ClubCardVisual } from '@/components/clubs/ClubCardContent';
import type { EnrichedClub } from '@/lib/api/enriched-clubs';

/** Badge mis en avant : uniquement à partir d'une donnée réelle de la fiche. */
export function clubHighlight(club: EnrichedClub): string | null {
  const r = club.row;
  if (!r) return null;
  if ((r.trial_sessions ?? 0) > 0) return r.trial_sessions === 1 ? 'Séance d’essai gratuite' : `${r.trial_sessions} séances d’essai gratuites`;
  if (r.beginners_accepted) return 'Débutants bienvenus';
  return null;
}

const formatFee = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 0 });

interface Props {
  club: EnrichedClub;
  distanceKm?: number;
  highlighted?: boolean;
  onHover?: (id: string | null) => void;
  className?: string;
  compact?: boolean;
}

/** Carte club façon « photo d'abord » : photo, favori, badge réel, puis nom, lieu, sport, cotisation si connue. */
export const ClubPhotoCard = forwardRef<HTMLAnchorElement, Props>(function ClubPhotoCard(
  { club, distanceKm, highlighted, onHover, className, compact },
  ref,
) {
  const badge = clubHighlight(club);
  const fee = club.row?.membership_fee;
  const place = [club.city, club.departmentCode ? `(${club.departmentCode})` : null].filter(Boolean).join(' ');
  return (
    <div className={cn('relative', className)}>
      <Link
        ref={ref}
        to={`/club/${club.id}`}
        data-club-id={club.id}
        onMouseEnter={() => onHover?.(club.id)}
        onMouseLeave={() => onHover?.(null)}
        onFocus={() => onHover?.(club.id)}
        onBlur={() => onHover?.(null)}
        className={cn('group block scroll-mt-24 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary', compact && 'flex gap-3')}
      >
        <ClubCardVisual
          club={club}
          className={cn(
            'rounded-2xl transition-shadow',
            compact ? 'h-24 w-28 shrink-0' : 'aspect-[4/3]',
            highlighted && 'ring-2 ring-primary ring-offset-2',
          )}
        >
          {badge && !compact && (
            <span className="absolute top-3 left-3 rounded-pill bg-blanc px-3 py-1 text-xs font-bold text-nuit shadow-sm">{badge}</span>
          )}
        </ClubCardVisual>
        <div className={cn('min-w-0', compact ? 'py-1 pr-8' : 'pt-3')}>
          <h3 className="font-sans font-bold text-base text-foreground line-clamp-2 group-hover:text-primary transition-colors">{club.name}</h3>
          {(place || distanceKm != null) && (
            <p className="text-sm text-muted-foreground">
              {place}
              {distanceKm != null && `${place ? ', ' : ''}${distanceKm < 1 ? 'moins de 1' : Math.round(distanceKm)} km`}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            {club.disciplineName}
            {club.federationCode && ` (${club.federationCode})`}
          </p>
          {fee != null && fee > 0 && (
            <p className="mt-1 text-sm text-muted-foreground">Cotisation <span className="font-bold text-foreground">{formatFee(fee)} €</span></p>
          )}
        </div>
      </Link>
      <FavoriteButton
        clubId={club.id}
        className={cn('absolute z-10 px-2 py-2 shadow-sm', compact ? 'top-0 right-0' : 'top-3 right-3')}
      />
    </div>
  );
});
