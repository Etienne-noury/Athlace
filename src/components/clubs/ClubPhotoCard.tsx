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

/** Tranche d'âge réelle (min_age / max_age), sinon catégories d'âge déclarées. */
export function clubAges(club: EnrichedClub): string | null {
  const r = club.row;
  if (!r) return null;
  if (r.min_age != null && r.max_age != null) return `De ${r.min_age} à ${r.max_age} ans`;
  if (r.min_age != null) return `Dès ${r.min_age} ans`;
  if (r.max_age != null) return `Jusqu’à ${r.max_age} ans`;
  if (r.age_categories?.length) return r.age_categories.slice(0, 3).join(', ');
  return null;
}

const DAYS: [RegExp, string][] = [
  [/\blun/i, 'lun.'], [/\bmar(?!s)/i, 'mar.'], [/\bmer/i, 'mer.'], [/\bjeu(?!n)/i, 'jeu.'],
  [/\bven/i, 'ven.'], [/\bsam/i, 'sam.'], [/\bdim/i, 'dim.'],
];
/** Jours d'entraînement lus dans les créneaux saisis (texte libre), dans l'ordre de la semaine. */
export function clubTrainingDays(club: EnrichedClub): string | null {
  const text = (club.row?.trainings ?? []).join(' ');
  if (!text) return null;
  const days = DAYS.filter(([re]) => re.test(text)).map(([, d]) => d);
  return days.length ? days.join(', ') : null;
}

interface Props {
  club: EnrichedClub;
  distanceKm?: number;
  highlighted?: boolean;
  onHover?: (id: string | null) => void;
  className?: string;
  compact?: boolean;
  /** Version resserrée pour la liste de recherche (visuel moins haut, textes plus petits). */
  dense?: boolean;
}

/** Carte club façon Airbnb : visuel (photo, sinon logo), favori, badge réel, puis les infos par ordre de fiabilité. */
export const ClubPhotoCard = forwardRef<HTMLAnchorElement, Props>(function ClubPhotoCard(
  { club, distanceKm, highlighted, onHover, className, compact, dense },
  ref,
) {
  const badge = clubHighlight(club);
  const fee = club.row?.membership_fee;
  const ages = clubAges(club);
  const days = clubTrainingDays(club);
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
        className={cn('group block scroll-mt-24 rounded-2xl transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary', compact && 'flex gap-3', highlighted && '-translate-y-1')}
      >
        <ClubCardVisual
          club={club}
          className={cn(
            'rounded-2xl transition-shadow',
            compact ? 'h-24 w-28 shrink-0' : dense ? 'aspect-[16/11]' : 'aspect-[4/3]',
            highlighted && 'ring-2 ring-primary ring-offset-2 shadow-lg',
          )}
        >
          {badge && !compact && (
            <span className={cn('absolute rounded-pill bg-blanc font-bold text-nuit shadow-sm', dense ? 'left-2 top-2 px-2 py-0.5 text-[11px]' : 'left-3 top-3 px-3 py-1 text-xs')}>{badge}</span>
          )}
        </ClubCardVisual>
        {/* Du plus sûr (nom, sport, lieu) au plus rare (âges, jours, prix), le prix en dernier comme sur Airbnb. */}
        <div className={cn('min-w-0', compact ? 'py-1 pr-8' : dense ? 'pt-2 [&_p]:truncate [&_p]:text-xs [&_p]:leading-[18px] sm:[&_p]:text-[13px] sm:[&_p]:leading-5' : 'pt-3')}>
          <div className={cn('flex items-start justify-between', dense ? 'gap-1.5' : 'gap-3')}>
            <h3 className={cn('min-w-0 font-sans font-bold leading-snug', dense ? 'text-[13px] sm:text-sm' : 'text-base', 'text-foreground line-clamp-2 group-hover:text-primary transition-colors')}>{club.name}</h3>
            {distanceKm != null && (
              <span className={cn('shrink-0 font-bold text-nuit', dense ? 'pt-px text-xs' : 'pt-0.5 text-sm')}>{distanceKm < 1 ? '< 1' : Math.round(distanceKm)} km</span>
            )}
          </div>
          <p className="text-sm text-nuit/70">
            {club.disciplineName}
            {club.federationCode && `, ${club.federationCode}`}
          </p>
          {place && <p className="text-sm text-nuit/70">{place}</p>}
          {!compact && ages && <p className="text-sm text-nuit/70">{ages}</p>}
          {!compact && days && <p className="text-sm text-nuit/70">Entraînements : {days}</p>}
          {fee != null && fee > 0 && (
            <p className="mt-1.5 text-sm text-nuit">
              <span className="font-bold">{formatFee(fee)} €</span> <span className="text-nuit/70">de cotisation</span>
            </p>
          )}
        </div>
      </Link>
      <FavoriteButton
        clubId={club.id}
        className={cn('absolute z-10 px-2 py-2 shadow-sm', compact ? 'top-0 right-0' : dense ? 'top-2 right-2' : 'top-3 right-3')}
      />
    </div>
  );
});
