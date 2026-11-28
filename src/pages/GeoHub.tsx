import { useEffect, useMemo } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { fetchEnrichedClubs } from '@/lib/api/enriched-clubs';
import { slugify, findRegionBySlug, findDepartmentByCode, DEPARTMENTS } from '@/lib/geo';
import { getDisciplineDisplayName } from '@/lib/sports-menu';
import { ArrowLeft, Loader2, Map as MapIcon } from 'lucide-react';
import { PhotoHero } from '@/components/ui/photo-hero';
import { ClubPhotoCard } from '@/components/clubs/ClubPhotoCard';
import { placePhoto, sportCover, GENERIC_PHOTO } from '@/lib/photos';
import { cn } from '@/lib/utils';

export default function GeoHub() {

  const { a, b, c, d } = useParams<{
    a?: string;
    b?: string;
    c?: string;
    d?: string;
  }>();

  const [searchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '0', 10);

  // /clubs/:a/ peut être une région (/clubs/bretagne/) ou un sport (/clubs/football/).
  const aIsRegion = !!(a && findRegionBySlug(a));
  const aIsSport = !!(a && !b && !aIsRegion && getDisciplineDisplayName(a));
  const region = aIsSport ? undefined : a;
  const dpt = b;
  const ville = c;
  const sport = aIsSport ? a : d;


  const regionData = useMemo(() => (region ? findRegionBySlug(region) : undefined), [region]);
  const departmentData = useMemo(() => {
    if (!dpt) return undefined;
    if (dpt.length === 2) return findDepartmentByCode(dpt);
    return DEPARTMENTS.find((d) => slugify(d.name) === dpt || d.code === dpt);
  }, [dpt]);

  const cityName = useMemo(() => {
    if (!ville) return undefined;
    return ville
      .split('-')
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' ')
      .replace(/ D\s/g, " d'")
      .replace(/ L\s/g, " l'")
      .replace(/ S\s/g, ' s');
  }, [ville]);

  const title = useMemo(() => {
    if (sport && cityName) return `${getDisciplineDisplayName(sport)} à ${cityName}`;
    if (sport && departmentData) return `${getDisciplineDisplayName(sport)} en ${departmentData.name}`;
    if (sport && regionData) return `${getDisciplineDisplayName(sport)} en ${regionData.name}`;
    if (cityName) return `Clubs de sport à ${cityName}`;
    if (departmentData) return `Clubs en ${departmentData.name}`;
    if (regionData) return `Clubs en ${regionData.name}`;
    if (sport) return `Clubs de ${getDisciplineDisplayName(sport) || sport} en France`;
    return 'Clubs par zone';
  }, [sport, cityName, departmentData, regionData]);

  useEffect(() => {
    document.title = `${title} - Athlace`;
  }, [title]);

  const params = useMemo(() => {
    const base: Record<string, string> = { limit: '100' };
    if (sport && sport !== 'all') base.discipline = getDisciplineDisplayName(sport) || sport;
    if (regionData) base.region = regionData.name;
    if (departmentData) base.department = departmentData.code;
    if (cityName) base.city = cityName;
    base.offset = String(page * 100);
    return base;
  }, [sport, regionData, departmentData, cityName, page]);

  const { data: result = { clubs: [], total: 0 }, isLoading } = useQuery({
    queryKey: ['geo-hub', params],
    queryFn: () => fetchEnrichedClubs(params),
    staleTime: 5 * 60 * 1000,
  });

  const clubs = result.clubs;
  const total = result.total || clubs.length;
  const cleanAddress = (v?: string | null) =>
    v && v.replace(/[\s,x.-]/gi, '').length > 2 ? v : undefined;


  // Sub-zones and sports for navigation
  const subZones = useMemo(() => {
    const counts = new Map<string, { label: string; slug: string; count: number }>();
    clubs.forEach((c) => {
      if (!regionData) return;
      if (departmentData) {
        if (!c.city) return;
        const key = slugify(cityName ? c.city : c.city);
        const existing = counts.get(key);
        if (existing) existing.count += 1;
        else counts.set(key, { label: c.city, slug: slugify(cityName ? c.city : c.city), count: 1 });
      } else {
        if (!c.postalCode) return;
        const dptCode = c.postalCode.slice(0, 2);
        const dep = findDepartmentByCode(dptCode);
        if (!dep) return;
        const key = dep.code;
        const existing = counts.get(key);
        if (existing) existing.count += 1;
        else counts.set(key, { label: dep.name, slug: slugify(dep.name), count: 1 });
      }
    });
    return Array.from(counts.values()).sort((a, b) => b.count - a.count);
  }, [clubs, regionData, departmentData, cityName]);

  const sports = useMemo(() => {
    const counts = new Map<string, { label: string; slug: string; count: number }>();
    clubs.forEach((c) => {
      if (!c.discipline) return;
      const key = slugify(c.discipline);
      const existing = counts.get(key);
      if (existing) existing.count += 1;
      else counts.set(key, { label: getDisciplineDisplayName(c.discipline) || c.discipline, slug: slugify(c.discipline), count: 1 });
    });
    return Array.from(counts.values()).sort((a, b) => b.count - a.count).slice(0, 30);
  }, [clubs]);

  const buildSubZoneLink = (slug: string) => {
    if (region && !dpt) return `/clubs/${region}/${slug}/`;
    if (region && dpt && !ville) return `/clubs/${region}/${dpt}/${slug}/`;
    return `/clubs/${region}/${dpt}/${ville}/${slug}/`;
  };

  const buildSportLink = (slug: string) => {
    if (region && dpt && ville) return `/clubs/${region}/${dpt}/${ville}/${slug}/`;
    if (region && dpt) return `/clubs/${region}/${dpt}/${slug}/`;
    if (region) return `/clubs/${region}/${slug}/`;
    return `/clubs/${slug}/`;
  };

  // Segment inconnu (ex : /clubs/paris/) : on bascule sur la recherche, qui gère les villes.
  if (a && !b && !aIsRegion && !aIsSport) {
    return <Navigate to={`/clubs/?q=${encodeURIComponent(a.replace(/-/g, ' '))}`} replace />;
  }

  const place = cityName || departmentData?.name || regionData?.name;
  const heroPhoto =
    placePhoto(cityName) ??
    (sport ? sportCover(sport) : undefined) ??
    placePhoto(departmentData?.name) ??
    GENERIC_PHOTO;
  const mapLink = `/clubs/?${new URLSearchParams({
    ...(place && (cityName || departmentData) ? { q: cityName || departmentData!.name } : {}),
    ...(sport ? { discipline: sport } : {}),
  }).toString()}`;
  const bento = !sport ? sports.slice(0, 4) : [];

  return (
    <Layout>
      <PhotoHero photo={heroPhoto} contentClassName="py-12 lg:py-20" caption={heroPhoto === GENERIC_PHOTO || (sport && !placePhoto(cityName)) ? 'Photo d’illustration' : undefined}>
        <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-2 text-sm text-creme/80 mb-6">
          <Link to="/clubs/" className="hover:text-creme">Clubs</Link>
          {region && <span>/</span>}
          {region && <Link to={`/clubs/${region}/`} className="hover:text-creme">{regionData?.name || region}</Link>}
          {dpt && <span>/</span>}
          {dpt && <Link to={`/clubs/${region}/${dpt}/`} className="hover:text-creme">{departmentData?.name || dpt}</Link>}
          {ville && <span>/</span>}
          {ville && <span className="text-creme">{cityName}</span>}
          {sport && <span>/</span>}
          {sport && <span className="text-creme">{getDisciplineDisplayName(sport)}</span>}
        </nav>
        {regionData && (cityName || departmentData) && (
          <p className="text-xs font-bold uppercase tracking-widest text-creme/80 mb-2">{regionData.name}</p>
        )}
        <h1 className="font-sans text-4xl lg:text-6xl font-black text-creme mb-3 max-w-3xl">{title}</h1>
        <p className="text-lg text-creme mb-8">
          {isLoading ? 'Chargement…' : `${total} club${total > 1 ? 's' : ''} référencé${total > 1 ? 's' : ''}`}
        </p>
        <Button asChild size="lg" className="gap-2 font-bold bg-blanc text-primary hover:bg-creme">
          <Link to={mapLink}><MapIcon className="h-5 w-5" />Voir sur la carte</Link>
        </Button>
      </PhotoHero>

      <section className="container mx-auto px-4 py-10 lg:py-14">
        {subZones.length > 0 && (
          <div className="mb-8">
            <h2 className="font-sans font-black mb-3">{departmentData ? 'Villes' : 'Départements'}</h2>
            <div className="flex flex-wrap gap-2">
              {subZones.map((z) => (
                <Link key={z.slug} to={buildSubZoneLink(z.slug)} className="rounded-pill bg-muted px-3 py-1.5 text-sm hover:bg-creme hover:text-primary transition-colors">
                  {z.label} <span className="text-muted-foreground">({z.count})</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <h2 className="font-sans text-2xl lg:text-3xl font-black mb-6">
          {place ? 'Les clubs près de toi.' : 'Les clubs.'}
        </h2>

        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            Chargement des clubs…
          </div>
        )}

        {!isLoading && clubs.length === 0 && (
          <div className="text-center py-12 border border-dashed border-border rounded-xl bg-muted">
            <p className="text-muted-foreground">Aucun club ne correspond à cette zone.</p>
            <Button variant="link" asChild className="mt-2">
              <Link to="/clubs/">Retour à la recherche</Link>
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {clubs.map((club) => (
            <ClubPhotoCard key={club.id} club={club} />
          ))}
        </div>

        {clubs.length > 0 && (page > 0 || clubs.length >= 100) && (
          <div className="flex items-center justify-between pt-10">
            <Button variant="outline" disabled={page === 0} asChild={page > 0}>
              {page > 0 ? (
                <Link to={`?page=${page - 1}`}><ArrowLeft className="w-4 h-4 mr-2" /> Précédent</Link>
              ) : (
                <span><ArrowLeft className="w-4 h-4 mr-2" /> Précédent</span>
              )}
            </Button>
            <span className="text-sm text-muted-foreground">Page {page + 1}</span>
            <Button variant="outline" disabled={clubs.length < 100} asChild={clubs.length >= 100}>
              {clubs.length >= 100 ? (
                <Link to={`?page=${page + 1}`}>Suivant <ArrowLeft className="w-4 h-4 ml-2 rotate-180" /></Link>
              ) : (
                <span>Suivant <ArrowLeft className="w-4 h-4 ml-2 rotate-180" /></span>
              )}
            </Button>
          </div>
        )}
      </section>

      {bento.length >= 2 && (
        <section className="bg-creme py-12 lg:py-16">
          <div className="container mx-auto px-4">
            <h2 className="font-sans text-2xl lg:text-3xl font-black mb-6">Le sport qui te fait envie.</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-4 lg:h-[460px]">
              {bento.map((s, i) => {
                const photo = sportCover(s.slug);
                return (
                  <Link
                    key={s.slug}
                    to={buildSportLink(s.slug)}
                    className={cn(
                      'group relative overflow-hidden rounded-3xl bg-bleu-athlace min-h-[160px]',
                      i === 0 && 'col-span-2 lg:row-span-2',
                      i === 1 && 'lg:col-span-2',
                    )}
                  >
                    {photo && <img src={photo.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-bleu-athlace/90 via-bleu-athlace/30 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-creme">
                      <p className={cn('font-black leading-tight', i === 0 ? 'text-3xl' : 'text-xl')}>{s.label}</p>
                      <p className="text-sm">{s.count} club{s.count > 1 ? 's' : ''}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
