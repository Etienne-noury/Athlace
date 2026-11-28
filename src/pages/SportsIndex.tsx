import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { PageTitle } from '@/components/PageTitle';
import { ARBORESCENCE, slugifyDiscipline, getParentDisciplines } from '@/data/disciplines';
import { PhotoHero } from '@/components/ui/photo-hero';
import { GENERIC_PHOTO } from '@/lib/photos';
import { SportsTypoIndex } from '@/components/sports/SportsTypoIndex';
import { ArrowRight } from 'lucide-react';
import { useAvailableDisciplines, formatClubCount } from '@/hooks/useAvailableDisciplines';

export default function SportsIndex() {
  const avail = useAvailableDisciplines();
  const totalSports = ARBORESCENCE.reduce((acc, c) => acc + c.sports.length, 0);
  // Sous-disciplines réellement présentes en base, comme dans la recherche.
  const totalSubs = ARBORESCENCE.reduce(
    (acc, c) => acc + c.sports.reduce((s, sport) => s + avail.getSport(slugifyDiscipline(sport.name)).subList.length, 0),
    0,
  );

  // Index typographique : sports qui ont des clubs publiés, du plus fourni au moins fourni.
  const indexItems = getParentDisciplines()
    .filter((d) => avail.isSportAvailable(d.id))
    .sort((x, y) => avail.sportCount(y.id) - avail.sportCount(x.id))
    .slice(0, 10)
    .map((d) => ({ id: d.id, name: d.name }));

  return (
    <Layout>
      <PageTitle
        title="Tous les sports"
        description={`Explorez ${totalSports} sports et ${totalSubs} sous-disciplines classés par catégorie sur Athlace.`}
      />
      <PhotoHero photo={GENERIC_PHOTO} contentClassName="py-12 lg:py-20">
        <h1 className="font-sans text-4xl lg:text-6xl font-black text-creme mb-3">Tous les sports</h1>
        <p className="text-lg text-creme">
          {totalSports} sports et {totalSubs} sous-disciplines, classés par catégorie.
        </p>
      </PhotoHero>

      {indexItems.length > 0 && (
        <section className="container mx-auto px-4 pt-12">
          <h2 className="font-sans text-2xl lg:text-3xl font-black mb-6">Les plus fournis en clubs</h2>
          <SportsTypoIndex items={indexItems} />
        </section>
      )}

      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {ARBORESCENCE.map((categorie) => (
            <div
              key={categorie.id}
              className="p-6 bg-card rounded-2xl border border-border hover:border-border transition-colors"
            >
              <h2 className="font-sans text-2xl font-black mb-4">
                {categorie.icon} {categorie.name}
              </h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {categorie.sports.map((sport) => {
                  const id = slugifyDiscipline(sport.name);
                  if (!avail.isSportAvailable(id)) {
                    return (
                      <span
                        key={sport.name}
                        aria-disabled="true"
                        className="px-3 py-1 bg-muted rounded-pill text-sm text-muted-foreground opacity-60 cursor-not-allowed"
                      >
                        {sport.name} · Bientôt
                      </span>
                    );
                  }
                  return (
                    <Link
                      key={sport.name}
                      to={`/sports/${id}/`}
                      className="px-3 py-1 bg-muted rounded-pill text-sm hover:bg-creme hover:text-primary transition-colors"
                    >
                      {sport.name}
                      {avail.isReady && (
                        <span className="ml-1 text-muted-foreground">({formatClubCount(avail.sportCount(id))})</span>
                      )}
                    </Link>
                  );
                })}
              </div>
              {avail.isCategoryAvailable(categorie.id) ? (
                <Link
                  to={`/sports/famille/${categorie.id}/`}
                  className="inline-flex items-center text-sm font-bold text-primary hover:underline"
                >
                  Voir la catégorie {categorie.name} <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              ) : (
                <span className="text-sm text-muted-foreground">Catégorie bientôt disponible</span>
              )}
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
