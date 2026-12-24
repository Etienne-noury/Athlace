import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { FED_ORDER, FED_STATUS, frNum, useAdminFederations } from '@/hooks/useAdminFederations';

export type AdminSection = 'overview' | 'federations' | 'quality' | 'fiches' | 'verified' | 'data' | 'questions' | 'events';

interface SubRow { id: string; status: string; created_at: string; updated_at: string; submitted_at: string | null; club_id: string | null; new_name: string | null }

const ago = (iso: string) => {
  const d = (Date.now() - new Date(iso).getTime()) / 1000;
  if (d < 3600) return `il y a ${Math.max(1, Math.round(d / 60))} min`;
  if (d < 86400) return `il y a ${Math.round(d / 3600)} h`;
  if (d < 86400 * 7) return `il y a ${Math.round(d / 86400)} j`;
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
};

function Panel({ title, children, className, action }: { title: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={cn('space-y-4 rounded-3xl bg-blanc p-6 shadow-sm ring-1 ring-black/5', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-subhead-sm font-bold text-nuit">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Bar({ label, value, max, tone = 'bg-bleu-athlace', suffix }: { label: string; value: number; max: number; tone?: string; suffix?: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-3 text-small text-nuit"><span className="truncate">{label}</span><b className="tabular-nums">{frNum.format(value)}{suffix}</b></div>
      <div className="h-3 rounded-full bg-muted" aria-hidden="true">
        <div className={cn('h-3 rounded-full', tone)} style={{ width: `${max ? Math.max(value ? 2 : 0, Math.round((value / max) * 100)) : 0}%` }} />
      </div>
    </div>
  );
}

/** Vue d'ensemble de l'admin : ce qui est à traiter, l'avancement et les dernières activités, en données réelles. */
export function AdminOverview({ onNavigate }: { onNavigate: (s: AdminSection) => void }) {
  const { rows, stats, isLoading } = useAdminFederations();

  const subs = useQuery({
    queryKey: ['admin-overview-submissions'],
    queryFn: async () => {
      // Sélection construite à part : le chemin JSON alourdit trop l'inférence de types de supabase-js.
      const cols = 'id, status, created_at, updated_at, submitted_at, club_id, new_name:payload->new_club->>name';
      const { data, error } = await supabase
        .from('club_submissions')
        .select(cols as '*')
        .order('updated_at', { ascending: false });
      if (error) throw error;
      const list = (data ?? []) as unknown as SubRow[];
      const ids = [...new Set(list.map((s) => s.club_id).filter(Boolean))] as string[];
      const names = new Map<string, string>();
      if (ids.length) {
        const { data: cl } = await supabase.from('clubs_public').select('id, name').in('id', ids.slice(0, 200));
        for (const c of cl ?? []) names.set(c.id as string, c.name as string);
      }
      return list.map((s) => ({ ...s, name: (s.club_id && names.get(s.club_id)) || s.new_name || 'Un club' }));
    },
  });
  const counts = useQuery({
    queryKey: ['admin-overview-counts'],
    queryFn: async () => {
      const [noGps, waitlist] = await Promise.all([
        supabase.from('clubs_public').select('id', { count: 'exact', head: true }).is('latitude', null),
        supabase.from('club_waitlist').select('id', { count: 'exact', head: true }),
      ]);
      return { noGps: noGps.count ?? 0, waitlist: waitlist.count ?? 0 };
    },
  });

  const d = useMemo(() => {
    const totalFeds = rows.length;
    const clubs = rows.reduce((a, r) => a + r.clubs, 0);
    const gps = rows.reduce((a, r) => a + r.gps, 0);
    const inBase = rows.filter((r) => r.clubs > 0);
    const published = inBase.filter((r) => r.published);
    const count = Object.fromEntries(FED_ORDER.map((s) => [s, rows.filter((r) => r.status === s).length])) as Record<string, number>;
    const bySport = new Map<string, number>();
    for (const s of stats) if (s.discipline) bySport.set(s.discipline, (bySport.get(s.discipline) ?? 0) + s.clubs);
    const sports = [...bySport.entries()].sort((a, b) => b[1] - a[1]);
    return {
      totalFeds, clubs, gps, inBase: inBase.length, published: published.length,
      waiting: inBase.length - published.length, tried: totalFeds - count.todo, count,
      sports, topSports: sports.slice(0, 10),
    };
  }, [rows, stats]);

  const s = useMemo(() => subs.data ?? [], [subs.data]);
  const st = (x: string) => s.filter((r) => r.status === x).length;

  const activity = useMemo(() => {
    const items: { at: string; text: React.ReactNode; tone: string }[] = [];
    for (const r of s) {
      if (r.status === 'submitted' && r.submitted_at) items.push({ at: r.submitted_at, tone: 'bg-lime', text: <><b>{r.name}</b> a envoyé sa fiche</> });
      else if (r.status === 'approved') items.push({ at: r.updated_at, tone: 'bg-bleu-athlace', text: <>Fiche de <b>{r.name}</b> validée</> });
      else if (r.status === 'rejected') items.push({ at: r.updated_at, tone: 'bg-destructive', text: <>Fiche de <b>{r.name}</b> refusée</> });
      else if (r.status === 'draft') items.push({ at: r.created_at, tone: 'bg-muted-foreground/40', text: <><b>{r.name}</b> a commencé sa fiche</> });
    }
    for (const r of rows) {
      if (r.last_scraped_on && r.clubs > 0) items.push({ at: `${r.last_scraped_on}T12:00:00`, tone: 'bg-bleu-athlace/50', text: <><b>{r.nom}</b> importée : {frNum.format(r.clubs)} clubs</> });
      if (r.published_at) items.push({ at: r.published_at, tone: 'bg-lime', text: <><b>{r.nom}</b> publiée au public</> });
    }
    return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  }, [s, rows]);

  if (isLoading) return <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />;

  const todo = [
    { n: st('submitted'), label: st('submitted') > 1 ? 'fiches club à valider' : 'fiche club à valider', hint: 'Envoyées par les clubs', go: 'fiches' as const, hot: st('submitted') > 0 },
    { n: d.count.blocked, label: 'fédérations bloquées', hint: 'Pas d’annuaire ou scraping refusé', go: 'federations' as const, alert: true },
    { n: d.waiting, label: 'fédés en attente d’accord', hint: 'Clubs en base, pas encore publiés', go: 'federations' as const },
    { n: counts.data?.noGps ?? 0, label: 'clubs sans GPS', hint: 'Absents de la carte', go: 'data' as const },
    { n: counts.data?.waitlist ?? 0, label: 'demandes de rendez-vous', hint: 'Clubs intéressés', go: 'data' as const },
  ];
  const gpsPct = d.clubs ? Math.round((d.gps / d.clubs) * 100) : 0;

  return (
    <div className="space-y-6">
      <section aria-labelledby="todo-title" className="space-y-3">
        <h2 id="todo-title" className="text-subhead-sm font-bold text-nuit">À traiter</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {todo.map((t) => (
            <button key={t.label} type="button" onClick={() => onNavigate(t.go)}
              className={cn('group flex flex-col items-start gap-1 rounded-3xl p-5 text-left shadow-sm ring-1 ring-black/5 transition-transform hover:-translate-y-0.5',
                t.hot ? 'bg-lime' : 'bg-blanc')}>
              <span className={cn('font-sans text-4xl font-black tabular-nums', t.alert && t.n > 0 ? 'text-destructive' : t.hot ? 'text-nuit' : 'text-bleu-athlace')}>
                {frNum.format(t.n)}
              </span>
              <span className="text-small font-bold text-nuit">{t.label}</span>
              <span className="flex items-center gap-1 text-micro text-nuit/70">{t.hint} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="De la fédération au public" action={<button type="button" onClick={() => onNavigate('federations')} className="text-small font-bold text-bleu-athlace hover:underline">Voir le pipeline</button>}>
          <div className="space-y-3">
            <Bar label="Fédérations agréées recensées" value={d.totalFeds} max={d.totalFeds} />
            <Bar label="Scraping tenté" value={d.tried} max={d.totalFeds} />
            <Bar label="Clubs en base" value={d.inBase} max={d.totalFeds} />
            <Bar label="Publiées au public (accord écrit)" value={d.published} max={d.totalFeds} tone="bg-lime" />
          </div>
          <div className="flex h-5 gap-0.5 overflow-hidden rounded-full" role="img"
            aria-label={FED_ORDER.map((x) => `${FED_STATUS[x].label} ${d.count[x]}`).join(', ')}>
            {FED_ORDER.map((x) => d.count[x] > 0 && <div key={x} className={FED_STATUS[x].bar} style={{ flex: d.count[x] }} title={`${FED_STATUS[x].label} : ${d.count[x]}`} />)}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-micro text-nuit/70">
            {FED_ORDER.map((x) => (
              <span key={x} className="inline-flex items-center gap-1.5"><i className={cn('inline-block h-2.5 w-2.5 rounded-sm', FED_STATUS[x].bar)} />{FED_STATUS[x].label} {d.count[x]}</span>
            ))}
          </div>
        </Panel>

        <Panel title="Questionnaire club" action={<button type="button" onClick={() => onNavigate('fiches')} className="text-small font-bold text-bleu-athlace hover:underline">Voir les fiches</button>}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { n: st('draft'), l: 'brouillons', c: 'bg-creme text-nuit' },
              { n: st('submitted'), l: 'à valider', c: 'bg-lime text-nuit' },
              { n: st('approved'), l: 'validées', c: 'bg-bleu-athlace text-blanc' },
              { n: st('rejected'), l: 'refusées', c: 'bg-muted text-nuit' },
            ].map((x) => (
              <div key={x.l} className={cn('rounded-2xl p-4', x.c)}>
                <p className="font-sans text-3xl font-black tabular-nums">{x.n}</p>
                <p className="text-small">{x.l}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-small text-nuit"><span>Clubs placés sur la carte</span><b className="tabular-nums">{gpsPct} %</b></div>
            <div className="h-3 rounded-full bg-muted" aria-hidden="true"><div className="h-3 rounded-full bg-bleu-athlace" style={{ width: `${gpsPct}%` }} /></div>
            <p className="text-micro text-nuit/70">{frNum.format(d.gps)} clubs géolocalisés sur {frNum.format(d.clubs)}</p>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title={`${frNum.format(d.clubs)} clubs en base, ${d.sports.length} sports`}>
          <p className="text-small text-nuit/70">Les 10 sports qui comptent le plus de clubs</p>
          <div className="space-y-3">
            {d.topSports.map(([name, n]) => <Bar key={name} label={name} value={n} max={d.topSports[0]?.[1] ?? 1} />)}
          </div>
        </Panel>

        <Panel title="Dernières activités">
          {activity.length === 0 ? <p className="text-small text-nuit/70">Rien pour l’instant.</p> : (
            <ol className="space-y-3">
              {activity.map((a, i) => (
                <li key={i} className="flex gap-3 text-small text-nuit">
                  <span className={cn('mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full', a.tone)} aria-hidden="true" />
                  <span className="min-w-0 flex-1">{a.text} <span className="whitespace-nowrap text-nuit/70">· {ago(a.at)}</span></span>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  );
}
