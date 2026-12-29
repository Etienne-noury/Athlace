// Lieux de pratique : la carte Athlace à côté de la liste, reliées dans les deux sens, et un lien vers la carte de recherche.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Map as MapIcon, Navigation } from 'lucide-react';
import { ClubMap, searchMapUrl, type MapPlace } from '@/components/map/ClubMap';
import { cn } from '@/lib/utils';
import { Section, type Venue } from './sections';
import { formatPhone, has, ofSport, telHref } from './format';

interface Contact { phone: string | null; email: string | null }
interface Props {
  clubId: string;
  clubName: string;
  sport: { id?: string; name: string };
  venues: Venue[];
  contacts: Record<string, Contact>;
  /** Adresse du club, affichée quand aucun lieu de pratique n'est connu. */
  address: string;
  position: { lat: number; lng: number } | null;
  fromFederation: boolean;
  selected: string | null;
  onSelect: (id: string | null) => void;
}

export const directionsUrl = (position: { lat: number; lng: number } | null, address: string) =>
  position ? `https://www.google.com/maps/dir/?api=1&destination=${position.lat},${position.lng}`
    : address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : null;

const lines = (v: Venue) => [v.address, v.address_complement, [v.postal_code, v.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');

export function VenuesSection({ clubId, clubName, sport, venues, contacts, address, position, fromFederation, selected, onSelect }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const sorted = useMemo(() => [...venues].sort((a, b) => Number(!!b.is_main) - Number(!!a.is_main)), [venues]);
  const places = useMemo<MapPlace[]>(() => {
    const located = sorted.filter((v) => v.latitude != null && v.longitude != null).map((v) => ({ id: v.id, lat: v.latitude!, lng: v.longitude!, label: v.name || 'Lieu de pratique' }));
    return located.length ? located : position ? [{ id: 'club', ...position, label: clubName }] : [];
  }, [sorted, position, clubName]);

  // Pin cliqué ou lieu choisi dans les horaires : la ligne correspondante se place dans la partie visible de la liste.
  useEffect(() => {
    const list = listRef.current;
    const row = selected ? list?.querySelector<HTMLElement>(`[data-venue="${CSS.escape(selected)}"]`) : null;
    if (list && row && list.scrollHeight > list.clientHeight) list.scrollTo({ top: row.offsetTop - 12, behavior: 'smooth' });
  }, [selected]);

  if (!venues.length && !address && !places.length) return null;
  const center = places.find((p) => p.id === selected) ?? places[0];
  const clubDirections = directionsUrl(position, address);

  return (
    <Section id="lieux" nav={venues.length > 1 ? 'Lieux' : 'Lieu'}
      title={venues.length > 1 ? `Où pratiquer : ${venues.length} lieux` : venues.length === 1 ? 'Où pratiquer' : 'Adresse du club'}>
      <div className={cn('grid gap-5', places.length > 0 && venues.length > 0 && 'xl:grid-cols-[minmax(0,1fr)_18rem]')}>
        {places.length > 0 && (
          <ClubMap places={places} activeId={hovered} selectedId={selected} onHover={setHovered} onSelect={onSelect}
            label={venues.length ? 'Carte des lieux de pratique' : 'Carte de l’adresse du club'} className="h-[340px] lg:h-[440px]" />
        )}
        {venues.length > 0 ? (
          <ul ref={listRef} className={`relative -mt-1 xl:max-h-[440px] xl:overflow-y-auto xl:pr-2 xl:[scrollbar-width:thin] ${sorted.length > 3 ? 'xl:pb-12 xl:[mask-image:linear-gradient(to_bottom,black_86%,transparent)]' : ''}`}>
            {sorted.map((v) => {
              const c = contacts[v.id];
              const located = v.latitude != null && v.longitude != null;
              const go = directionsUrl(located ? { lat: v.latitude!, lng: v.longitude! } : null, lines(v));
              const on = selected === v.id || hovered === v.id;
              const body = (
                <>
                  <span className="block font-bold text-nuit">{v.name || 'Lieu de pratique'}</span>
                  {(v.kind || v.is_main) && <span className="block text-sm text-nuit/70">{[v.is_main && venues.length > 1 && 'Lieu principal', v.kind].filter(Boolean).join(', ')}</span>}
                  {lines(v) && <span className="block text-sm text-nuit/70">{lines(v)}</span>}
                </>
              );
              return (
                <li key={v.id} data-venue={v.id} onMouseEnter={() => setHovered(v.id)} onMouseLeave={() => setHovered(null)}
                  className="border-t border-border py-2 first:border-0">
                  <div className={cn('rounded-xl px-3 py-2 transition-colors', on && 'bg-creme')}>
                    {located ? <button type="button" aria-pressed={selected === v.id} onClick={() => onSelect(v.id)} className="block w-full text-left">{body}</button> : <div>{body}</div>}
                    {(has(v.amenities) || has(v.accessibility)) && <p className="mt-1 text-sm text-nuit/70">{[...(v.amenities ?? []), ...(v.accessibility ?? [])].filter(Boolean).join(', ')}</p>}
                    <p className="mt-1 flex flex-wrap gap-x-4 text-sm font-bold text-primary [&>a]:inline-flex [&>a]:min-h-[32px] [&>a]:items-center [&>a]:gap-1 [&>a]:underline-offset-4 [&>a:hover]:underline">
                      {go && <a href={go} target="_blank" rel="noopener noreferrer"><Navigation className="h-3.5 w-3.5" aria-hidden />Itinéraire</a>}
                      {c?.phone && <a href={telHref(c.phone)}>{formatPhone(c.phone)}</a>}
                      {c?.email && <a href={`mailto:${c.email}`} className="break-all">{c.email}</a>}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div>
            {address && <p className="font-bold text-nuit">{address}</p>}
            {fromFederation && <p className="mt-1 text-sm text-nuit/70">Adresse publiée par la fédération : le lieu d’entraînement peut être différent, vérifie auprès du club.</p>}
          </div>
        )}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm font-bold text-primary">
        {center && (
          <Link to={searchMapUrl({ lat: center.lat, lng: center.lng, clubId, discipline: sport.id })} className="inline-flex min-h-[44px] items-center gap-2 underline-offset-4 hover:underline">
            <MapIcon className="h-4 w-4" aria-hidden />Voir les autres clubs {ofSport(sport.name)} autour
          </Link>
        )}
        {!venues.length && clubDirections && (
          <a href={clubDirections} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 underline-offset-4 hover:underline">
            <Navigation className="h-4 w-4" aria-hidden />Itinéraire
          </a>
        )}
      </div>
    </Section>
  );
}
