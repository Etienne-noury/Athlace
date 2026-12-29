import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ClubPhotoCard } from '@/components/clubs/ClubPhotoCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchEnrichedClubs } from '@/lib/api/enriched-clubs';

export function FeaturedClubs() {
  const { data: result = { clubs: [], total: 0 }, isLoading } = useQuery({
    queryKey: ['clubs', 'featured'],
    queryFn: () => fetchEnrichedClubs({ limit: 4, withTotal: false }),
  });

  const featuredClubs = result.clubs;



  return (
    <section className="py-16 md:py-16 lg:py-32 bg-creme">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
          <div>
            <h2 className="font-sans font-black text-foreground leading-[1.05] text-[length:var(--text-section)] mb-3">
              Clubs recommandés
            </h2>
            <p className="text-nuit/75 text-[length:var(--text-lead)] leading-relaxed">
              Une sélection de clubs référencés sur Athlace
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/clubs/">Voir tous les clubs</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {featuredClubs.map((club) => (
            <ClubPhotoCard key={club.id} club={club} />
          ))}
          {isLoading &&
            featuredClubs.length === 0 &&
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] rounded-2xl" />
            ))}
        </div>
        {!isLoading && featuredClubs.length === 0 && (
          <p className="text-nuit/75 py-8">Aucun club à afficher pour l’instant</p>
        )}
      </div>
    </section>
  );
}
