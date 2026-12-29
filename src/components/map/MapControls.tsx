// Vues et boutons communs à toutes les cartes Athlace (recherche, fiche club, événement) : zoom, Plan / Satellite, 3D, boussole.
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import type maplibregl from 'maplibre-gl';
import { Minus, Navigation2, Plus } from 'lucide-react';
import { athlaceMapStyle, savedMapMode, saveMapMode, type MapMode } from './athlace-map-style';

/** État de la vue (type de carte, 3D, orientation). La vue choisie est partagée entre toutes les cartes du site. */
export function useMapView(mapRef: MutableRefObject<maplibregl.Map | null>) {
  const [pitched, setPitched] = useState(false);
  const [bearing, setBearing] = useState(0);
  const [mode, setMode] = useState<MapMode>(savedMapMode);
  const [t3d, setT3d] = useState(false);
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
      if (mapRef.current !== map) return;
      if (url && veil) { veil.style.backgroundImage = `url(${url})`; veil.classList.add('on'); }
      map.setStyle(athlaceMapStyle(false, nextMode, next3d), { diff: false });
      const done = () => {
        if (id !== restyleRef.current || !veil) return;
        veil.classList.remove('on');
        setTimeout(() => { if (id === restyleRef.current) veil.style.backgroundImage = ''; }, 400);
      };
      map.once('idle', done);
      setTimeout(done, 2500);
    };
    let snapped = false;
    map.once('render', () => {
      if (snapped) return;
      snapped = true;
      let url: string | null = null;
      try { url = map.getCanvas().toDataURL('image/jpeg', 0.8); } catch { /* image indisponible */ }
      go(url);
    });
    map.triggerRepaint();
    setTimeout(() => { if (!snapped) { snapped = true; go(null); } }, 250);
  };
  const chooseMode = (next: MapMode) => {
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
    map.easeTo({ pitch: next ? 65 : 0, bearing: next ? map.getBearing() - 20 : 0, zoom: next && mode === 'plan' ? Math.max(map.getZoom(), 15.5) : map.getZoom(), duration: 1200 });
  };
  /** À brancher sur les événements « rotate » et « pitch » de la carte. */
  const trackRotation = (map: maplibregl.Map) => { setBearing(map.getBearing()); setPitched(map.getPitch() >= 10); };
  return { mapRef, veilRef, mode, t3d, pitched, bearing, chooseMode, toggle3d, trackRotation };
}

/** Voile de transition et boutons, à poser dans le conteneur (relatif) de la carte. */
export function MapControls({ view }: { view: ReturnType<typeof useMapView> }) {
  const { mapRef, veilRef, mode, t3d, pitched, bearing, chooseMode, toggle3d } = view;
  const [modesOpen, setModesOpen] = useState(false);
  useEffect(() => {
    if (!modesOpen) return;
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('[data-map-modes]')) setModesOpen(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [modesOpen]);
  return (
    <>
      <div ref={veilRef} aria-hidden="true" className="athlace-map-veil" />

      {/* Contrôles de la carte (repris de la carte de Malo) : zoom, type de carte, vue 3D, boussole. */}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-2.5" data-map-modes>
        <div className="athlace-map-ctrl flex flex-col overflow-hidden rounded-xl">
          <button type="button" aria-label="Zoomer" onClick={() => mapRef.current?.zoomIn()}><Plus className="h-5 w-5" /></button>
          <button type="button" aria-label="Dézoomer" onClick={() => mapRef.current?.zoomOut()}><Minus className="h-5 w-5" /></button>
        </div>
        <div className="athlace-map-ctrl flex flex-col overflow-hidden rounded-xl">
          <button type="button" aria-label="Type de carte" aria-expanded={modesOpen} className={mode !== 'plan' ? 'is-on' : ''}
            onClick={() => setModesOpen((o) => !o)}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3 3 8l9 5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" transform="translate(0 -1.5) scale(1 .95)" />
            </svg>
          </button>
          <button type="button" aria-label="Vue 3D" aria-pressed={t3d} className={t3d || pitched ? 'is-on' : ''} onClick={toggle3d}>3D</button>
        </div>
        {modesOpen && (
          <div role="menu" aria-label="Type de carte" className="athlace-map-ctrl athlace-map-modes absolute right-[56px] top-[64px] flex gap-2.5 rounded-2xl p-2.5">
            {([['plan', 'Plan', 'sw-plan'], ['sat', 'Satellite', 'sw-sat']] as const).map(([value, label, swatch]) => (
              <button key={value} type="button" role="menuitemradio" aria-checked={mode === value} onClick={() => { setModesOpen(false); chooseMode(value); }}>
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
    </>
  );
}
