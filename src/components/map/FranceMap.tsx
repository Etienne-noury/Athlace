import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import maplibregl from "maplibre-gl";
import { MapPin, Loader2, Plus, Minus, Navigation2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { fetchEnrichedClubs } from "@/lib/api/enriched-clubs";
import { fetchClubsNear } from "@/lib/api/geo-search";
import type { EnrichedClub } from "@/lib/api/enriched-clubs";
import { getDisciplineById, getDisciplineQueryNames, getSubDisciplineValue } from "@/data/disciplines";
import { getDepartmentCodesByRegionName } from "@/lib/geo";
import { useAvailableDisciplines } from "@/hooks/useAvailableDisciplines";
import "maplibre-gl/dist/maplibre-gl.css";
import { athlaceMapStyle, MAP_ATTRIBUTION, registerMapProtocols, savedMapMode, saveMapMode, type MapMode } from "./athlace-map-style";
import { athlacePinElement, distanceMeters, fitArea, hoverLabel, leafletZoom, mapZoom, wrap } from "./map-helpers";

const FRANCE_CENTER: [number, number] = [46.603354, 1.888334];
const FRANCE_ZOOM = 6;
/** Au-delà de ce zoom, chaque club a son propre marqueur. */
const INDIVIDUAL_ZOOM = 14;

/** Taille de la grille d'agrégation (en degrés) selon le zoom. */
function gridPrecision(zoom: number): number {
  if (zoom <= 3) return 15;
  if (zoom === 4) return 4;
  if (zoom <= 5) return 1.5;
  if (zoom === 6) return 1;
  if (zoom === 7) return 0.6;
  if (zoom === 8) return 0.35;
  if (zoom === 9) return 0.2;
  if (zoom === 10) return 0.1;
  if (zoom === 11) return 0.05;
  if (zoom === 12) return 0.025;
  return 0.012;
}

interface ClusterCell {
  lat: number;
  lng: number;
  cnt: number;
  /** Connu quand la cellule ne contient qu'un club issu des positions déjà chargées. */
  id?: string;
}

interface MapPoint { id: string; lat: number; lng: number }
/** Zone affichée par la carte : bornes, centre et rayon (centre vers le bord le plus proche). */
export interface MapView { latMin: number; latMax: number; lngMin: number; lngMax: number; lat: number; lng: number; radiusKm: number }

/** Bulle de regroupement (même rendu qu'avant : classe athlace-cluster). */
function clusterElement(count: number, size: number, tier: string, label: string, ariaLabel: string) {
  const el = document.createElement("div");
  el.className = `athlace-cluster athlace-cluster--${tier}`;
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.title = ariaLabel;
  const span = document.createElement("span");
  span.setAttribute("aria-label", ariaLabel);
  span.textContent = label;
  el.appendChild(span);
  return el;
}
interface Proximity { lat: number; lng: number; radiusKm: number }
const WORLD_BOUNDS = { latMin: -90, latMax: 90, lngMin: -180, lngMax: 180 };

function aggregatePoints(points: MapPoint[], precision: number): ClusterCell[] {
  const cells = new Map<string, { lat: number; lng: number; cnt: number; id?: string }>();
  for (const point of points) {
    const key = `${Math.floor(point.lat / precision)},${Math.floor(point.lng / precision)}`;
    const cell = cells.get(key) ?? { lat: 0, lng: 0, cnt: 0 };
    cell.lat += point.lat;
    cell.lng += point.lng;
    cell.cnt += 1;
    cell.id = point.id.replace(/^fed:/, '');
    cells.set(key, cell);
  }
  return [...cells.values()].map((cell) => ({ lat: cell.lat / cell.cnt, lng: cell.lng / cell.cnt, cnt: cell.cnt, id: cell.cnt === 1 ? cell.id : undefined }));
}

interface FranceMapProps {
  height?: string;
  selectedDiscipline?: string;
  selectedSub?: string;
  selectedRegion?: string;
  locationQuery?: string;
  searchQuery?: string;
  proximity?: Proximity;
  searchMode?: boolean;
  searchReady?: boolean;
  maxClubs?: number;
  /** Mode recherche : uniquement les résultats de la page courante, sans requête carte. */
  clubs?: EnrichedClub[];
  highlightedClubId?: string | null;
  onClubClick?: (clubId: string) => void;
  /** Survol d'un pin de club (null quand la souris en sort) : la page peut mettre la fiche en avant. */
  onClubHover?: (clubId: string | null) => void;
  /** Appelé quand le visiteur déplace ou zoome la carte (pas lors des recentrages automatiques). */
  onViewChange?: (view: MapView) => void;
  /** false : la carte garde la zone choisie par le visiteur au lieu de se recentrer sur les résultats. */
  autoFit?: boolean;
  /** Demande de cadrage sur un rayon autour d'un point (curseur Distance). */
  focusRequest?: { lat: number; lng: number; radiusKm: number; n: number };
  className?: string;
}

export function FranceMap({
  height = "500px",
  selectedDiscipline = "all",
  selectedSub = "all",
  selectedRegion = "all",
  locationQuery = "",
  searchQuery = "",
  proximity,
  searchMode = false,
  searchReady = true,
  maxClubs = 500,
  clubs,
  highlightedClubId,
  onClubClick,
  onViewChange,
  onClubHover,
  autoFit = true,
  focusRequest,
  className = "",
}: FranceMapProps) {
  const navigate = useNavigate();
  const onViewChangeRef = useRef(onViewChange);
  onViewChangeRef.current = onViewChange;
  const onClubHoverRef = useRef(onClubHover);
  onClubHoverRef.current = onClubHover;
  const hoverPin = (el: HTMLElement, id: string) => {
    el.addEventListener("mouseenter", () => onClubHoverRef.current?.(id));
    el.addEventListener("mouseleave", () => onClubHoverRef.current?.(null));
  };
  // Les déplacements faits par le code (recentrage) ne doivent pas être pris pour un geste du visiteur.
  const programmaticRef = useRef(false);
  const moveProgrammatically = (move: () => void) => {
    programmaticRef.current = true;
    move();
    setTimeout(() => { programmaticRef.current = false; }, 0);
  };
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  // Marqueurs affichés (bulles, pins) : retirés et recréés à chaque mise à jour, comme l'ancien calque Leaflet.
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const clearMarkers = () => { markersRef.current.forEach((m) => m.remove()); markersRef.current = []; };
  const addMarker = (marker: maplibregl.Marker) => { if (mapRef.current) { marker.addTo(mapRef.current); markersRef.current.push(marker); } return marker; };
  const resultMarkersRef = useRef(new Map<string, HTMLElement>());
  const [styleReady, setStyleReady] = useState(false);
  // Incrémenté à chaque chargement de fond (plan / satellite) : les calques ajoutés par le site sont alors remis.
  const [styleVersion, setStyleVersion] = useState(0);
  const [pitched, setPitched] = useState(false);
  const [bearing, setBearing] = useState(0);
  const [mode, setMode] = useState<MapMode>(savedMapMode);
  const [t3d, setT3d] = useState(false);
  const [modesOpen, setModesOpen] = useState(false);
  const veilRef = useRef<HTMLDivElement>(null);
  const restyleRef = useRef(0);
  /* Changement de vue (repris de la carte de Malo) : on fige l'image actuelle, on recharge entièrement le style,
     puis fondu vers la nouvelle vue dès qu'elle est prête. */
  const restyle = (nextMode: MapMode, next3d: boolean) => {
    const map = mapRef.current;
    const veil = veilRef.current;
    if (!map) return;
    const id = ++restyleRef.current;
    const go = (url: string | null) => {
      if (url && veil) { veil.style.backgroundImage = `url(${url})`; veil.classList.add("on"); }
      map.setStyle(athlaceMapStyle(false, nextMode, next3d), { diff: false });
      const done = () => {
        if (id !== restyleRef.current || !veil) return;
        veil.classList.remove("on");
        setTimeout(() => { if (id === restyleRef.current) veil.style.backgroundImage = ""; }, 400);
      };
      map.once("idle", done);
      setTimeout(done, 2500);
    };
    let snapped = false;
    map.once("render", () => {
      if (snapped) return;
      snapped = true;
      let url: string | null = null;
      try { url = map.getCanvas().toDataURL("image/jpeg", 0.8); } catch { /* image indisponible */ }
      go(url);
    });
    map.triggerRepaint();
    setTimeout(() => { if (!snapped) { snapped = true; go(null); } }, 250);
  };
  const chooseMode = (next: MapMode) => {
    setModesOpen(false);
    if (next === mode) return;
    setMode(next);
    saveMapMode(next);
    restyle(next, t3d);
  };
  /* Le relief s'affiche en projection plane ; le globe revient quand on quitte la 3D. */
  const toggle3d = () => {
    const map = mapRef.current;
    if (!map) return;
    const next = !t3d;
    setT3d(next);
    const st = athlaceMapStyle(false, mode, next) as unknown as { projection: maplibregl.ProjectionSpecification; terrain?: maplibregl.TerrainSpecification; sky?: maplibregl.SkySpecification };
    map.setProjection(st.projection);
    map.setTerrain(st.terrain ?? null);
    try { map.setSky(st.sky ?? {}); } catch { /* ciel non pris en charge */ }
    map.easeTo({ pitch: next ? 65 : 0, bearing: next ? map.getBearing() - 20 : 0, zoom: next && mode === "plan" ? Math.max(map.getZoom(), 15.5) : map.getZoom(), duration: 1200 });
  };
  useEffect(() => {
    if (!modesOpen) return;
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("[data-map-modes]")) setModesOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [modesOpen]);
  const [bounds, setBounds] = useState<{ latMin: number; latMax: number; lngMin: number; lngMax: number } | null>(null);
  const [zoom, setZoom] = useState<number>(FRANCE_ZOOM);

  const disciplineNames = getDisciplineQueryNames(selectedDiscipline);
  const avail = useAvailableDisciplines();
  const subDiscipline = getSubDisciplineValue(selectedDiscipline, selectedSub, avail.sports);
  const subReady = selectedSub === 'all' || avail.isReady;
  const postalPrefixes = getDepartmentCodesByRegionName(selectedRegion);
  const clusterMode = zoom < INDIVIDUAL_ZOOM;
  // Sur petit écran, bulles plus petites et grille plus large pour éviter qu'elles se chevauchent.
  const isSmallScreen = typeof window !== "undefined" && window.innerWidth < 640;

  // The existing cluster RPC has no name search, region-text or distance filter.
  // For those filters, fetch all matching positions (not the current list page),
  // then use the same grid to retain exact circle and text-search semantics.
  const needsFilteredPoints = searchMode && (!!proximity || !!searchQuery.trim() || selectedRegion !== 'all');
  const filterKey = JSON.stringify([disciplineNames, subDiscipline, selectedRegion, locationQuery, searchQuery, proximity]);
  const { data: filteredPoints, isFetching: isFetchingPoints } = useQuery({
    queryKey: ['clubs', 'map-filtered-positions', filterKey],
    enabled: clubs === undefined && searchReady && subReady && needsFilteredPoints,
    queryFn: async (): Promise<MapPoint[]> => {
      const points: MapPoint[] = [];
      for (let offset = 0; ; offset += 1000) {
        if (proximity) {
          const result = await fetchClubsNear({ ...proximity, disciplines: disciplineNames, sub: subDiscipline, region: selectedRegion, limit: 1000, offset });
          points.push(...result.clubs.map((club) => ({ id: club.id, ...club.coordinates })));
          if (offset + result.clubs.length >= result.total || result.clubs.length === 0) break;
        } else {
          let query = supabase.from('club_points_public').select('id,latitude,longitude').order('id').range(offset, offset + 999)
            .not('latitude', 'is', null).not('longitude', 'is', null).neq('latitude', 0).neq('longitude', 0);
          if (disciplineNames.length) query = query.in('discipline', disciplineNames);
          if (subDiscipline) query = query.contains(disciplineNames.every((name) => name === 'Danse') ? 'dance_families' : 'sub_disciplines', [subDiscipline]);
          if (selectedRegion !== 'all') query = query.ilike('region', `%${selectedRegion}%`);
          if (searchQuery.trim()) {
            const q = searchQuery.trim();
            query = query.or(`name.ilike.%${q}%,city.ilike.%${q}%,postal_code.ilike.%${q}%`);
          }
          const { data, error } = await query;
          if (error) throw error;
          for (const row of data ?? []) {
            if (row.id && row.latitude !== null && row.longitude !== null) points.push({ id: `fed:${row.id}`, lat: row.latitude, lng: row.longitude });
          }
          if (!data || data.length < 1000) break;
        }
      }
      return points;
    },
  });

  const fetchCells = async (area: typeof WORLD_BOUNDS, precision: number): Promise<ClusterCell[]> => {
    const { data, error } = await supabase.rpc('map_club_clusters', {
      p_lat_min: area.latMin, p_lat_max: area.latMax, p_lng_min: area.lngMin, p_lng_max: area.lngMax,
      p_precision: precision, p_disciplines: disciplineNames.length ? disciplineNames : null,
      p_postal_prefixes: postalPrefixes.length ? postalPrefixes : null,
      p_location: locationQuery.trim() || null, p_sub_discipline: subDiscipline,
    });
    if (error) throw error;
    return (data ?? []) as ClusterCell[];
  };

  const { data: extentCells } = useQuery({
    queryKey: ['clubs', 'map-filter-extent', filterKey],
    enabled: searchMode && searchReady && subReady && !needsFilteredPoints,
    queryFn: () => fetchCells(WORLD_BOUNDS, 0.012),
  });
  const recenteredFilterRef = useRef<string | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!autoFit) { recenteredFilterRef.current = null; return; }
    if (!map || !containerRef.current?.clientWidth || !searchMode || !searchReady || recenteredFilterRef.current === filterKey) return;
    if (needsFilteredPoints ? !filteredPoints : !extentCells) return;
    recenteredFilterRef.current = filterKey;
    moveProgrammatically(() => {
    if (proximity) {
      const latitudeDelta = proximity.radiusKm / 111;
      const longitudeDelta = latitudeDelta / Math.cos(proximity.lat * Math.PI / 180);
      fitArea(map, [[proximity.lat - latitudeDelta, proximity.lng - longitudeDelta], [proximity.lat + latitudeDelta, proximity.lng + longitudeDelta]], 30, INDIVIDUAL_ZOOM, false);
    } else {
      const points = needsFilteredPoints ? filteredPoints ?? [] : extentCells ?? [];
      if (points.length) fitArea(map, points.map((point) => [point.lat, point.lng] as [number, number]), 30, INDIVIDUAL_ZOOM, false);
      else map.jumpTo({ center: [FRANCE_CENTER[1], FRANCE_CENTER[0]], zoom: mapZoom(FRANCE_ZOOM) });
    }
    });
  }, [filterKey, searchMode, searchReady, needsFilteredPoints, filteredPoints, extentCells, proximity, bounds, autoFit]);

  // Curseur Distance sans recherche de lieu : cadre la carte sur ce rayon (compte comme un geste du visiteur).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusRequest) return;
    const latitudeDelta = focusRequest.radiusKm / 111;
    const longitudeDelta = latitudeDelta / Math.cos(focusRequest.lat * Math.PI / 180);
    fitArea(map, [[focusRequest.lat - latitudeDelta, focusRequest.lng - longitudeDelta], [focusRequest.lat + latitudeDelta, focusRequest.lng + longitudeDelta]], 0, 22, true);
  }, [focusRequest]);

  // Zone de recherche : cercle du rayon + point au centre (ville saisie ou position du visiteur).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReady || !proximity) return;
    const css = getComputedStyle(document.documentElement);
    const primary = `hsl(${css.getPropertyValue("--primary").trim()})`;
    const steps = 96;
    const ring: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * 2 * Math.PI;
      const dLat = (proximity.radiusKm / 111.32) * Math.sin(a);
      const dLng = (proximity.radiusKm / (111.32 * Math.cos(proximity.lat * Math.PI / 180))) * Math.cos(a);
      ring.push([proximity.lng + dLng, proximity.lat + dLat]);
    }
    map.addSource("athlace-zone", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } } });
    map.addLayer({ id: "athlace-zone-fill", type: "fill", source: "athlace-zone", paint: { "fill-color": primary, "fill-opacity": 0.06 } });
    map.addLayer({ id: "athlace-zone-line", type: "line", source: "athlace-zone", paint: { "line-color": primary, "line-width": 1.5 } });
    const dot = document.createElement("div");
    dot.className = "athlace-zone-center";
    const center = new maplibregl.Marker({ element: dot }).setLngLat([proximity.lng, proximity.lat]).addTo(map);
    return () => {
      center.remove();
      if (map.getLayer("athlace-zone-fill")) map.removeLayer("athlace-zone-fill");
      if (map.getLayer("athlace-zone-line")) map.removeLayer("athlace-zone-line");
      if (map.getSource("athlace-zone")) map.removeSource("athlace-zone");
    };
  }, [proximity?.lat, proximity?.lng, proximity?.radiusKm, styleReady, styleVersion]);

  // Bulles agrégées côté base : le nombre affiché est le nombre exact de clubs.
  const { data: clusters = [], isFetching: isFetchingClusters } = useQuery({
    queryKey: ["clubs", "map-clusters", disciplineNames, subDiscipline, postalPrefixes, locationQuery, bounds, zoom, isSmallScreen],
    queryFn: async (): Promise<ClusterCell[]> => {
      if (!bounds) return [];
      const { data, error } = await supabase.rpc("map_club_clusters", {
        p_lat_min: bounds.latMin,
        p_lat_max: bounds.latMax,
        p_lng_min: bounds.lngMin,
        p_lng_max: bounds.lngMax,
        p_precision: gridPrecision(zoom) * (isSmallScreen ? 1.8 : 1),
        p_disciplines: disciplineNames.length > 0 ? disciplineNames : null,
        p_postal_prefixes: postalPrefixes.length > 0 ? postalPrefixes : null,
        p_location: locationQuery?.trim() || null,
        p_sub_discipline: subDiscipline,
      });
      if (error) {
        console.error("[map_club_clusters]", error.message);
        return [];
      }
      return (data ?? []) as ClusterCell[];
    },
    enabled: clubs === undefined && bounds !== null && (searchMode || clusterMode) && subReady && searchReady && !needsFilteredPoints,
  });

  // Mode « clubs fournis » : mêmes bulles et mêmes pins, calculés sur la liste reçue.
  const inBounds = (lat: number, lng: number) => !!bounds && lat >= bounds.latMin && lat <= bounds.latMax && lng >= bounds.lngMin && lng <= bounds.lngMax;
  const providedClubs = clubs?.filter((club) => Number.isFinite(club.coordinates.lat) && Number.isFinite(club.coordinates.lng) && club.coordinates.lat !== 0 && club.coordinates.lng !== 0);
  const visiblePoints = (filteredPoints ?? []).filter((point) => bounds && point.lat >= bounds.latMin && point.lat <= bounds.latMax && point.lng >= bounds.lngMin && point.lng <= bounds.lngMax);
  const visibleClusters = providedClubs
    ? aggregatePoints(providedClubs.filter((c) => inBounds(c.coordinates.lat, c.coordinates.lng)).map((c) => ({ id: c.id, ...c.coordinates })), gridPrecision(zoom) * (isSmallScreen ? 1.8 : 1))
    : needsFilteredPoints ? aggregatePoints(visiblePoints, gridPrecision(zoom) * (isSmallScreen ? 1.8 : 1)) : clusters;

  const { data: fetchedClubs = [], isFetching: isFetchingClubs } = useQuery({
    queryKey: ["clubs", "map", filterKey, bounds, searchMode, filteredPoints],
    queryFn: async () => {
      if (searchMode) {
        const all: EnrichedClub[] = [];
        if (needsFilteredPoints) {
          const ids = [...new Set(visiblePoints.map((point) => point.id.replace(/^fed:/, '')))];
          for (let offset = 0; offset < ids.length; offset += 200) {
            const { data, error } = await supabase.from('club_points_public').select('*').in('id', ids.slice(offset, offset + 200))
              .gte('latitude', bounds!.latMin).lte('latitude', bounds!.latMax).gte('longitude', bounds!.lngMin).lte('longitude', bounds!.lngMax);
            if (error) throw error;
            const { rowToClub } = await import('@/lib/api/enriched-clubs');
            all.push(...(data ?? []).map((row) => rowToClub(row as unknown as Parameters<typeof rowToClub>[0])));
          }
        } else {
          for (let offset = 0; ; offset += 1000) {
            const result = await fetchEnrichedClubs({ disciplines: disciplineNames, subDiscipline, location: locationQuery, postalPrefixes, ...(bounds ?? {}), limit: 1000, offset, pins: true });
            all.push(...result.clubs);
            if (offset + result.clubs.length >= result.total || !result.clubs.length) break;
          }
        }
        return all.filter((club) => club.coordinates.lat !== 0 && club.coordinates.lng !== 0);
      }
      const result = await fetchEnrichedClubs({
        disciplines: disciplineNames,
        subDiscipline,
        location: locationQuery,
        postalPrefixes,
        limit: maxClubs,
        pins: true,
        ...(bounds ?? {}),
      });
      return result.clubs.filter((c) => c.coordinates?.lat && c.coordinates?.lng);
    },
    enabled: clubs === undefined && bounds !== null && !clusterMode && subReady && searchReady && (!needsFilteredPoints || filteredPoints !== undefined),
  });

  const displayedClubs = providedClubs ? providedClubs.filter((c) => inBounds(c.coordinates.lat, c.coordinates.lng)) : fetchedClubs;
  const locatedResults = providedClubs;
  const totalInView = locatedResults ? locatedResults.length : (searchMode || clusterMode)
    ? visibleClusters.reduce((sum, cell) => sum + Number(cell.cnt), 0)
    : displayedClubs.length;
  const isFetching = clubs === undefined && (isFetchingPoints || (clusterMode ? isFetchingClusters : isFetchingClubs));

  // Création de la carte (MapLibre, fond « Plans » d'Athlace), une seule fois.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    registerMapProtocols();
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: athlaceMapStyle(false, savedMapMode(), false),
      center: [FRANCE_CENTER[1], FRANCE_CENTER[0]],
      zoom: mapZoom(FRANCE_ZOOM),
      maxPitch: 76,
      attributionControl: false,
      fadeDuration: 150,
      dragRotate: true,
    });
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: MAP_ATTRIBUTION }), "bottom-right");
    mapRef.current = map;
    map.once("load", () => setStyleReady(true));
    map.on("style.load", () => setStyleVersion((v) => v + 1));

    const updateBounds = () => {
      const b = map.getBounds();
      const area = {
        latMin: Math.max(-90, b.getSouth()), latMax: Math.min(90, b.getNorth()),
        lngMin: Math.max(-180, b.getWest()), lngMax: Math.min(180, b.getEast()),
      };
      setBounds(area);
      setZoom(leafletZoom(map.getZoom()));
      return area;
    };
    const onMoveEnd = () => {
      const area = updateBounds();
      if (programmaticRef.current || !containerRef.current?.clientWidth) return;
      const c = map.getCenter();
      const radiusKm = Math.min(distanceMeters(c.lat, c.lng, c.lat, area.lngMax), distanceMeters(c.lat, c.lng, area.latMax, c.lng)) / 1000;
      onViewChangeRef.current?.({ ...area, lat: c.lat, lng: c.lng, radiusKm });
    };
    const onRotate = () => { setBearing(map.getBearing()); setPitched(map.getPitch() >= 10); };
    updateBounds();
    map.on("moveend", onMoveEnd);
    map.on("rotate", onRotate);
    map.on("pitch", onRotate);
    const resizeObserver = new ResizeObserver(() => {
      moveProgrammatically(() => {
        map.resize();
        updateBounds();
      });
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Bulles de regroupement
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !clusterMode) return;

    clearMarkers();
    resultMarkersRef.current.clear();
    // Un seul club dans la zone : directement le pin du club, cliquable, sans devoir zoomer.
    const openClub = (id: string) => (onClubClick ? onClubClick(id) : navigate(`/club/${encodeURIComponent(id)}`));
    const findClubAt = async (cell: ClusterCell) => {
      const d = 0.00002;
      let query = supabase.from('club_points_public').select('id, name')
        .gte('latitude', cell.lat - d).lte('latitude', cell.lat + d)
        .gte('longitude', cell.lng - d).lte('longitude', cell.lng + d).limit(1);
      if (disciplineNames.length) query = query.in('discipline', disciplineNames);
      if (subDiscipline) query = query.contains(disciplineNames.every((name) => name === 'Danse') ? 'dance_families' : 'sub_disciplines', [subDiscipline]);
      const { data } = await query;
      return data?.[0] ?? null;
    };
    visibleClusters.forEach((cell) => {
      const count = Number(cell.cnt);
      if (count === 1) {
        const el = athlacePinElement("Club");
        const label = hoverLabel(map, el, [cell.lng, cell.lat]);
        // Identité du club chargée une fois, au premier survol ou clic.
        let club: Promise<{ id: string; name: string } | null> | null = null;
        const resolve = () => (club ??= cell.id
          ? Promise.resolve({ id: cell.id, name: (clubs ?? []).find((c) => c.id === cell.id)?.name ?? '' })
          : findClubAt(cell));
        let hovered = false;
        el.addEventListener("mouseenter", async () => {
          hovered = true;
          const found = await resolve();
          if (!found || !hovered) return;
          if (found.name) label.show(found.name);
          onClubHoverRef.current?.(found.id);
        });
        el.addEventListener("mouseleave", () => { hovered = false; label.hide(); onClubHoverRef.current?.(null); });
        el.addEventListener("click", async () => {
          const found = await resolve();
          if (found) openClub(found.id);
          else map.easeTo({ center: [cell.lng, cell.lat], zoom: mapZoom(INDIVIDUAL_ZOOM) });
        });
        if (cell.id) resultMarkersRef.current.set(cell.id, el);
        addMarker(new maplibregl.Marker({ element: wrap(el), anchor: "bottom" }).setLngLat([cell.lng, cell.lat]));
        return;
      }
      const baseSize = count < 10 ? 40 : count < 100 ? 52 : count < 1000 ? 64 : 76;
      const size = isSmallScreen ? Math.round(baseSize * 0.75) : baseSize;
      const tier = count < 10 ? "sm" : count < 100 ? "md" : "lg";
      const countLabel = count >= 1000 ? `${Math.round(count / 100) / 10}k` : String(count);

      const el = clusterElement(count, size, tier, countLabel, `${count} clubs dans cette zone`);
      el.addEventListener("click", () => {
        map.easeTo({ center: [cell.lng, cell.lat], zoom: mapZoom(Math.min(leafletZoom(map.getZoom()) + 2, INDIVIDUAL_ZOOM + 2)) });
      });
      addMarker(new maplibregl.Marker({ element: wrap(el) }).setLngLat([cell.lng, cell.lat]));
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clusters, filteredPoints, bounds, clusterMode, isSmallScreen, clubs, onClubClick, styleReady]);

  // Marqueurs individuels (zoom quartier)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || clusterMode) return;

    clearMarkers();
    resultMarkersRef.current.clear();

    // Plusieurs clubs exactement au même endroit : un seul marqueur avec le nombre, et la liste au clic.
    const byPosition = new Map<string, typeof displayedClubs>();
    displayedClubs.forEach((club) => {
      const key = `${club.coordinates.lat.toFixed(5)},${club.coordinates.lng.toFixed(5)}`;
      byPosition.set(key, [...(byPosition.get(key) ?? []), club]);
    });
    byPosition.forEach((group) => {
      if (group.length < 2) return;
      const { lat, lng } = group[0].coordinates;
      const el = clusterElement(group.length, 36, "sm", String(group.length), `${group.length} clubs à cette adresse`);
      const list = document.createElement("div");
      list.style.minWidth = "220px";
      const heading = document.createElement("div");
      heading.style.cssText = "font-weight:700; margin-bottom:6px;";
      heading.textContent = `${group.length} clubs à cette adresse`;
      list.appendChild(heading);
      const ul = document.createElement("ul");
      ul.style.cssText = "max-height:220px; overflow:auto; margin:0; padding:0; list-style:none;";
      group.forEach((club) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `/club/${encodeURIComponent(club.id)}`;
        a.textContent = `${club.name}, ${club.disciplineName}`;
        a.style.cssText = "display:block; padding:4px 0; color:hsl(var(--primary));";
        if (onClubClick) {
          a.addEventListener("click", (event) => { event.preventDefault(); onClubClick(club.id); });
        }
        li.appendChild(a);
        ul.appendChild(li);
      });
      list.appendChild(ul);
      const popup = new maplibregl.Popup({ closeButton: true, offset: 20, maxWidth: "280px", className: "athlace-popup" }).setDOMContent(list);
      group.forEach((club) => resultMarkersRef.current.set(club.id, el));
      addMarker(new maplibregl.Marker({ element: wrap(el) }).setLngLat([lng, lat]).setPopup(popup));
    });

    displayedClubs.forEach((club) => {
      const key = `${club.coordinates.lat.toFixed(5)},${club.coordinates.lng.toFixed(5)}`;
      if ((byPosition.get(key)?.length ?? 0) > 1) return;
      const discipline = getDisciplineById(club.discipline);
      const disciplineName = club.disciplineName;

      const el = athlacePinElement(club.name);
      const lngLat: [number, number] = [club.coordinates.lng, club.coordinates.lat];
      if (searchMode || onClubClick) {
        const label = hoverLabel(map, el, lngLat);
        el.addEventListener('mouseenter', () => label.show(club.name));
        el.addEventListener('mouseleave', () => label.hide());
        el.addEventListener('click', () => onClubClick?.(club.id));
        hoverPin(el, club.id);
        resultMarkersRef.current.set(club.id, el);
        addMarker(new maplibregl.Marker({ element: wrap(el), anchor: 'bottom' }).setLngLat(lngLat));
        return;
      }

      // Popup construite en éléments DOM avec textContent : le nom, la ville et la discipline
      // viennent de la base (imports fédérations, fiches proposées) et ne doivent jamais être
      // interprétés comme du HTML (risque de script injecté, XSS).
      const popup = document.createElement("div");
      popup.style.minWidth = "220px";
      const tags = document.createElement("div");
      tags.style.cssText = "margin-bottom:8px; display:flex; gap:8px; align-items:center; flex-wrap:wrap;";
      const disciplineEl = document.createElement("span");
      disciplineEl.style.cssText = "font-size:12px; padding:2px 8px; border-radius:999px; background: hsl(var(--muted)); color: hsl(var(--muted-foreground));";
      disciplineEl.textContent = disciplineName;
      tags.append(disciplineEl);
      const nameEl = document.createElement("div");
      nameEl.style.cssText = "font-weight:600; color:hsl(var(--foreground)); margin-bottom:4px;";
      nameEl.textContent = club.name;
      const placeEl = document.createElement("div");
      placeEl.style.cssText = "font-size:12px; color:hsl(var(--muted-foreground)); margin-bottom:10px;";
      placeEl.textContent = `${club.city}, ${club.region}`;
      const link = document.createElement("a");
      link.href = `/club/${encodeURIComponent(club.id)}`;
      link.style.cssText = "display:block; text-align:center; text-decoration:none; padding:8px 10px; border-radius:8px; background:hsl(var(--primary)); color:hsl(var(--primary-foreground)); font-weight:600;";
      link.textContent = "Voir le club";
      popup.append(tags, nameEl, placeEl, link);

      addMarker(new maplibregl.Marker({ element: wrap(el), anchor: 'bottom' }).setLngLat(lngLat)
        .setPopup(new maplibregl.Popup({ closeButton: true, offset: 40, maxWidth: "280px", className: "athlace-popup" }).setDOMContent(popup)));
    });
  }, [displayedClubs, clusterMode, clubs, searchMode, onClubClick, styleReady]);

  // Clubs fournis par la page : cadrage sur leurs positions à chaque nouvelle liste.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !providedClubs) return;
    moveProgrammatically(() => {
      if (providedClubs.length) fitArea(map, providedClubs.map((c) => [c.coordinates.lat, c.coordinates.lng] as [number, number]), 40, INDIVIDUAL_ZOOM, false);
      else map.jumpTo({ center: [FRANCE_CENTER[1], FRANCE_CENTER[0]], zoom: mapZoom(FRANCE_ZOOM) });
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clubs]);

  useEffect(() => {
    const clear = () => containerRef.current?.querySelectorAll('.athlace-result-highlight').forEach((node) => node.classList.remove('athlace-result-highlight'));
    clear();
    const el = highlightedClubId ? resultMarkersRef.current.get(highlightedClubId) : undefined;
    el?.classList.add('athlace-result-highlight');
    return clear;
  }, [highlightedClubId, clubs, displayedClubs, visibleClusters, clusterMode]);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border border-border shadow-lg ${className}`}
      style={{ height }}
    >
      <div ref={containerRef} className="athlace-map h-full w-full" />

      <div ref={veilRef} aria-hidden="true" className="athlace-map-veil" />

      {/* Contrôles de la carte (repris de la carte de Malo) : zoom, type de carte, vue 3D, boussole. */}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-2.5" data-map-modes>
        <div className="athlace-map-ctrl flex flex-col overflow-hidden rounded-xl">
          <button type="button" aria-label="Zoomer" onClick={() => mapRef.current?.zoomIn()}><Plus className="h-5 w-5" /></button>
          <button type="button" aria-label="Dézoomer" onClick={() => mapRef.current?.zoomOut()}><Minus className="h-5 w-5" /></button>
        </div>
        <div className="athlace-map-ctrl flex flex-col overflow-hidden rounded-xl">
          <button type="button" aria-label="Type de carte" aria-expanded={modesOpen} className={mode !== "plan" ? "is-on" : ""}
            onClick={() => setModesOpen((o) => !o)}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3 3 8l9 5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" transform="translate(0 -1.5) scale(1 .95)" />
            </svg>
          </button>
          <button type="button" aria-label="Vue 3D" aria-pressed={t3d} className={t3d || pitched ? "is-on" : ""} onClick={toggle3d}>3D</button>
        </div>
        {modesOpen && (
          <div role="menu" aria-label="Type de carte" className="athlace-map-ctrl athlace-map-modes absolute right-[56px] top-[64px] flex gap-2.5 rounded-2xl p-2.5">
            {([["plan", "Plan", "sw-plan"], ["sat", "Satellite", "sw-sat"]] as const).map(([value, label, swatch]) => (
              <button key={value} type="button" role="menuitemradio" aria-checked={mode === value} onClick={() => chooseMode(value)}>
                <span className={swatch} />{label}
              </button>
            ))}
          </div>
        )}
        {(Math.abs(bearing) >= 0.5 || pitched || t3d) && (
          <button type="button" aria-label="Revenir au nord" className="athlace-map-ctrl h-11 w-11 rounded-full"
            onClick={() => { if (t3d) toggle3d(); else mapRef.current?.easeTo({ bearing: 0, pitch: 0, duration: 600 }); }}>
            <Navigation2 className="mx-auto h-5 w-5 fill-destructive text-destructive" style={{ transform: `rotate(${-bearing}deg)` }} />
          </button>
        )}
      </div>

      {isFetching && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-card rounded-pill px-3 py-2 shadow-lg border border-border z-[1000] flex items-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          Chargement…
        </div>
      )}

      {/* Overlay info */}
      <div className={`absolute left-4 bg-card rounded-xl p-3 shadow-lg border border-border z-[1000] ${clubs === undefined && !searchMode ? 'bottom-4' : 'bottom-24 lg:bottom-4'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-pill bg-creme flex items-center justify-center">
            <MapPin className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-bold text-foreground">
              {totalInView.toLocaleString("fr-FR")} clubs
            </p>
            <p className="text-sm text-muted-foreground">{clubs === undefined ? 'dans cette zone' : 'sur cette page'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
