import { useMemo, useState, type DragEvent } from 'react';
import { Search } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { frNum, useAdminFederations, type FedRow, type FedStatus } from '@/hooks/useAdminFederations';

type Column = 'todo' | 'ongoing' | 'waiting' | 'published' | 'blocked';

const COLUMNS: { id: Column; label: string; hint: string; tone: string; count: string }[] = [
  { id: 'todo', label: 'À tenter', hint: 'Pas encore scrapées', tone: 'bg-muted', count: 'text-nuit/70' },
  { id: 'ongoing', label: 'En cours', hint: 'Scraping ou import en cours', tone: 'bg-muted', count: 'text-nuit/70' },
  { id: 'waiting', label: 'En base, attente d’accord', hint: 'Visibles par les admins seulement', tone: 'bg-bleu-athlace/10', count: 'text-bleu-athlace' },
  { id: 'published', label: 'Publiées', hint: 'Accord écrit reçu, visibles par tous', tone: 'bg-lime/25', count: 'text-nuit' },
  { id: 'blocked', label: 'Bloquées', hint: 'Pas d’annuaire ou scraping refusé', tone: 'bg-destructive/10', count: 'text-destructive' },
];
const PREVIEW = 8;

const columnOf = (r: FedRow): Column =>
  r.published ? 'published'
    : r.status === 'done' ? 'waiting'
      : r.status === 'blocked' ? 'blocked'
        : r.status === 'todo' ? 'todo' : 'ongoing';

function Card({ r, max, onMove, onPublish }: {
  r: FedRow; max: number; onMove: (r: FedRow, to: Column) => void; onPublish: (r: FedRow, v: boolean) => void;
}) {
  const col = columnOf(r);
  const gpsPct = r.clubs ? Math.round((r.gps / r.clubs) * 100) : 0;
  return (
    <article
      draggable
      onDragStart={(e: DragEvent) => { e.dataTransfer.setData('text/plain', r.sigle); e.dataTransfer.effectAllowed = 'move'; }}
      className="group cursor-grab space-y-2 rounded-2xl bg-blanc p-3 shadow-sm ring-1 ring-black/5 active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-small font-bold text-nuit" title={r.nom}>{r.nom}</p>
          <p className="text-micro text-nuit/70">{r.sigle}{r.clubs > 0 && <> · {frNum.format(r.clubs)} clubs</>}</p>
        </div>
      </div>
      {r.clubs > 0 && (
        <div className="space-y-1">
          <div className="h-1.5 rounded-full bg-muted" aria-hidden="true">
            <div className="h-1.5 rounded-full bg-bleu-athlace" style={{ width: `${Math.max(4, Math.round((r.clubs / max) * 100))}%` }} />
          </div>
          <p className="text-micro text-nuit/70">{gpsPct} % sur la carte</p>
        </div>
      )}
      {col === 'blocked' && r.block_reason && <p className="text-micro text-destructive">{r.block_reason}</p>}
      {col === 'ongoing' && r.next_step && <p className="text-micro text-nuit/70">Prochaine étape : {r.next_step}</p>}
      {col === 'waiting' && (
        <button type="button" onClick={() => onPublish(r, true)}
          className="rounded-pill border border-bleu-athlace px-3 py-1 text-micro font-bold text-bleu-athlace hover:bg-bleu-athlace hover:text-blanc">
          Accord reçu : publier
        </button>
      )}
      {col === 'published' && (
        <button type="button" onClick={() => onPublish(r, false)} className="text-micro font-bold text-nuit/70 underline hover:text-destructive">
          Retirer du public
        </button>
      )}
      <label className="sr-only" htmlFor={`move-${r.sigle}`}>Déplacer {r.nom}</label>
      <select id={`move-${r.sigle}`} value={col} onChange={(e) => onMove(r, e.target.value as Column)}
        className="w-full rounded-lg border border-input bg-background px-2 py-1 text-micro text-nuit/70 opacity-70 group-hover:opacity-100 focus:opacity-100">
        {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
    </article>
  );
}

/** Pipeline Kanban des 93 fédérations : glisser une carte change son statut ou sa publication. */
export function FederationsBoard() {
  const { rows, isLoading, error, saveError, save, setPublished } = useAdminFederations();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<Record<Column, boolean>>({ todo: false, ongoing: true, waiting: false, published: true, blocked: false });
  const [over, setOver] = useState<Column | null>(null);

  const q = search.trim().toLowerCase();
  const byCol = useMemo(() => {
    const m: Record<Column, FedRow[]> = { todo: [], ongoing: [], waiting: [], published: [], blocked: [] };
    for (const r of rows) if (!q || `${r.sigle} ${r.nom} ${r.categorie}`.toLowerCase().includes(q)) m[columnOf(r)].push(r);
    for (const k of Object.keys(m) as Column[]) m[k].sort((a, b) => b.clubs - a.clubs || a.nom.localeCompare(b.nom, 'fr'));
    return m;
  }, [rows, q]);
  const max = Math.max(1, ...rows.map((r) => r.clubs));

  const move = async (r: FedRow, to: Column) => {
    const from = columnOf(r);
    if (from === to) return;
    if (to === 'published') {
      if (!r.clubs) { toast({ title: 'Impossible de publier', description: `${r.sigle} n’a encore aucun club en base.`, variant: 'destructive' }); return; }
      await setPublished(r, true);
      return;
    }
    if (from === 'published' && !(await setPublished(r, false))) return;
    const status: FedStatus = to === 'todo' ? 'todo' : to === 'ongoing' ? 'in_progress' : to === 'blocked' ? 'blocked' : 'done';
    if (status !== 'done' || r.status !== 'done') await save(r.sigle, { status });
    if (r.clubs > 0 && (to === 'todo' || to === 'blocked')) {
      toast({ title: `${r.sigle} reste « en base »`, description: 'Elle a déjà des clubs : son statut se recalcule automatiquement.' });
    }
  };

  if (isLoading) return <p className="text-small text-muted-foreground">Chargement…</p>;
  if (error) return <p className="text-small text-destructive">Impossible de charger les fédérations.</p>;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-small text-nuit/70">Glisse une carte d’une colonne à l’autre, ou change son état dans la liste sous la carte.</p>
        <label className="flex items-center gap-2 rounded-pill bg-blanc px-4 py-2 text-small shadow-sm ring-1 ring-black/5">
          <Search className="h-4 w-4 text-nuit/70" aria-hidden="true" />
          <span className="sr-only">Rechercher une fédération</span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Football, FFR, combat…"
            className="w-44 bg-transparent outline-none" />
        </label>
      </div>
      {saveError && <p className="text-small text-destructive">Enregistrement impossible : {saveError}</p>}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {COLUMNS.map((c) => {
          const list = byCol[c.id];
          const shown = open[c.id] || q ? list : list.slice(0, PREVIEW);
          return (
            <section key={c.id} aria-labelledby={`col-${c.id}`}
              onDragOver={(e) => { e.preventDefault(); setOver(c.id); }}
              onDragLeave={() => setOver((o) => (o === c.id ? null : o))}
              onDrop={(e) => {
                e.preventDefault(); setOver(null);
                const r = rows.find((x) => x.sigle === e.dataTransfer.getData('text/plain'));
                if (r) move(r, c.id);
              }}
              className={cn('flex min-h-40 flex-col gap-2 rounded-3xl p-3 transition-shadow', c.tone, over === c.id && 'ring-2 ring-bleu-athlace')}>
              <div className="px-1 pb-1">
                <h3 id={`col-${c.id}`} className="flex items-baseline justify-between gap-2 text-small font-bold text-nuit">
                  {c.label} <span className={cn('text-subhead-sm font-black tabular-nums', c.count)}>{list.length}</span>
                </h3>
                <p className="text-micro text-nuit/70">{c.hint}</p>
              </div>
              {list.length === 0 && (
                <p className="rounded-2xl border-2 border-dashed border-nuit/20 p-4 text-center text-micro text-nuit/70">
                  {c.id === 'published' ? 'Aucune pour l’instant. Dès l’accord écrit d’une fédé, glisse sa carte ici.' : 'Rien ici.'}
                </p>
              )}
              {shown.map((r) => <Card key={r.sigle} r={r} max={max} onMove={move} onPublish={setPublished} />)}
              {!q && list.length > PREVIEW && (
                <button type="button" onClick={() => setOpen((o) => ({ ...o, [c.id]: !o[c.id] }))}
                  className="rounded-xl px-2 py-1 text-left text-small font-bold text-bleu-athlace hover:underline">
                  {open[c.id] ? 'Réduire' : `+ ${list.length - PREVIEW} autres`}
                </button>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
