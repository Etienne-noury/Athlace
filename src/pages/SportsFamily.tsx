import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { ClubPhotoCard } from '@/components/clubs/ClubPhotoCard';
import { fetchEnrichedClubs } from '@/lib/api/enriched-clubs';
import { sportCover } from '@/lib/photos';
import { ARBORESCENCE, slugifyDiscipline } from '@/data/disciplines';
import { useAvailableDisciplines, formatClubCount } from '@/hooks/useAvailableDisciplines';

export default function SportsFamily() {
  const { familyId } = useParams<{ familyId: string }>();
  const avail = useAvailableDisciplines();

  const categorie = useMemo(
    () =>
      ARBORESCENCE.find(
        (c) => c.id === familyId || slugifyDiscipline(c.name) === familyId,
      ),
    [familyId],
  );

  const matchNames = useMemo(() => categorie?.sports.flatMap((sp) => sp.match) ?? [], [categorie]);
  const { data: clubResult } = useQuery({
    queryKey: ['family-clubs', categorie?.id],
    queryFn: () => fetchEnrichedClubs({ disciplines: matchNames, limit: 3, withTotal: false }),
    enabled: matchNames.length > 0,
    staleTime: 5 * 60 * 1000,
  });
  const clubs = clubResult?.clubs ?? [];

  useEffect(() => {
    if (categorie) document.title = `${categorie.name} - Athlace`;
  }, [categorie]);

  if (!categorie) {
    return (
      <Layout>
        <section className="py-16 lg:py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="font-sans text-3xl font-black">Catégorie introuvable</h1>
            <p className="text-muted-foreground mt-4">Cette catégorie de sports n'existe pas.</p>
            <Link to="/sports/" className="text-primary hover:underline mt-4 inline-block">
              Retour aux sports
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const familySports = categorie.sports.map((sport) => {
    const id = slugifyDiscipline(sport.name);
    return { name: sport.name, id, ok: avail.isSportAvailable(id), photo: sportCover(id) };
  });
  // Les sports disponibles d'abord, du plus fourni au moins fourni ; ceux à venir à la fin.
  const sorted = [...familySports].sort(
    (x, y) => Number(y.ok) - Number(x.ok) || avail.sportCount(y.id) - avail.sportCount(x.id),
  );
  const others = (() => {
    const i = ARBORESCENCE.findIndex((c) => c.id === categorie.id);
    return [1, 2, 3].map((k) => ARBORESCENCE[(i + k) % ARBORESCENCE.length]).filter((c) => c.id !== categorie.id);
  })();

  return (
    <Layout>
      <section className="bg-bleu-athlace text-creme">
        <div className="container mx-auto px-4 py-12 lg:py-16">
          <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-2 text-sm text-creme/80 mb-8">
            <Link to="/" className="hover:text-creme">Accueil</Link>
            <span aria-hidden>/</span>
            <Link to="/sports/" className="hover:text-creme">Sports</Link>
            <span aria-hidden>/</span>
            <span className="text-creme">{categorie.name}</span>
          </nav>
          <h1 className="font-sans font-black leading-[1.02] tracking-[-0.02em] text-[length:var(--text-display)] mb-4">
            {categorie.name}
          </h1>
          <p className="text-lg mb-6">
            {categorie.sports.length} sport{categorie.sports.length > 1 ? 's' : ''} et leurs sous-disciplines.
          </p>
          <ul className="flex flex-wrap gap-2">
            {sorted.filter((sp) => sp.ok).slice(0, 8).map((sp) => (
              <li key={sp.id}>
                <Link to={`/sports/${sp.id}/`} className="inline-block rounded-pill bg-creme px-4 py-1.5 text-sm font-bold text-bleu-athlace transition-colors hover:bg-blanc">
                  {sp.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Les sports de la famille */}
      <section className="bg-creme py-16 lg:py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-sans font-black text-bleu-athlace leading-[1.05] text-[length:var(--text-section)] mb-10">
            Choisis ton sport.
          </h2>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {sorted.map((sp) => {
              const body = (
                <>
                  {sp.photo ? (
                    <img src={sp.photo.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-nuit/85 via-nuit/20 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 text-creme">
                    <p className="font-black text-xl leading-tight">{sp.name}</p>
                    <p className="mt-1 text-sm">
                      {sp.ok ? (
                        <span className="text-lime font-bold">
                          Voir les clubs{avail.isReady ? ` (${formatClubCount(avail.sportCount(sp.id))})` : ''}
                        </span>
                      ) : (
                        'Bientôt sur Athlace'
                      )}
                    </p>
                  </div>
                </>
              );
              return (
                <li key={sp.id}>
                  {sp.ok ? (
                    <Link to={`/sports/${sp.id}/`} className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-nuit">
                      {body}
                    </Link>
                  ) : (
                    <div aria-disabled="true" className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-nuit opacity-60">
                      {body}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Quelques clubs de la famille (données réelles, masqué s'il n'y en a pas) */}
      {clubs.length > 0 && (
        <section className="bg-blanc py-16 lg:py-16">
          <div className="container mx-auto px-4">
            <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <h2 className="font-sans font-black text-bleu-athlace leading-[1.05] text-[length:var(--text-section)]">
                Des clubs à découvrir.
              </h2>
              <Button asChild variant="outline">
                <Link to="/clubs/">Voir tous les clubs</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {clubs.map((club) => <ClubPhotoCard key={club.id} club={club} />)}
            </div>
          </div>
        </section>
      )}

      {/* Les autres familles */}
      <section className="bg-creme py-16 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-sans font-black text-bleu-athlace leading-[1.05] text-[length:var(--text-section)]">
              Les autres familles de sports.
            </h2>
            <Button asChild variant="outline">
              <Link to="/sports/">Tous les sports</Link>
            </Button>
          </div>
          <ul className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {others.map((cat) => {
              const cover = cat.sports.map((sp) => sportCover(slugifyDiscipline(sp.name))).find(Boolean);
              return (
                <li key={cat.id}>
                  <Link to={`/sports/famille/${cat.id}/`} className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-nuit">
                    {cover && <img src={cover.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-nuit/85 via-nuit/20 to-transparent" />
                    <div className="absolute inset-x-5 bottom-5 text-creme">
                      <p className="font-black text-xl">{cat.name}</p>
                      <p className="text-sm text-creme/85 line-clamp-1">
                        {cat.sports.slice(0, 3).map((sp) => sp.name).join(', ')}
                        {cat.sports.length > 3 ? '…' : ''}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </Layout>
  );
}
