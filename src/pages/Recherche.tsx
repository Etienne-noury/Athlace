import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, List, SlidersHorizontal, X, Loader2, LocateFixed } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ClubPhotoCard } from '@/components/clubs/ClubPhotoCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useSiteStats } from '@/hooks/useSiteStats';
import { getDisciplineQueryNames, getSubDisciplineValue } from '@/data/disciplines';
import { DisciplineFilter } from '@/components/filters/DisciplineFilter';
import { useAvailableDisciplines } from '@/hooks/useAvailableDisciplines';
import { fetchEnrichedClubs } from '@/lib/api/enriched-clubs';
import { fetchClubsInView, fetchClubsNear, resolveCity } from '@/lib/api/geo-search';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import type { EnrichedClub as Club } from '@/lib/api/enriched-clubs';
import { cn } from '@/lib/utils';
import { getDisciplineDisplayName } from '@/lib/sports-menu';
import { FranceMap, type MapView } from '@/components/map/FranceMap';
import { requestVisitorPosition, reversePlaceName, VisitorPositionError, POSITION_FAILURE_MESSAGES, type PositionFailure, type VisitorPosition } from '@/lib/visitor-position';
import { Slider } from '@/components/ui/slider';

/** Paliers du curseur Distance (non linéaire). */
const DISTANCE_STEPS = [5, 10, 20, 50, 100];
const DISTANCE_MAX = DISTANCE_STEPS[DISTANCE_STEPS.length - 1];
/** Palier le plus proche (en proportion, pour que 7 km donne 5 et 15 km donne 20). */
const nearestStepIndex = (km: number) => DISTANCE_STEPS.reduce((best, step, i) =>
  Math.abs(Math.log(step / km)) < Math.abs(Math.log(DISTANCE_STEPS[best] / km)) ? i : best, 0);

/** Rayon affiché quand on arrive depuis une fiche club (« Voir les clubs autour »). */
const FROM_CLUB_RADIUS = 5;
/** Point de départ passé par une fiche club : ?carte=lat,lng&club=id. */
function parseMapStart(params: URLSearchParams) {
  const raw = params.get('carte');
  if (!raw) return null;
  const [lat, lng] = raw.split(',').map(Number);
  if (raw.split(',').length !== 2 || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 85 || Math.abs(lng) > 180) return null;
  return { lat, lng, id: params.get('club') ?? undefined };
}
function viewAround({ lat, lng }: { lat: number; lng: number }, radiusKm: number): MapView {
  const dLat = radiusKm / 111;
  const dLng = dLat / Math.cos((lat * Math.PI) / 180);
  return { latMin: lat - dLat, latMax: lat + dLat, lngMin: lng - dLng, lngMax: lng + dLng, lat, lng, radiusKm };
}

const EMPTY_RESULTS: { clubs: Club[]; total: number; radiusKm?: number } = { clubs: [], total: 0 };

export default function Recherche() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const aroundRequested = searchParams.get('autour') === '1';
  const radiusParam = Number(searchParams.get('rayon'));
  const chosenRadius = Number.isFinite(radiusParam) && radiusParam > 0 && radiusParam <= DISTANCE_MAX ? DISTANCE_STEPS[nearestStepIndex(radiusParam)] : undefined;
  const setUrlParam = useCallback((key: string, value: string | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      return next;
    }, { replace: true });
  }, [setSearchParams]);
  const [visitorPosition, setVisitorPosition] = useState<VisitorPosition | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'pending' | 'ready' | 'unavailable'>('idle');
  const [locationFailure, setLocationFailure] = useState<PositionFailure | null>(null);
  const [placeName, setPlaceName] = useState<string | null>(null);
  const [locateAttempt, setLocateAttempt] = useState(0);
  const locationPending = aroundRequested && (locationStatus === 'idle' || locationStatus === 'pending');

  useEffect(() => {
    let cancelled = false;
    setVisitorPosition(null);
    setPlaceName(null);
    setLocationFailure(null);
    if (!aroundRequested) {
      setLocationStatus('idle');
      return;
    }
    setLocationStatus('pending');
    requestVisitorPosition().then((position) => {
      if (cancelled) return;
      setVisitorPosition(position);
      setLocationStatus('ready');
      reversePlaceName(position).then((name) => { if (!cancelled) setPlaceName(name); });
    }).catch((error) => {
      if (cancelled) return;
      setLocationStatus('unavailable');
      setLocationFailure(error instanceof VisitorPositionError ? error.reason : 'unavailable');
    });
    return () => { cancelled = true; };
  }, [aroundRequested, locateAttempt]);
  // Arrivée depuis une fiche club : la carte s'ouvre centrée sur lui, avec la liste des clubs autour.
  const [mapStart, setMapStart] = useState(() => parseMapStart(searchParams));
  const [mobileMap, setMobileMap] = useState(!!mapStart);
  const [hoveredClubId, setHoveredClubId] = useState<string | null>(null);
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const clubRefs = useRef(new Map<string, HTMLAnchorElement>());
  // Survol d'un pin : la fiche du club se met en avant et la liste (seule) défile jusqu'à elle ; la page reste figée.
  const hoverFromMap = useCallback((id: string | null) => {
    setHoveredClubId(id);
    const card = id ? clubRefs.current.get(id) : undefined;
    const list = listRef.current;
    if (!card || !list || !window.matchMedia('(min-width: 1280px)').matches) return;
    const c = card.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    if (c.top >= l.top && c.bottom <= l.bottom) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    list.scrollTo({ top: list.scrollTop + c.top - l.top - (list.clientHeight - c.height) / 2, behavior });
  }, []);

  const selectMapClub = useCallback((id: string) => {
    if (!clubRefs.current.has(id)) {
      navigate(`/club/${id}`);
      return;
    }
    setSelectedClubId(id);
    // Sur mobile, la carte reste ouverte : la fiche du club s'affiche en vignette par-dessus.
    if (!window.matchMedia('(min-width: 1280px)').matches) return;
    requestAnimationFrame(() => {
      const item = clubRefs.current.get(id);
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      const list = listRef.current;
      if (item && list && window.matchMedia('(min-width: 1280px)').matches) {
        list.scrollTo({ top: list.scrollTop + item.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight - item.clientHeight) / 2, behavior });
      } else if (item) {
        window.scrollTo({ top: window.scrollY + item.getBoundingClientRect().top - 88, behavior: 'auto' });
      }
      item?.focus({ preventScroll: true });
    });
  }, [navigate]);
  const [page, setPage] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedDiscipline, setSelectedDiscipline] = useState(searchParams.get('discipline') || 'all');
  const [selectedSub, setSelectedSub] = useState(searchParams.get('sous-discipline') || 'all');
  const siteStats = useSiteStats();
  const avail = useAvailableDisciplines();
  const subDiscipline = getSubDisciplineValue(selectedDiscipline, selectedSub, avail.sports);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    next.delete('region');
    next.delete('departement');
    if (!mapStart) { next.delete('carte'); next.delete('club'); }
    const filters = { q: searchQuery, discipline: selectedDiscipline, 'sous-discipline': selectedSub };
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'all') next.set(key, value);
      else next.delete(key);
    });
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
  }, [searchQuery, selectedDiscipline, selectedSub, mapStart, searchParams, setSearchParams]);

  // Si la saisie correspond à une commune, on cherche les clubs autour (rayon élargi si besoin).
  const { data: nearCity = null, isFetching: cityFetching } = useQuery({
    queryKey: ['resolve-city', searchQuery.trim().toLowerCase()],
    queryFn: () => resolveCity(searchQuery),
    enabled: !aroundRequested && searchQuery.trim().length >= 2,
    staleTime: 60 * 60 * 1000,
  });
  const cityReady = aroundRequested || searchQuery.trim().length < 2 || !cityFetching;
  const searchPosition = aroundRequested ? visitorPosition : nearCity;
  const [nearRadius, setNearRadius] = useState<number | undefined>(undefined);
  useEffect(() => { setNearRadius(undefined); }, [searchPosition, selectedDiscipline, selectedSub, chosenRadius]);

  // Zone choisie en déplaçant ou zoomant la carte : la liste montre alors les clubs visibles sur la carte.
  const [mapView, setMapView] = useState<MapView | null>(() => (mapStart ? viewAround(mapStart, FROM_CLUB_RADIUS) : null));
  const [focusRequest, setFocusRequest] = useState<{ lat: number; lng: number; radiusKm: number; n: number } | undefined>(
    () => (mapStart ? { lat: mapStart.lat, lng: mapStart.lng, radiusKm: FROM_CLUB_RADIUS, n: 0 } : undefined));
  const zoneKey = JSON.stringify([searchQuery, aroundRequested, searchPosition?.lat, searchPosition?.lng, chosenRadius]);
  const lastZoneKey = useRef(zoneKey);
  useEffect(() => {
    if (lastZoneKey.current === zoneKey) return;
    lastZoneKey.current = zoneKey;
    setMapView(null);
    setMapStart(null);
  }, [zoneKey]);

  useEffect(() => {
    setPage(0);
  }, [searchQuery, selectedDiscipline, selectedSub, aroundRequested, visitorPosition, chosenRadius, mapView]);

  const { data: searchResult = EMPTY_RESULTS, isLoading, isFetching } = useQuery({
    queryKey: ['clubs', 'search', searchQuery, selectedDiscipline, selectedSub, subDiscipline, page, aroundRequested, searchPosition?.lat, searchPosition?.lng, chosenRadius, mapView],
    enabled: !locationPending && cityReady && (selectedSub === 'all' || avail.isReady),
    placeholderData: (previous) => previous,
    queryFn: async (): Promise<{ clubs: Club[]; total: number; radiusKm?: number }> => {
      if (mapView) {
        return fetchClubsInView({
          latMin: mapView.latMin, latMax: mapView.latMax, lngMin: mapView.lngMin, lngMax: mapView.lngMax,
          origin: searchPosition ?? mapView,
          q: searchPosition ? undefined : searchQuery,
          disciplines: getDisciplineQueryNames(selectedDiscipline),
          sub: subDiscipline,
          limit: 100,
          offset: page * 100,
        });
      }
      if (searchPosition) {
        const r = await fetchClubsNear({
          lat: searchPosition.lat,
          lng: searchPosition.lng,
          disciplines: getDisciplineQueryNames(selectedDiscipline),
          sub: subDiscipline,
          limit: 100,
          offset: page * 100,
          radiusKm: chosenRadius ?? (page > 0 ? nearRadius : undefined),
        });
        if (page === 0) setNearRadius(r.radiusKm);
        return r;
      }
      return fetchEnrichedClubs({
        q: searchQuery,
        disciplines: getDisciplineQueryNames(selectedDiscipline),
        subDiscipline,
        limit: 100,
        offset: page * 100,
      });
    },
  });

  const filteredClubs = searchResult.clubs;
  const sportLabel = selectedDiscipline !== 'all' ? getDisciplineDisplayName(selectedDiscipline) : undefined;
  const pageHeading = sportLabel || nearCity || aroundRequested
    ? `Clubs${sportLabel ? (/^[aeiouyhàâéèêîôû]/i.test(sportLabel) ? ` d’${sportLabel.toLowerCase()}` : ` de ${sportLabel.toLowerCase()}`) : ''}${!aroundRequested && nearCity ? ` à ${nearCity.name}` : aroundRequested ? ' près de toi' : ''}`
    : 'Rechercher un club';
  const selectedClub = selectedClubId ? filteredClubs.find((c) => c.id === selectedClubId) ?? null : null;
  const totalCount = searchResult.total;
  const totalPages = Math.ceil(totalCount / 100);

  useEffect(() => {
    setSelectedClubId(null);
    setHoveredClubId(null);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [filteredClubs]);


  const updateSearchQuery = (value: string) => {
    setSearchQuery(value);
    if (aroundRequested && value.trim()) setUrlParam('autour', null);
  };
  const startAround = () => {
    setSearchQuery('');
    if (aroundRequested) {
      setLocateAttempt((n) => n + 1);
      return;
    }
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('q');
      next.set('autour', '1');
      return next;
    }, { replace: true });
  };
  const stopAround = () => setUrlParam('autour', null);

  const locateProps = {
    onLocate: startAround,
    locating: locationPending,
    aroundActive: aroundRequested && locationStatus !== 'unavailable',
    aroundLabel: placeName,
    onClearAround: stopAround,
  };

  // Distance affichée : la zone de la carte si le visiteur l'a déplacée, sinon le rayon de la recherche.
  const viewRadius = mapView ? mapView.radiusKm : searchPosition ? chosenRadius ?? searchResult.radiusKm ?? 20 : null;
  const [draftStep, setDraftStep] = useState<number | null>(null);
  const stepIndex = draftStep ?? (viewRadius === null ? 2 : nearestStepIndex(Math.min(viewRadius, DISTANCE_MAX)));
  const radiusLabel = viewRadius === null ? '–'
    : draftStep !== null ? `${DISTANCE_STEPS[draftStep]} km`
    : mapView && viewRadius > DISTANCE_MAX ? `+ de ${DISTANCE_MAX} km`
    : `${DISTANCE_STEPS[stepIndex]} km`;
  const commitRadius = (index: number) => {
    setDraftStep(null);
    const km = DISTANCE_STEPS[index];
    if (searchPosition) {
      setMapView(null);
      setUrlParam('rayon', String(km));
    } else if (mapView) {
      setFocusRequest({ lat: mapView.lat, lng: mapView.lng, radiusKm: km, n: Date.now() });
    }
  };
  const distanceFilter = (
    <div className="min-w-0">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <label id="distance-label" className="block text-sm font-bold">Distance</label>
        <span className={cn('text-sm font-bold', viewRadius !== null ? 'text-primary' : 'text-muted-foreground')}>{radiusLabel}</span>
      </div>
      <div className="flex h-10 items-center">
        <Slider aria-labelledby="distance-label" aria-valuetext={radiusLabel} min={0} max={DISTANCE_STEPS.length - 1} step={1}
          disabled={viewRadius === null}
          value={[stepIndex]}
          onValueChange={([i]) => setDraftStep(i)}
          onValueCommit={([i]) => commitRadius(i)} />
      </div>
      {viewRadius === null && (
        <p className="mt-1 text-xs text-muted-foreground xl:hidden">Choisis une ville, « Autour de moi » ou déplace la carte.</p>
      )}
    </div>
  );

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedDiscipline('all');
    setSelectedSub('all');
    setMapView(null);
    setMapStart(null);
    setSearchParams({});
  };

  const activeFiltersCount = [
    searchQuery,
    selectedDiscipline !== 'all' ? selectedDiscipline : '',
    selectedSub !== 'all' ? selectedSub : '',
    mapView ? 'carte' : '',
    aroundRequested ? 'autour' : '',
    chosenRadius ? 'rayon' : '',
  ].filter(Boolean).length;


  return (
    <Layout desktopFixed>
      <div className="relative z-40 hidden shrink-0 border-b border-border bg-blanc xl:block">
        <div className="grid grid-cols-[minmax(220px,1.3fr)_minmax(0,2fr)_minmax(200px,1fr)_auto] items-end gap-4 px-6 py-4">
          <div className="min-w-0">
            <label className="mb-2 block text-sm font-bold">Recherche</label>
            <SearchAutocomplete value={searchQuery} onChange={updateSearchQuery} {...locateProps}
              onPickSport={(id) => { setSelectedDiscipline(id); setSelectedSub('all'); }}
              placeholder="Ville, code postal, sport…" iconClassName="left-3 h-4 w-4" inputClassName="pl-10" />
          </div>
          <DisciplineFilter sport={selectedDiscipline} sub={selectedSub}
            onSportChange={setSelectedDiscipline} onSubChange={setSelectedSub} layout="inline"
            className="grid grid-cols-2 [&>div]:w-full" triggerClassName="w-full" />
          {distanceFilter}
          <Button variant="ghost" onClick={clearFilters} disabled={!activeFiltersCount} className="gap-2">
            <X className="h-4 w-4" />Effacer
          </Button>
        </div>
      </div>

          {/* Mobile Filter Sheet */}
          <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
            <SheetTrigger asChild>
              <Button aria-label="Filtres" variant="outline" className="xl:hidden mx-4 mt-4 gap-2">
                <SlidersHorizontal className="w-4 h-4" />
                Filtres
                {activeFiltersCount > 0 && (
                  <Badge className="ml-1">{activeFiltersCount}</Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-full sm:max-w-md flex flex-col overflow-y-auto"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <SheetHeader>
                <SheetTitle>Filtres</SheetTitle>
                <SheetDescription>Affine ta recherche</SheetDescription>
              </SheetHeader>
              <div className="space-y-6 mt-6 flex-1">
                {/* Same filters as sidebar */}
                <div>
                  <label className="text-sm font-bold mb-2 block">Recherche</label>
                  <SearchAutocomplete
                    value={searchQuery}
                    onChange={updateSearchQuery}
                    {...locateProps}
                    onPickSport={(id) => { setSelectedDiscipline(id); setSelectedSub('all'); }}
                    placeholder="Ville, code postal, sport…"
                    iconClassName="left-3 h-4 w-4"
                    inputClassName="pl-10"
                  />
                </div>
                <DisciplineFilter
                  sport={selectedDiscipline}
                  sub={selectedSub}
                  onSportChange={setSelectedDiscipline}
                  onSubChange={setSelectedSub}
                />
                {distanceFilter}
              </div>
              <div className="sticky bottom-0 -mx-6 -mb-6 mt-6 flex gap-3 border-t border-border bg-background px-6 py-4">
                {activeFiltersCount > 0 && (
                  <Button type="button" variant="outline" className="flex-1" onClick={clearFilters}>
                    Effacer
                  </Button>
                )}
                <Button type="button" className="flex-1" onClick={() => setFiltersOpen(false)}>
                  {isLoading ? 'Voir les clubs' : `Voir ${totalCount} club${totalCount > 1 ? 's' : ''}`}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
      <div className="xl:grid xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] xl:grid-rows-[minmax(0,1fr)]">
        <div ref={listRef} className={cn('min-w-0 px-4 py-6 pb-24 xl:px-6 xl:pb-8 xl:h-full xl:overflow-y-auto xl:overscroll-contain', mobileMap && 'hidden xl:block')}>
          <section className="mb-5">
            <h1 className="text-xl lg:text-2xl font-black text-foreground mb-1">{pageHeading}</h1>
            <p className="text-muted-foreground">
              {locationPending ? 'Localisation en cours… Autorise l’accès à ta position si ton navigateur le demande.' : isLoading ? 'Recherche en cours…' : <>{totalCount} club{totalCount > 1 ? 's' : ''} trouvé{totalCount > 1 ? 's' : ''}</>}
              {!locationPending && !isLoading && mapView ? ' dans la zone de la carte' : ''}
              {!locationPending && !isLoading && !mapView && aroundRequested && visitorPosition ? `${searchResult.radiusKm ? ` dans un rayon de ${searchResult.radiusKm} km` : ''} autour de toi${placeName ? ` (${placeName})` : ''}` : ''}
              {!isLoading && !mapView && !aroundRequested && nearCity && searchResult.radiusKm ? ` dans un rayon de ${searchResult.radiusKm} km autour ${/^[aeiouyhàâéèêîôûAEIOUYHÉÈÊ]/.test(nearCity.name) ? "d’" : "de "}${nearCity.name}` : ''}
              {mapView && (searchPosition || searchQuery.trim()) && (
                <button type="button" onClick={() => setMapView(null)} className="ml-2 font-bold text-primary underline-offset-4 hover:underline">
                  Revenir à ma recherche
                </button>
              )}
            </p>
            {aroundRequested && locationStatus === 'unavailable' && (
              <div role="alert" className="mt-4 flex flex-col gap-3 rounded-xl border border-primary/30 bg-blanc p-4 sm:flex-row sm:items-center">
                <LocateFixed className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                <p className="flex-1 text-sm text-foreground">
                  {POSITION_FAILURE_MESSAGES[locationFailure ?? 'unavailable']} En attendant, les résultats ne sont pas triés par distance.
                </p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setLocateAttempt((n) => n + 1)}>Réessayer</Button>
                  <Button size="sm" variant="outline" onClick={stopAround}>Saisir une ville</Button>
                </div>
              </div>
            )}
          </section>
            {/* Results */}
            {locationPending || isLoading ? (
              <div className="text-center py-16">
                <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
                <p className="text-muted-foreground">Chargement des clubs…</p>
              </div>
            ) : filteredClubs.length === 0 && siteStats.isReady && siteStats.stats.clubs === 0 ? (
              <div className="text-center py-16">
                <img src="/brand/picto-info-bleu.svg" alt="" className="h-16 w-auto mx-auto mb-4" />
                <h3 className="font-sans text-xl font-black text-foreground mb-2">
                  Les clubs arrivent bientôt
                </h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Nous finalisons avec les fédérations l'accord pour publier leurs clubs. L'annuaire sera disponible très prochainement.
                </p>
              </div>
            ) : filteredClubs.length === 0 ? (
              <div className="text-center py-16">
                <img src="/brand/picto-info-bleu.svg" alt="" className="h-16 w-auto mx-auto mb-4" />
                <h3 className="font-sans text-xl font-black text-foreground mb-2">
                  Aucun club trouvé
                </h3>
                <p className="text-muted-foreground mb-6">
                  Essayez de modifier vos critères de recherche
                </p>
                <Button onClick={clearFilters}>Effacer les filtres</Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 md:gap-x-4 min-[1700px]:grid-cols-4">
                {filteredClubs.map((club) => (
                  <ClubPhotoCard
                    key={club.id}
                    club={club}
                    distanceKm={(club as Club & { distanceKm?: number }).distanceKm}
                    dense
                    highlighted={selectedClubId === club.id || hoveredClubId === club.id || (!hoveredClubId && !selectedClubId && mapStart?.id === club.id)}
                    onHover={setHoveredClubId}
                    ref={(node) => { if (node) clubRefs.current.set(club.id, node); else clubRefs.current.delete(club.id); }}
                  />
                ))}
              </div>
            )}
            {isFetching && !isLoading && (
              <p className="text-xs text-muted-foreground text-center mt-4">Mise à jour…</p>
            )}

            {!isLoading && totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || isFetching}
              >
                ← Précédent
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page + 1} / {totalPages || 1}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage((p) => p + 1)}
                disabled={page + 1 >= totalPages || isFetching}
              >
                Suivant
              </Button>
            </div>
            )}


        </div>
        <aside aria-label="Carte des résultats" className={cn(
          'xl:relative xl:block xl:inset-auto xl:h-full',
          mobileMap ? 'fixed inset-x-0 bottom-0 top-16 lg:top-20 z-30' : 'hidden',
        )}>
          <FranceMap height="100%" selectedDiscipline={selectedDiscipline} selectedSub={selectedSub}
            searchQuery={searchPosition ? '' : searchQuery}
            proximity={!mapView && searchPosition && searchResult.radiusKm ? { lat: searchPosition.lat, lng: searchPosition.lng, radiusKm: searchResult.radiusKm } : undefined}
            autoFit={!mapView} onViewChange={setMapView} focusRequest={focusRequest} pinned={mapStart ?? undefined}
            searchMode searchReady={!locationPending && cityReady && !isLoading}
            highlightedClubId={hoveredClubId ?? selectedClubId} onClubClick={selectMapClub} onClubHover={hoverFromMap}
            className="rounded-none border-0 border-l shadow-none" />
          {selectedClub && (
            <div className="absolute bottom-20 xl:bottom-6 left-1/2 -translate-x-1/2 z-[1000] w-[min(92%,420px)] rounded-2xl bg-blanc p-3 shadow-lg">
              <ClubPhotoCard club={selectedClub} compact
                distanceKm={(selectedClub as Club & { distanceKm?: number }).distanceKm} />
              <button type="button" aria-label="Fermer" onClick={() => setSelectedClubId(null)}
                className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-pill bg-blanc shadow-md">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {mobileMap && <Button variant="outline" className="absolute top-4 right-4 z-10 xl:hidden gap-2" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="h-4 w-4" />Filtres
          </Button>}
        </aside>
      </div>
      <Button className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 xl:hidden gap-2 shadow-lg"
        onClick={() => setMobileMap((value) => !value)}>
        {mobileMap ? <List className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
        {mobileMap ? 'Liste' : 'Carte'}
      </Button>
    </Layout>
  );
}
