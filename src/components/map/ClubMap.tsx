// Carte des lieux d'un club ou d'un événement : même carte que la recherche (fond, vues Plan / Satellite / 3D, pins Athlace).
import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Hand } from 'lucide-react';
import { cn } from '@/lib/utils';
import { athlaceMapStyle, MAP_ATTRIBUTION, registerMapProtocols, savedMapMode } from './athlace-map-style';
import { MapControls, useMapView } from './MapControls';
import { athlacePinElement, fitArea, hoverLabel, mapZoom, wrap } from './map-helpers';

export interface MapPlace {
  id: string;
  lat: number;
  lng: number;
  label: string;
}

/** Lien vers la carte de recherche, centrée sur un point, avec le club mis en avant. */
export function searchMapUrl({ lat, lng, clubId, discipline }: { lat: number; lng: number; clubId?: string; discipline?: string }) {
  const params = new URLSearchParams({ carte: `${lat.toFixed(5)},${lng.toFixed(5)}` });
  if (discipline) params.set('discipline', discipline);
  if (clubId) params.set('club', clubId);
  return `/clubs/?${params}`;
}

interface ClubMapProps {
  places: MapPlace[];
  /** Lieu mis en avant (survolé ou choisi dans la liste). */
  activeId?: string | null;
  /** Lieu vers lequel la carte se déplace (choisi dans la liste). */
  selectedId?: string | null;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
  className?: string;
  label?: string;
}

export function ClubMap({ places, activeId, selectedId, onHover, onSelect, className, label = 'Carte des lieux de pratique' }: ClubMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const pinsRef = useRef(new Map<string, HTMLElement>());
  const callbacks = useRef({ onHover, onSelect });
  callbacks.current = { onHover, onSelect };
  const view = useMapView(mapRef);
  const trackRotation = useRef(view.trackRotation);
  const [failed, setFailed] = useState(false);
  const key = places.map((p) => `${p.id}:${p.lat},${p.lng}`).join('|');

  useEffect(() => {
    if (!containerRef.current || places.length === 0) return;
    const pins = pinsRef.current;
    let map: maplibregl.Map;
    try {
      registerMapProtocols();
      map = new maplibregl.Map({
        container: containerRef.current,
        style: athlaceMapStyle(false, savedMapMode(), false),
        center: [places[0].lng, places[0].lat],
        zoom: mapZoom(15),
        maxPitch: 76,
        attributionControl: false,
        // La page reste facile à faire défiler : Ctrl + molette ou deux doigts pour bouger la carte.
        cooperativeGestures: true,
        locale: {
          'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + molette pour zoomer sur la carte',
          'CooperativeGesturesHandler.MacHelpText': '⌘ + molette pour zoomer sur la carte',
          'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
        },
      });
    } catch {
      setFailed(true); // appareil sans WebGL : l'adresse et l'itinéraire restent affichés à côté
      return;
    }
    mapRef.current = map;
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: MAP_ATTRIBUTION }), 'bottom-right');
    const onRotate = () => trackRotation.current(map);
    map.on('rotate', onRotate);
    map.on('pitch', onRotate);
    const markers = places.map((p) => {
      const el = athlacePinElement(p.label);
      const tip = hoverLabel(map, el, [p.lng, p.lat]);
      el.addEventListener('mouseenter', () => { tip.show(p.label); callbacks.current.onHover?.(p.id); });
      el.addEventListener('mouseleave', () => { tip.hide(); callbacks.current.onHover?.(null); });
      el.addEventListener('click', () => callbacks.current.onSelect?.(p.id));
      pins.set(p.id, el);
      return new maplibregl.Marker({ element: wrap(el), anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(map);
    });
    const frame = () => {
      if (places.length > 1) fitArea(map, places.map((p) => [p.lat, p.lng] as [number, number]), 72, 16, false);
      else map.jumpTo({ center: [places[0].lng, places[0].lat] });
    };
    frame();
    // Tant que le visiteur n'a pas touché la carte, elle se recadre si son cadre change de taille.
    let touched = false;
    const box = containerRef.current.parentElement;
    const onTouch = () => { touched = true; };
    box?.addEventListener('pointerdown', onTouch);
    box?.addEventListener('wheel', onTouch, { passive: true });
    const resizeObserver = new ResizeObserver(() => { map.resize(); if (!touched) frame(); });
    resizeObserver.observe(containerRef.current);
    return () => {
      resizeObserver.disconnect();
      box?.removeEventListener('pointerdown', onTouch);
      box?.removeEventListener('wheel', onTouch);
      markers.forEach((m) => m.remove());
      pins.clear();
      map.remove();
      mapRef.current = null;
    };
  // La carte n'est recréée que si les lieux changent vraiment.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    pinsRef.current.forEach((el, id) => el.classList.toggle('athlace-result-highlight', id === activeId || id === selectedId));
  }, [activeId, selectedId, key]);

  useEffect(() => {
    const place = places.find((p) => p.id === selectedId);
    const map = mapRef.current;
    if (!place || !map) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.easeTo({ center: [place.lng, place.lat], zoom: Math.max(map.getZoom(), mapZoom(16)), duration: reduce ? 0 : 900 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  if (places.length === 0 || failed) return null;
  return (
    <div className={cn('relative overflow-hidden rounded-2xl', className)}>
      <div ref={containerRef} role="region" aria-label={label} className="athlace-map h-full w-full" />
      <MapControls view={view} />
      <p className="pointer-events-none absolute bottom-3 left-3 z-10 hidden items-center gap-1.5 rounded-pill bg-blanc/90 px-3 py-1 text-xs text-nuit [@media(pointer:coarse)]:flex">
        <Hand className="h-3.5 w-3.5" aria-hidden /> Deux doigts pour déplacer
      </p>
    </div>
  );
}
