// Admin > Suivi data : avancement du scraping et contrôle de chaque fédé importée (nombre de clubs comparé à
// l'annuaire officiel, positions GPS, adresses personnelles, codes HTML, doublons…), puis les fédés restant à scraper.
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, CircleDashed } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isFederationRow } from '@/lib/federation-directory';
import { FED_STATUS, frNum, useAdminFederations, type FedRow } from '@/hooks/useAdminFederations';
import { cn } from '@/lib/utils';

interface QualityRow {
  federation_code: string;
  discipline: string;
  clubs: number;
  hidden: number;
  no_gps: number;
  no_city: number;
  no_postal_code: number;
  html_entities: number;
  personal_address: number;
  no_contact: number;
  duplicates: number;
  verified: number;
  no_location?: number;
  bad_contact?: number;
  dept_mismatch?: number;
  gps_territory?: number;
}
type Quality = Omit<QualityRow, 'federation_code' | 'discipline'>;
const EMPTY: Required<Quality> = { clubs: 0, hidden: 0, no_gps: 0, no_city: 0, no_postal_code: 0, html_entities: 0, personal_address: 0, no_contact: 0, duplicates: 0, verified: 0, no_location: 0, bad_contact: 0, dept_mismatch: 0, gps_territory: 0 };

const frDate = (d: string | null) => (d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : null);

/** Cellule d'alerte : vide si 0, orange si quelques cas, rouge au-delà de 5 % des clubs. */
function Alert({ n, total, strict }: { n: number; total: number; strict?: boolean }) {
  if (!n) return <span className="text-nuit/30">0</span>;
  const bad = strict || n / Math.max(total, 1) > 0.05;
  return <span className={cn('font-bold', bad ? 'text-destructive' : 'text-bleu-athlace')}>{frNum.format(n)}</span>;
}

function CheckForm({ row, onSave }: { row: FedRow; onSave: (total: number) => Promise<void> }) {
  const [value, setValue] = useState(row.source_total?.toString() ?? '');
  return (
    <form className="flex items-center gap-1.5" onSubmit={async (e) => { e.preventDefault(); const n = Number(value); if (Number.isFinite(n) && n >= 0) await onSave(n); }}>
      <Input aria-label={`Clubs sur l'annuaire officiel ${row.sigle}`} inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} className="h-8 w-20" />
      <Button type="submit" size="sm" variant="outline" className="h-8">Vérifiée</Button>
    </form>
  );
}

export function DataQualityAdmin() {
  const { rows, isLoading, save, saveError } = useAdminFederations();
  const { data: quality = [], error } = useQuery({
    queryKey: ['admin-federation-quality'],
    queryFn: async () => {
      const { data, error: e } = await (supabase.rpc as unknown as (fn: string) => Promise<{ data: QualityRow[] | null; error: Error | null }>)('admin_federation_quality');
      if (e) throw e;
      return (data ?? []).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v])) as unknown as QualityRow);
    },
  });
  const [onlyIssues, setOnlyIssues] = useState(false);

  const imported = useMemo(() => rows
    .filter((r) => r.clubs > 0)
    .map((r) => {
      const q = quality.filter((x) => isFederationRow(r.sigle, x)).reduce<Required<Quality>>((acc, x) => {
        (Object.keys(EMPTY) as (keyof Quality)[]).forEach((k) => { acc[k] += Number(x[k]) || 0; });
        return acc;
      }, { ...EMPTY });
      const gap = r.source_total != null ? (q.clubs || r.clubs) - r.source_total : null;
      const issues = q.personal_address + q.html_entities + q.bad_contact + q.dept_mismatch + q.gps_territory + q.no_location + (gap && gap < 0 ? -gap : 0);
      return { ...r, q, gap, issues };
    })
    .sort((a, b) => b.clubs - a.clubs), [rows, quality]);

  const remaining = rows.filter((r) => r.clubs === 0 || r.status === 'in_progress').sort((a, b) => a.status.localeCompare(b.status) || a.sigle.localeCompare(b.sigle));
  const checked = imported.filter((r) => r.source_checked_on).length;
  const totals = imported.reduce((a, r) => ({
    clubs: a.clubs + r.q.clubs, noGps: a.noGps + r.q.no_gps, perso: a.perso + r.q.personal_address, html: a.html + r.q.html_entities,
  }), { clubs: 0, noGps: 0, perso: 0, html: 0 });
  const shown = onlyIssues ? imported.filter((r) => r.issues > 0 || !r.source_checked_on) : imported;

  if (isLoading) return <p className="text-small text-nuit/70">Chargement…</p>;
  return (
    <div className="space-y-8">
      {(error || saveError) && (
        <p role="alert" className="rounded-2xl bg-destructive/10 p-3 text-small text-destructive">
          {error ? "Le contrôle qualité n'est pas disponible : lance les migrations 0053 puis 0054 dans l'éditeur SQL." : saveError}
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Fédés importées', value: `${imported.length} / ${rows.length}`, sub: `${frNum.format(totals.clubs)} clubs en base` },
          { label: 'Contrôlées contre la source', value: `${checked} / ${imported.length}`, sub: 'nombre de clubs vérifié sur l\'annuaire officiel', progress: checked / Math.max(imported.length, 1) },
          { label: 'Restent à scraper', value: String(remaining.length), sub: `dont ${remaining.filter((r) => r.status === 'blocked').length} bloquées` },
          { label: 'Alertes données', value: frNum.format(totals.perso + totals.html), sub: `${frNum.format(totals.perso)} adresses perso · ${frNum.format(totals.html)} codes HTML · ${frNum.format(totals.noGps)} sans GPS` },
        ].map((k) => (
          <div key={k.label} className="rounded-3xl bg-blanc p-5 shadow-sm ring-1 ring-black/5">
            <p className="text-small font-bold text-nuit/70">{k.label}</p>
            <p className="mt-1 text-3xl font-black">{k.value}</p>
            {k.progress !== undefined && (
              <div className="mt-2 h-2 overflow-hidden rounded-pill bg-creme"><div className="h-full bg-lime" style={{ width: `${Math.round(k.progress * 100)}%` }} /></div>
            )}
            <p className="mt-1 text-micro text-nuit/70">{k.sub}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-black">Contrôle des fédés importées</h2>
            <p className="text-small text-nuit/70">Écart = clubs en base moins clubs sur l'annuaire officiel. Saisis le total de l'annuaire puis « Vérifiée » pour dater le contrôle.</p>
          </div>
          <label className="flex items-center gap-2 text-small font-bold">
            <input type="checkbox" checked={onlyIssues} onChange={(e) => setOnlyIssues(e.target.checked)} className="h-4 w-4 accent-bleu-athlace" />
            À traiter seulement
          </label>
        </div>
        <div className="overflow-x-auto rounded-3xl bg-blanc shadow-sm ring-1 ring-black/5">
          <table className="w-full min-w-[1300px] text-small">
            <thead className="bg-nuit text-left text-micro uppercase tracking-wide text-creme">
              <tr>
                {['Fédé', 'En base', 'Annuaire', 'Écart', 'Contrôle', 'GPS', 'Sans localisation', 'Dépt / GPS faux', 'Adr. perso', 'Codes HTML', 'Contacts invalides', 'Doublons', 'Sans contact', 'Badge club', 'Note'].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2.5 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {shown.map((r) => {
                const total = r.q.clubs || r.clubs;
                const gpsPct = Math.round(((total - r.q.no_gps) / Math.max(total, 1)) * 100);
                return (
                  <tr key={r.sigle} className="align-top">
                    <th scope="row" className="px-3 py-2.5 text-left">
                      <span className="font-black">{r.sigle}</span>
                      <span className="block max-w-[180px] truncate text-micro font-normal text-nuit/70" title={r.nom}>{r.nom}</span>
                    </th>
                    <td className="px-3 py-2.5 font-bold">{frNum.format(total)}{r.q.hidden > 0 && <span className="block text-micro font-normal text-nuit/60">{r.q.hidden} masqués</span>}</td>
                    <td className="px-3 py-2.5">{r.source_total != null ? frNum.format(r.source_total) : <span className="text-nuit/40">?</span>}</td>
                    <td className="px-3 py-2.5">
                      {r.gap == null ? <span className="text-nuit/40">–</span>
                        : r.gap === 0 ? <span className="font-bold text-nuit">0</span>
                        : <span className={cn('font-bold', r.gap < 0 ? 'text-destructive' : 'text-bleu-athlace')}>{r.gap > 0 ? '+' : ''}{frNum.format(r.gap)}</span>}
                    </td>
                    <td className="px-3 py-2.5">
                      {r.source_checked_on ? (
                        <span className="inline-flex items-center gap-1 font-bold text-nuit"><CheckCircle2 className="h-4 w-4 text-bleu-athlace" aria-hidden="true" />{frDate(r.source_checked_on)}</span>
                      ) : (
                        <CheckForm row={r} onSave={async (n) => { await save(r.sigle, { source_total: n, source_checked_on: new Date().toISOString().slice(0, 10) } as Partial<FedRow>); }} />
                      )}
                    </td>
                    <td className="px-3 py-2.5"><span className={cn('font-bold', gpsPct < 95 ? 'text-destructive' : 'text-nuit')}>{gpsPct} %</span></td>
                    <td className="px-3 py-2.5"><Alert n={r.q.no_location} total={total} strict /></td>
                    <td className="px-3 py-2.5"><Alert n={r.q.dept_mismatch + r.q.gps_territory} total={total} strict /></td>
                    <td className="px-3 py-2.5"><Alert n={r.q.personal_address} total={total} strict /></td>
                    <td className="px-3 py-2.5"><Alert n={r.q.html_entities} total={total} strict /></td>
                    <td className="px-3 py-2.5"><Alert n={r.q.bad_contact} total={total} strict /></td>
                    <td className="px-3 py-2.5"><Alert n={r.q.duplicates} total={total} /></td>
                    <td className="px-3 py-2.5"><Alert n={r.q.no_contact} total={total} /></td>
                    <td className="px-3 py-2.5">{r.q.verified || <span className="text-nuit/30">0</span>}</td>
                    <td className="max-w-[260px] px-3 py-2.5 text-micro text-nuit/70">{r.check_note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-black">Restent à scraper ({remaining.length})</h2>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {remaining.map((r) => (
            <div key={r.sigle} className="flex gap-3 rounded-2xl bg-blanc p-4 shadow-sm ring-1 ring-black/5">
              {r.status === 'blocked' ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                : <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-bleu-athlace" aria-hidden="true" />}
              <div className="min-w-0">
                <p className="font-bold">{r.sigle} <span className="font-normal text-nuit/70">· {r.nom}</span></p>
                <span className={cn('mt-1 inline-block rounded-pill border px-2 text-micro font-bold', FED_STATUS[r.status].badge)}>{FED_STATUS[r.status].label}</span>
                {r.clubs > 0 && <span className="ml-2 text-micro text-nuit/70">{frNum.format(r.clubs)}{r.source_total ? ` / ${frNum.format(r.source_total)}` : ''} clubs en base</span>}
                {(r.block_reason || r.next_step) && <p className="mt-1 text-micro text-nuit/70">{r.block_reason ?? r.next_step}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
