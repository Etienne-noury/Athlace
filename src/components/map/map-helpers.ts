import maplibregl from 'maplibre-gl';

/**
 * Les seuils de la carte (grille des bulles, zoom « quartier » à 14…) ont été réglés avec Leaflet,
 * dont les tuiles font 256 px. MapLibre travaille en tuiles de 512 px : son zoom vaut celui de Leaflet moins 1.
 */
export const leafletZoom = (mapZoomLevel: number) => Math.round(mapZoomLevel + 1);
export const mapZoom = (leafletZoomLevel: number) => leafletZoomLevel - 1;

export function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const r = Math.PI / 180;
  const h = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}

/** Cadre la carte sur des points [lat, lng] (zoom maximum exprimé en zoom Leaflet). */
export function fitArea(map: maplibregl.Map, points: [number, number][], padding: number, maxLeafletZoom: number, animate: boolean) {
  if (!points.length || !map.getContainer().clientWidth) return;
  let latMin = 90, latMax = -90, lngMin = 180, lngMax = -180;
  for (const [lat, lng] of points) {
    latMin = Math.min(latMin, lat); latMax = Math.max(latMax, lat);
    lngMin = Math.min(lngMin, lng); lngMax = Math.max(lngMax, lng);
  }
  map.fitBounds([[lngMin, latMin], [lngMax, latMax]], { padding, maxZoom: mapZoom(maxLeafletZoom), animate });
}

/** Le marqueur MapLibre se positionne avec « transform » : on habille un conteneur pour garder nos effets (survol, mise en avant). */
export function wrap(inner: HTMLElement) {
  const el = document.createElement('div');
  el.className = 'athlace-marker';
  el.appendChild(inner);
  return el;
}

/** Pin Athlace : logo Atlas (bleu et lime), version nuit quand le club est mis en avant. */
export function athlacePinElement(label: string) {
  const el = document.createElement('div');
  el.className = 'athlace-pin';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', label);
  for (const [cls, src] of [['pin-default', '/logos/symbole-bleu-lime.png'], ['pin-active', '/logos/symbole-nuit.png']]) {
    const img = document.createElement('img');
    img.className = cls;
    img.src = src;
    img.alt = '';
    img.draggable = false;
    el.appendChild(img);
  }
  return el;
}

/** Étiquette au survol d'un pin (nom du club), en texte simple : jamais interprété comme du HTML. */
export function hoverLabel(map: maplibregl.Map, _el: HTMLElement, lngLat: [number, number]) {
  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: [0, -46], className: 'athlace-tooltip', maxWidth: '260px' });
  return {
    show: (text: string) => { popup.setLngLat(lngLat).setText(text).addTo(map); },
    hide: () => { popup.remove(); },
  };
}
