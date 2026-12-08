import { useSiteStats } from '@/hooks/useSiteStats';
import { useAvailableDisciplines } from '@/hooks/useAvailableDisciplines';
import { formatCount, formatExact } from '@/lib/format-stats';

/** Les chiffres réels du site, dits en une phrase (rien d'affiché tant qu'ils ne sont pas chargés). */
export function StatsSection() {
  const { stats, isReady } = useSiteStats();
  const { availableSportCount, isReady: sportsReady } = useAvailableDisciplines();
  const ready = isReady && sportsReady && stats.clubs > 0;
  // Aucun club publié : pas de chiffres à afficher.
  if (isReady && stats.clubs === 0) return null;

  const lastUpdate = stats.last_update
    ? new Date(stats.last_update).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  return (
    <section className="py-16 md:py-24 lg:py-32 bg-nuit text-creme">
      <div className="container mx-auto px-4">
        {ready ? (
          <p className="max-w-[22ch] font-black leading-[1.08] text-[length:var(--text-section)]">
            <span className="text-lime">{formatCount(stats.clubs)}</span> clubs référencés dans{' '}
            <span className="text-lime">{formatExact(stats.cities)}</span> villes, pour{' '}
            <span className="text-lime">{formatExact(availableSportCount)}</span> sports.
          </p>
        ) : (
          <div aria-hidden="true" className="space-y-4">
            <div className="h-12 w-3/4 rounded-lg bg-creme/10 animate-pulse" />
            <div className="h-12 w-1/2 rounded-lg bg-creme/10 animate-pulse" />
          </div>
        )}
        <div className="mt-10 grid gap-2 sm:grid-cols-3 sm:gap-8 border-t border-creme/25 pt-6 text-sm text-creme/80">
          <p>Clubs : données publiques officielles</p>
          <p>Villes : métropole et Outre-mer</p>
          <p>Sports : et d’autres chaque mois</p>
        </div>
        <p className="mt-6 text-sm text-creme/80">
          Source : annuaires officiels des fédérations agréées
          {lastUpdate && `, mis à jour le ${lastUpdate}`}
        </p>
      </div>
    </section>
  );
}
