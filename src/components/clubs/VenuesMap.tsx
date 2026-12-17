import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { athlaceMapStyle, MAP_ATTRIBUTION, registerMapProtocols } from '@/components/map/athlace-map-style';
import { athlacePinElement, fitArea, mapZoom, wrap } from '@/components/map/map-helpers';

export interface VenuePoint {
  lat: number;
  lng: number;
  label: string;
}

/** Carte (MapLibre, fond Athlace) avec un pin par lieu de pratique. */
export function VenuesMap({ points }: { points: VenuePoint[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || points.length === 0) return;
    registerMapProtocols();
    const map = new maplibregl.Map({
      container: ref.current,
      style: athlaceMapStyle(false),
      center: [points[0].lng, points[0].lat],
      zoom: mapZoom(14),
      scrollZoom: false,
      attributionControl: false,
    });
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: MAP_ATTRIBUTION }), 'bottom-right');
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    const markers = points.map((p) => {
      // setText : le nom du lieu vient de la base, jamais interprété comme du HTML (XSS).
      const popup = new maplibregl.Popup({ offset: [0, -40], className: 'athlace-popup' }).setText(p.label);
      return new maplibregl.Marker({ element: wrap(athlacePinElement(p.label)), anchor: 'bottom' })
        .setLngLat([p.lng, p.lat]).setPopup(popup).addTo(map);
    });
    if (points.length > 1) map.once('load', () => fitArea(map, points.map((p) => [p.lat, p.lng] as [number, number]), 30, 16, false));
    return () => {
      markers.forEach((m) => m.remove());
      map.remove();
    };
  }, [points]);

  if (points.length === 0) return null;
  return (
    <div
      ref={ref}
      role="region"
      aria-label="Carte des lieux de pratique"
      className="athlace-map w-full h-64 rounded-xl border border-border overflow-hidden z-0"
    />
  );
}
