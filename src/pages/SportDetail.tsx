import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSportPhoto } from '@/components/sports/sport-media';
import { PHOTO_CREDITS } from '@/data/photo-credits';
import { sportCover } from '@/lib/photos';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import {
  ARBORESCENCE,
  disciplines,
  getDisciplineById,
  slugifyDiscipline,
} from '@/data/disciplines';
import { fetchFederationSources, getFederationForDiscipline } from '@/lib/federations-map';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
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

  // Pages voisines à parcourir : le sport et ses façons de pratiquer qui ont une fiche, sinon les sports de la famille.
  const rail = useMemo(() => {
    if (!root) return [];
    const subFiches = practices.filter((p) => guides?.DISCIPLINE_GUIDES[p.id]);
    if (subFiches.length) return [{ id: root.id, name: root.name }, ...subFiches.map(({ id, name }) => ({ id, name }))];
    if (!category) return [{ id: root.id, name: root.name }];
    return disciplines
      .filter((d) => !d.parentId && d.category === category.id && (d.id === root.id || avail.getSport(d.id).count > 0))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
      .map(({ id, name }) => ({ id, name }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root, practices, guides, category, avail.isReady]);
  const railIndex = rail.findIndex((r) => r.id === sport?.id);
  const prevPage = railIndex > 0 ? rail[railIndex - 1] : undefined;
  const nextPage = railIndex >= 0 && railIndex < rail.length - 1 ? rail[railIndex + 1] : undefined;
  const railRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    railRef.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [sport?.id, rail.length]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  if (!sport || !root) {
    return (
      <Layout>
        <section className="py-16 lg:py-16">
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
  // Une façon de pratiquer avec sa fiche mène à la fiche ; sinon directement aux clubs sur la carte (/clubs).
  const withAccroche = (list: { id: string; name: string; count: number }[]) =>
    list.map((p) => {
      const hasFiche = !!guides?.DISCIPLINE_GUIDES[p.id];
      return {
        ...p,
        hasFiche,
        accroche: guides?.DISCIPLINE_GUIDES[p.id]?.accroche,
        href: hasFiche ? `/sports/${p.id}/` : `/clubs/?${new URLSearchParams({ discipline: root.id, 'sous-discipline': p.id })}`,
      };
    });
  const hasGuide = !!(sport.parentId ? disciplineGuide : sportGuide);
  const back = parent
    ? { to: `/sports/${parent.id}/`, label: parent.name }
    : category ? { to: `/sports/famille/${category.id}/`, label: category.name } : { to: '/sports/', label: 'Tous les sports' };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 70 || Math.abs(dy) > 50) return;
    const to = dx < 0 ? nextPage : prevPage;
    if (to) navigate(`/sports/${to.id}/`);
  };

  return (
    <Layout>
      {/* En-tête : grande photo plein cadre, nom du sport en très grand */}
      <header
        className="relative isolate overflow-hidden bg-nuit text-creme"
        onTouchStart={(e) => {
          // Glisser à gauche ou à droite sur la photo : page suivante ou précédente (hors barre des pages).
          if ((e.target as HTMLElement).closest('[data-rail]')) return;
          touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={onTouchEnd}
      >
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
        <div className="container mx-auto flex min-h-[460px] flex-col justify-end gap-5 px-4 pb-10 pt-6 lg:min-h-[540px] lg:pb-12">
          {/* Navigation entre pages voisines : retour, barre de pages qui défile, précédent / suivant. */}
          <div className="mb-auto flex items-center gap-2">
            <Link to={back.to} className="inline-flex h-9 shrink-0 items-center gap-1 rounded-pill bg-nuit/60 pl-2 pr-3.5 text-sm font-bold backdrop-blur transition-colors hover:bg-nuit/80">
              <ChevronLeft className="h-4 w-4" aria-hidden />{back.label}
            </Link>
            {rail.length > 1 && (
              <>
                <nav ref={railRef} data-rail aria-label={`Pages ${parent ? `de ${parent.name}` : category ? `des ${category.name.toLowerCase()}` : 'voisines'}`}
                  className="flex min-w-0 flex-1 snap-x gap-1.5 overflow-x-auto rounded-pill [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {rail.map((p) => (
                    <Link key={p.id} to={`/sports/${p.id}/`} aria-current={p.id === sport.id ? 'page' : undefined}
                      className={`inline-flex h-9 shrink-0 snap-start items-center whitespace-nowrap rounded-pill px-3.5 text-sm font-bold transition-colors ${
                        p.id === sport.id ? 'bg-creme text-nuit' : 'bg-nuit/40 text-creme backdrop-blur hover:bg-nuit/70'}`}>
                      {p.name}
                    </Link>
                  ))}
                </nav>
                <div className="hidden shrink-0 gap-1.5 sm:flex">
                  {[{ to: prevPage, Icon: ChevronLeft, label: 'Page précédente' }, { to: nextPage, Icon: ChevronRight, label: 'Page suivante' }].map(({ to, Icon, label }) =>
                    to ? (
                      <Link key={label} to={`/sports/${to.id}/`} aria-label={`${label} : ${to.name}`} title={to.name}
                        className="flex h-9 w-9 items-center justify-center rounded-pill bg-nuit/60 backdrop-blur transition-colors hover:bg-nuit/80">
                        <Icon className="h-4 w-4" />
                      </Link>
                    ) : (
                      <span key={label} aria-hidden className="flex h-9 w-9 items-center justify-center rounded-pill bg-nuit/30 opacity-40"><Icon className="h-4 w-4" /></span>
                    ))}
                </div>
              </>
            )}
          </div>
          <h1
            className={`max-w-5xl font-sans font-black tracking-[-0.05em] [overflow-wrap:anywhere] [hyphens:auto] ${
              sport.name.length > 14
                ? 'text-[clamp(38px,6vw,72px)] leading-[0.95]'
                : 'text-[clamp(44px,8.5vw,96px)] leading-[0.9]'
            }`}
            lang="fr"
          >
            {sport.name}
          </h1>
          <p className="max-w-2xl text-base font-light leading-relaxed lg:text-lg">{accroche}</p>
          {/* Repères en texte simple (pas des boutons) ; le seul bouton est « Trouver un club ». */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {(heroTags.length > 0 || budget) && (
              <ul className="flex flex-wrap items-center gap-y-1 text-sm text-creme/90">
                {heroTags.map((t, i) => (
                  <li key={t} className="flex items-center">
                    {i > 0 && <span aria-hidden className="mx-2.5 text-lime">•</span>}{t}
                  </li>
                ))}
                {budget && (
                  <li className="flex items-center">
                    {heroTags.length > 0 && <span aria-hidden className="mx-2.5 text-lime">•</span>}
                    <span>Budget <b className="font-bold text-lime">{BUDGET_LABEL[budget].toLowerCase()}</b></span>
                  </li>
                )}
              </ul>
            )}
            {!hasGuide && available && (
              <Link to={allClubsUrl}
                className="ml-auto inline-flex h-11 items-center gap-2 rounded-pill bg-lime px-6 text-sm font-bold text-nuit transition-transform hover:-translate-y-0.5">
                Trouver un club <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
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
              clubsUrl={allClubsUrl}
            />
          )}
          {guides && !sport.parentId && sportGuide && (
            <SportGuideSection id={root.id} name={sport.name} guide={sportGuide} equipment={equipment} practices={withAccroche(practices)} clubsUrl={allClubsUrl} />
          )}
        </Suspense>

        <section id="clubs" className="pt-12">
          <div className="relative isolate overflow-hidden bg-nuit py-16 text-creme lg:py-12">
            <img src="/brand/motif-A-filigrane.png" alt="" aria-hidden className="pointer-events-none absolute -right-16 -top-10 -z-10 h-[140%] w-auto opacity-10" />
            <div className="container mx-auto space-y-6 px-4">
              <span className="flex items-center gap-2.5 text-[13px] font-bold uppercase tracking-[0.12em] text-lime before:h-[3px] before:w-7 before:rounded before:bg-lime before:content-['']">
                Trouver un club
              </span>
              <h2 className="max-w-3xl font-sans text-[clamp(28px,4vw,40px)] font-black leading-[1.05] tracking-[-0.02em]">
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
              {available && (
                <Link to={allClubsUrl} className="inline-flex items-center gap-2 font-bold text-lime hover:underline">
                  Voir {avail.isReady ? `les ${formatClubCount(clubCount)} clubs` : 'tous les clubs'} sur la carte <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </div>
          </div>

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
