import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSportPhoto } from '@/components/sports/sport-media';
import { PHOTO_CREDITS } from '@/data/photo-credits';
import { sportCover } from '@/lib/photos';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import { FranceMap } from '@/components/map/FranceMap';
import { fetchEnrichedClubs } from '@/lib/api/enriched-clubs';
import {
  ARBORESCENCE,
  disciplines,
  getDisciplineById,
  getDisciplineQueryNames,
  getSubDisciplineValue,
  slugifyDiscipline,
} from '@/data/disciplines';
import { fetchFederationSources, getFederationForDiscipline } from '@/lib/federations-map';
import { ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import { slugify } from '@/lib/geo';
import { useAvailableDisciplines, formatClubCount } from '@/hooks/useAvailableDisciplines';
import { useSportGuides } from '@/hooks/useSportGuides';
import { getSportFormSpec } from '@/data/club-form-catalog';
import { usePublishedFederations } from '@/hooks/usePublishedFederations';
import { safeExternalUrl } from '@/lib/safe-url';

// Fiches (mise en page, styles et schémas) chargées seulement quand une fiche s'affiche.
const loadGuide = () => import('@/components/sports/SportGuide');
const SportGuideSection = lazy(() => loadGuide().then((m) => ({ default: m.SportGuideSection })));
const DisciplineGuideSection = lazy(() => loadGuide().then((m) => ({ default: m.DisciplineGuideSection })));
const GuideSources = lazy(() => loadGuide().then((m) => ({ default: m.GuideSources })));

const BUDGET_LABEL = ['', 'Accessible', 'Modéré', 'Élevé'];

/** Photo d'en-tête : d'abord une photo d'ambiance large de la fiche, puis celle du sport parent. */
function heroPhoto(id: string, rootId: string) {
  for (const sid of id === rootId ? [id] : [id, rootId]) {
    for (const slot of ['galerie-2', 'principe', 'galerie-1'] as const) {
      const src = getSportPhoto(sid, slot);
      if (src) return { src, credit: PHOTO_CREDITS[`${sid}/${slot}`] };
    }
  }
  return sportCover(id) ?? sportCover(rootId);
}

/**
 * Page d'un sport ou d'une sous-discipline, au format « Carnet de match » validé le 12/12/2026 :
 * en-tête photo, fiche vérifiée (src/data/sport-guides.ts), façons de pratiquer, recherche de club
 * et carte, sources, fédération et autres sports de la famille.
 */
export default function SportDetail() {
  const { sportId } = useParams<{ sportId: string }>();
  const navigate = useNavigate();
  const avail = useAvailableDisciplines();
  const [query, setQuery] = useState('');
  const [aroundMe, setAroundMe] = useState(false);

  const sport = useMemo(() => {
    if (!sportId) return undefined;
    return getDisciplineById(sportId, avail.sports)
      ?? disciplines.find((d) => slugify(d.name) === sportId);
  }, [sportId, avail.sports]);

  const parent = useMemo(
    () => (sport?.parentId ? disciplines.find((d) => d.id === sport.parentId) : undefined),
    [sport],
  );
  const root = parent ?? sport;
  const category = useMemo(() => ARBORESCENCE.find((c) => c.id === sport?.category), [sport]);
  // Même référentiel de matériel que l'étape 4 du questionnaire club.
  const equipment = useMemo(() => {
    if (!root) return undefined;
    const { provided, toBuy } = getSportFormSpec(root.name, root.category);
    return { provided, toBuy };
  }, [root]);

  const rootAvail = avail.getSport(root?.id);
  const clubCount = sport?.parentId ? (rootAvail.subs[sport.name] ?? 0) : rootAvail.count;

  const practices = useMemo(() => {
    if (!root) return [];
    // Toutes les sous-disciplines présentes en base, pas seulement celles déclarées dans l'arborescence.
    return rootAvail.subList.map(({ name, count }) => {
      const known = disciplines.find((d) => d.parentId === root.id && d.name === name);
      return { id: known?.id ?? `${root.id}--${slugifyDiscipline(name)}`, name, count };
    });
  }, [root, rootAvail]);

  const otherSports = useMemo(() => {
    if (!root || !category) return [];
    return disciplines
      .filter((d) => !d.parentId && d.category === category.id && d.id !== root.id && avail.getSport(d.id).count > 0)
      .sort((a, b) => avail.getSport(b.id).count - avail.getSport(a.id).count)
      .slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root, category, avail.isReady]);

  const { data: federationSources = [] } = useQuery({ queryKey: ['federations'], queryFn: fetchFederationSources });
  const federation = useMemo(
    () => (root ? getFederationForDiscipline(root.id, federationSources) : undefined),
    [root, federationSources],
  );

  const { isPublished } = usePublishedFederations();
  const { data: guides } = useSportGuides();
  const sportGuide = root ? guides?.SPORT_GUIDES[root.id] : undefined;
  const disciplineGuide = sport?.parentId ? guides?.DISCIPLINE_GUIDES[sport.id] : undefined;
  const disciplineFiche = sport?.parentId ? guides?.DISCIPLINE_FICHES[sport.id] : undefined;

  useEffect(() => {
    if (sport) document.title = `${sport.name} : trouver un club - Athlace`;
  }, [sport]);

  const { data: result = { clubs: [], total: 0 }, isLoading } = useQuery({
    queryKey: ['sport-detail', sport?.id, sport?.name],
    queryFn: () =>
      fetchEnrichedClubs({
        disciplines: getDisciplineQueryNames(root?.id),
        subDiscipline: sport?.parentId ? getSubDisciplineValue(sport.parentId, sport.id, avail.sports) : null,
        limit: 6,
      }),
    enabled: !!sport?.name && (!sport?.parentId || avail.isReady),
    staleTime: 5 * 60 * 1000,
  });

  if (!sport || !root) {
    return (
      <Layout>
        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-4 text-center">
            <h1 className="font-sans text-3xl font-black">Sport non trouvé</h1>
            <p className="text-muted-foreground mt-4">Ce sport n'est pas encore référencé sur Athlace.</p>
            <Button className="mt-6" asChild>
              <Link to="/sports/">Voir tous les sports</Link>
            </Button>
          </div>
        </section>
      </Layout>
    );
  }

  const searchParams = () => {
    const params = new URLSearchParams({ discipline: root.id });
    if (sport.parentId) params.set('sous-discipline', sport.id);
    return params;
  };
  const allClubsUrl = `/clubs/?${searchParams().toString()}`;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = searchParams();
    if (aroundMe) params.set('autour', '1');
    else if (query.trim()) params.set('q', query.trim());
    navigate(`/clubs/?${params.toString()}`);
  };

  const available = !avail.isReady || clubCount > 0;
  const hero = heroPhoto(sport.id, root.id);
  const accroche = disciplineGuide?.accroche ?? sportGuide?.accroche
    ?? `Tout ce qu'il faut savoir avant ta première séance, et un club près de chez toi.`;
  const budget = (disciplineFiche ?? sportGuide)?.budget.niveau;
  const heroTags = (disciplineGuide
    ? [disciplineGuide.format, disciplineGuide.lieu, disciplineGuide.age]
    : [sportGuide?.repere?.format, sportGuide?.repere?.lieu, sportGuide?.repere?.age]
  ).filter((t): t is string => !!t && t !== '—');
  const withAccroche = (list: { id: string; name: string; count: number }[]) =>
    list.map((p) => ({ ...p, accroche: guides?.DISCIPLINE_GUIDES[p.id]?.accroche }));

  return (
    <Layout>
      {/* En-tête : grande photo plein cadre, nom du sport en très grand */}
      <header className="relative isolate overflow-hidden bg-nuit text-creme">
        {hero && (
          <img
            src={hero.src}
            alt=""
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50"
            fetchPriority="high"
            decoding="async"
          />
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-nuit via-nuit/40 to-transparent" />
        <div className="container mx-auto flex min-h-[520px] flex-col justify-end gap-6 px-4 pb-12 pt-28 lg:min-h-[640px] lg:pb-16">
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-sm text-creme/90">
            <Link to="/sports/" className="hover:underline">Sports</Link>
            {category && (
              <>
                <span aria-hidden>/</span>
                <Link to={`/sports/famille/${category.id}/`} className="hover:underline">{category.name}</Link>
              </>
            )}
            {parent && (
              <>
                <span aria-hidden>/</span>
                <Link to={`/sports/${parent.id}/`} className="hover:underline">{parent.name}</Link>
              </>
            )}
            <span aria-hidden>/</span>
            <span className="font-bold">{sport.name}</span>
          </nav>
          <h1
            className={`max-w-5xl font-sans font-black tracking-[-0.05em] [overflow-wrap:anywhere] [hyphens:auto] ${
              sport.name.length > 14
                ? 'text-[clamp(44px,7vw,88px)] leading-[0.95]'
                : 'text-[clamp(56px,11vw,120px)] leading-[0.9]'
            }`}
            lang="fr"
          >
            {sport.name}
          </h1>
          <p className="max-w-2xl text-lg font-light leading-relaxed lg:text-[22px] lg:leading-8">{accroche}</p>
          <div className="flex flex-wrap items-center gap-2">
            {heroTags.map((t) => (
              <span key={t} className="inline-flex min-h-8 items-center rounded-full bg-nuit/55 px-4 py-1 text-[13px] font-bold backdrop-blur">
                {t}
              </span>
            ))}
            {budget && (
              <span className="inline-flex min-h-8 items-center rounded-full bg-lime px-4 py-1 text-[13px] font-bold text-nuit">
                Budget {BUDGET_LABEL[budget].toLowerCase()}
              </span>
            )}
            <a
              href="#clubs"
              className="ml-auto inline-flex h-11 items-center rounded-full bg-lime px-6 text-sm font-bold text-nuit transition-transform hover:-translate-y-0.5"
            >
              Trouver un club
            </a>
          </div>
        </div>
        {hero?.credit && (
          <a
            href={safeExternalUrl(hero.credit.url) ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 right-3 text-[10px] text-creme/80 hover:underline"
          >
            Photo : {hero.credit.author} ({hero.credit.license})
          </a>
        )}
      </header>

      {/* Fiche (format « Carnet de match »), recherche de club, puis sources */}
      <div className="sf">
        <div id="comprendre" />
        <Suspense fallback={null}>
          {guides && sport.parentId && disciplineGuide && (
            <DisciplineGuideSection
              id={sport.id}
              parentId={root.id}
              name={sport.name}
              parentName={root.name}
              guide={disciplineGuide}
              parentGuide={sportGuide}
              fiche={disciplineFiche}
              equipment={equipment}
            />
          )}
          {guides && !sport.parentId && sportGuide && (
            <SportGuideSection id={root.id} name={sport.name} guide={sportGuide} equipment={equipment} practices={withAccroche(practices)} />
          )}
        </Suspense>

        <section id="clubs" className="pt-12">
          <div className="relative isolate overflow-hidden bg-nuit py-16 text-creme lg:py-20">
            <img src="/brand/motif-A-filigrane.png" alt="" aria-hidden className="pointer-events-none absolute -right-16 -top-10 -z-10 h-[140%] w-auto opacity-10" />
            <div className="container mx-auto space-y-6 px-4">
              <span className="flex items-center gap-2.5 text-[13px] font-bold uppercase tracking-[0.12em] text-lime before:h-[3px] before:w-7 before:rounded before:bg-lime before:content-['']">
                Trouver un club
              </span>
              <h2 className="max-w-3xl font-sans text-[clamp(32px,5vw,48px)] font-black leading-[1.05] tracking-[-0.02em]">
                {available ? 'Prêt à prendre ta place ?' : `Les clubs de ${sport.name} arrivent bientôt`}
              </h2>
              <p className="max-w-2xl text-lg font-light">
                {available
                  ? `${avail.isReady ? `${formatClubCount(clubCount)} club${clubCount > 1 ? 's' : ''} de ${sport.name} référencé${clubCount > 1 ? 's' : ''}` : 'Des clubs'}, tous affiliés à une fédération agréée. Indique ta ville et trouve celui qui te correspond.`
                  : 'Nous ajoutons les clubs fédération par fédération. Reviens bientôt, ou explore les autres sports de la même famille.'}
              </p>
              {available && (
                <form onSubmit={submit} className="flex max-w-3xl flex-col gap-3 rounded-3xl bg-creme p-3 lg:flex-row">
                  <SearchAutocomplete
                    className="flex-1 min-w-0"
                    value={query}
                    onChange={(value) => { setQuery(value); if (value.trim()) setAroundMe(false); }}
                    onLocate={() => { setQuery(''); setAroundMe(true); }}
                    aroundActive={aroundMe}
                    onClearAround={() => setAroundMe(false)}
                    placeholder="Ville ou code postal"
                    inputClassName="pl-12 h-14 text-base border-0 bg-blanc text-nuit focus-visible:ring-primary"
                  />
                  <button type="submit" className="h-14 rounded-2xl bg-lime px-8 text-base font-bold text-nuit transition-transform hover:-translate-y-0.5">
                    Voir les clubs
                  </button>
                </form>
              )}
            </div>
          </div>

          {available && (
            <div className="container mx-auto space-y-5 px-4 pt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-sans text-2xl font-black lg:text-3xl">Clubs de {sport.name}</h3>
                <Link to={allClubsUrl} className="font-bold text-primary hover:underline">
                  Voir les {avail.isReady ? formatClubCount(clubCount) : ''} clubs
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                <div className="flex flex-col gap-3">
                  {isLoading &&
                    Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[76px] rounded-2xl" />)}
                  {!isLoading &&
                    result.clubs.map((club) => (
                      <Link
                        key={club.id}
                        to={`/club/${club.id}`}
                        className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 transition-colors hover:border-primary"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
                          <MapPin className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-bold">{club.name}</span>
                          <span className="block truncate text-sm font-light">
                            {[club.city, club.departmentCode ? `(${club.departmentCode})` : null].filter(Boolean).join(' ') || 'Ville non précisée'}
                          </span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
                      </Link>
                    ))}
                  <Button variant="outline" className="self-start" asChild>
                    <Link to={allClubsUrl}>Chercher près de chez moi</Link>
                  </Button>
                </div>
                <FranceMap
                  height="420px"
                  selectedDiscipline={root.id}
                  selectedSub={sport.parentId ? sport.id : 'all'}
                  className="rounded-2xl"
                />
              </div>
            </div>
          )}
        </section>

        <Suspense fallback={null}>
          {guides && (sportGuide || disciplineGuide) && (
            <div className="pt-10">
              <GuideSources
                sources={disciplineFiche?.sources ?? sportGuide?.sources ?? []}
                verifiedOn={guides.GUIDES_VERIFIED_ON}
                note={sport.parentId && !disciplineFiche && sportGuide ? `La fiche ${sport.name} reprend les sources du sport ${root.name}` : undefined}
              />
            </div>
          )}
        </Suspense>
      </div>

      {/* Bon à savoir : uniquement des informations vérifiables (fédération). */}
      {federation && (
        <section id="federation" className="scroll-mt-32 container mx-auto px-4 pt-12">
          <div className="flex flex-col gap-4 rounded-2xl bg-card border border-border p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-bold text-primary">La fédération</p>
              <p className="text-lg font-bold">{federation.name}</p>
              <p className="text-sm text-muted-foreground">
                Licence, calendrier des compétitions et règlement officiel : tout est sur son site.
              </p>
            </div>
            {/* Lien seulement après l'accord écrit de la fédération. */}
            {isPublished(federation.code) && safeExternalUrl(federation.url) && (
              <Button variant="outline" asChild>
                <a href={safeExternalUrl(federation.url)!} target="_blank" rel="noopener noreferrer">
                  Site de la fédération <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            )}
          </div>
        </section>
      )}

      {/* Autres sports de la même famille */}
      <section className="container mx-auto px-4 py-12 space-y-4">
        <h2 className="font-sans text-xl font-bold">
          {category ? `Autres ${category.name.toLowerCase()}` : 'Autres sports'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {otherSports.map((s) => (
            <Link
              key={s.id}
              to={`/sports/${s.id}/`}
              className="rounded-pill bg-card border border-border px-4 py-2 text-sm font-bold hover:border-primary"
            >
              {s.name}
            </Link>
          ))}
          <Link to="/sports/" className="rounded-pill bg-card border border-border px-4 py-2 text-sm font-bold hover:border-primary">
            Tous les sports
          </Link>
        </div>
      </section>
    </Layout>
  );
}
