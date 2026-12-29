// Horaires d'un club : on choisit un jour (et une activité s'il y en a plusieurs) au lieu de dérouler toute la semaine.
import { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Section, type Schedule, type Venue } from './sections';
import { availability, DAYS, hm, normDay } from './format';

const plain = (s: string | null | undefined) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const PREVIEW = 6;

function Chip({ on, disabled, onClick, children }: { on: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick}
      className={cn('inline-flex h-11 shrink-0 items-center rounded-pill px-4 text-sm font-bold capitalize transition-colors',
        on ? 'bg-nuit text-creme' : disabled ? 'cursor-default bg-transparent text-nuit/60 font-light' : 'bg-creme text-nuit hover:bg-nuit/10')}>
      {children}
    </button>
  );
}

function Slot({ s, venue, onVenue }: { s: Schedule; venue?: Venue; onVenue: (id: string) => void }) {
  const av = availability(s.notes);
  const title = s.title?.replace(/\s+·\s+/g, ', ') || s.category || s.discipline || 'Séance';
  // Les fédérations répètent souvent l'activité ou la catégorie dans le titre : on ne l'affiche qu'une fois.
  const meta = [s.category, s.discipline, s.level].filter((x, i, all) => x && !plain(title).includes(plain(x)) && all.indexOf(x) === i);
  return (
    <li className="grid gap-x-6 gap-y-1 border-t border-border py-3 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:items-baseline">
      <span className="font-bold tabular-nums text-nuit">
        {s.start_time ? <>{hm(s.start_time)}{s.end_time && ` à ${hm(s.end_time)}`}</> : <span className="font-light text-nuit/70">Non précisé</span>}
      </span>
      <div className="min-w-0">
        <p className="text-nuit">{title}{meta.length > 0 && <span className="text-nuit/70">, {meta.join(', ')}</span>}</p>
        {!av && s.notes && <p className="text-sm text-nuit/70">{s.notes}</p>}
        {s.venue_name && (venue
          ? <button type="button" onClick={() => onVenue(venue.id)} className="inline-flex min-h-[28px] items-center gap-1 text-left text-sm text-primary underline-offset-4 hover:underline">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />{s.venue_name}
            </button>
          : <p className="text-sm text-nuit/70">{s.venue_name}</p>)}
      </div>
      {av === 'full' && <span className="w-fit rounded-pill bg-nuit/10 px-3 py-0.5 text-sm font-bold text-nuit">Complet</span>}
      {av === 'open' && <span className="w-fit rounded-pill bg-lime px-3 py-0.5 text-sm font-bold text-nuit">Places disponibles</span>}
    </li>
  );
}

export function ScheduleSection({ schedules, venues, openingHours, onVenue }: { schedules: Schedule[]; venues: Venue[]; openingHours: string | null; onVenue: (id: string) => void }) {
  const [day, setDay] = useState<string | null>(null);
  const [activity, setActivity] = useState<string | null>(null);
  const [all, setAll] = useState(false);

  const activities = useMemo(() => [...new Set(schedules.map((s) => s.category).filter((c): c is string => !!c))], [schedules]);
  const filtered = schedules.filter((s) => (!activity || s.category === activity));
  const days = [...new Set(filtered.map((s) => normDay(s.day)))].sort((a, b) => (DAYS.indexOf(a) + 1 || 99) - (DAYS.indexOf(b) + 1 || 99));
  const shownDays = day && days.includes(day) ? [day] : days;
  const groups = shownDays.map((d) => ({
    key: d,
    label: filtered.find((s) => normDay(s.day) === d)?.day || 'Jour non précisé',
    list: filtered.filter((s) => normDay(s.day) === d).sort((a, b) => hm(a.start_time).localeCompare(hm(b.start_time))),
  }));
  const total = groups.reduce((n, g) => n + g.list.length, 0);
  const cut = !all && total > PREVIEW + 2;
  let left = cut ? PREVIEW : Infinity;

  if (!schedules.length && !openingHours) return null;
  return (
    <Section id="horaires" title="Horaires" aside={schedules.length > 0 && <p className="text-sm text-nuit/70">{schedules.length} créneau{schedules.length > 1 ? 'x' : ''}</p>}>
      {openingHours && <p className={cn('whitespace-pre-line text-nuit', schedules.length > 0 && 'mb-6')}>{openingHours}</p>}
      {schedules.length > 0 && (
        <>
          {schedules.length > 4 && (
            <div role="group" aria-label="Choisir un jour" className="-mx-5 mb-3 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
              <Chip on={shownDays.length !== 1 || !day} onClick={() => setDay(null)}>Semaine</Chip>
              {DAYS.map((d) => <Chip key={d} on={day === d && days.includes(d)} disabled={!days.includes(d)} onClick={() => setDay(d)}>{d}</Chip>)}
            </div>
          )}
          {activities.length > 1 && activities.length <= 8 && schedules.length > 4 && (
            <label className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="text-nuit/70">Activité</span>
              <select value={activity ?? ''} onChange={(e) => setActivity(e.target.value || null)}
                className="h-11 max-w-full rounded-md border border-input bg-blanc px-3 font-bold text-nuit">
                <option value="">Toutes</option>
                {activities.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
          )}
          <div className="space-y-6">
            {groups.map((g) => {
              const list = g.list.slice(0, Math.max(0, left));
              left -= list.length;
              if (!list.length) return null;
              return (
                <div key={g.key}>
                  <h3 className="mb-2 font-sans text-base font-bold capitalize text-nuit">{g.label}</h3>
                  <ul>{list.map((s) => <Slot key={s.id} s={s} onVenue={onVenue} venue={venues.find((v) => v.name && plain(v.name) === plain(s.venue_name))} />)}</ul>
                </div>
              );
            })}
          </div>
          {cut && (
            <button type="button" onClick={() => setAll(true)} className="mt-4 inline-flex h-11 items-center rounded-pill border border-bleu-athlace px-5 text-sm font-bold text-primary transition-colors hover:bg-creme">
              Voir les {total} créneaux
            </button>
          )}
        </>
      )}
    </Section>
  );
}
