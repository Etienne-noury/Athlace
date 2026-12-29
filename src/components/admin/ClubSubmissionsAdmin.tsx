import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Loader2, Pencil, Trash2, Undo2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { completionPercent, isFilled, prefillFromClub, splitDocuments, teamSubs, type ClubPayload, type TeamDraft } from '@/lib/club-form';
import { sportExtraLabel } from '@/data/club-form-catalog';

const FIELDS: [keyof ClubPayload, string][] = [
  ['affiliation_number', "N° d'affiliation"], ['logo', 'Logo'], ['color_1', 'Couleur principale'], ['color_2', 'Couleur secondaire'],
  ['photos', 'Photos'], ['video_url', 'Vidéo'], ['description', 'Description'], ['creation_date', 'Date de création'],
  ['sub_disciplines', 'Sous-disciplines'], ['sub_other', 'Autre sous-discipline'], ['audiences', 'Publics'],
  ['age_categories', "Catégories d'âge"], ['practice_level', 'Type de pratique'], ['league', 'Ligue ou division'],
  ['beginners_ok', 'Débutants acceptés'], ['min_age', 'Âge minimum'], ['max_age', 'Âge maximum'],
  ['required_level', 'Niveau requis'], ['health_certificate', 'Certificat / questionnaire santé'],
  ['other_conditions', 'Conditions spécifiques'], ['trial', "Séance d'essai"], ['trial_sessions', 'Séances gratuites'],
  ['registration_start', 'Début inscriptions'], ['registration_end', 'Fin inscriptions'], ['season_start', 'Reprise'],
  ['waitlist', "Liste d'attente"], ['installments', 'Paiement en plusieurs fois'], ['aids', 'Aides acceptées'],
  ['documents', 'Pièces à fournir'], ['registration_url', "Lien d'inscription"], ['coaches_certified', 'Encadrants diplômés'],
  ['labels', 'Labels'], ['ambiance', 'Ambiance (0-100)'], ['amenities', 'Équipements'], ['pmr', 'Accessibilité PMR'],
  ['events', 'Événements annuels'], ['volunteers', 'Cherche des bénévoles'], ['email', 'Email'], ['phone', 'Téléphone'],
  ['website', 'Site web'], ['instagram_url', 'Instagram'], ['facebook_url', 'Facebook'], ['tiktok_url', 'TikTok'],
  ['youtube_url', 'YouTube'], ['linkedin_url', 'LinkedIn'], ['twitter_url', 'X (Twitter)'], ['other_links', 'Autres liens'],
  ['video_urls', 'Vidéos'], ['equipment_provided', 'Matériel fourni (dotation)'], ['equipment_to_buy', 'Matériel à acheter'],
  ['sport_notes', 'Autres précisions'],
];

/** Une ligne lisible par équipe : catégorie, genre, niveau, créneaux, tarifs, encadrants. */
const teamSummary = (t: Partial<TeamDraft>) => [
  t.name?.trim(), t.categories?.[0], t.gender, teamSubs(t).join(', '), t.level, t.division, t.required_level ? `Niveau minimum : ${t.required_level}` : '',
  t.min_age || t.max_age ? `${t.min_age || '?'}-${t.max_age || '?'} ans` : '',
  (t.slots ?? []).filter((x) => x.day).map((x) => `${x.day} ${x.start_time}${x.end_time ? `-${x.end_time}` : ''}${x.venue ? ` (${x.venue})` : ''}`).join(', '),
  (t.prices ?? []).filter((x) => x.amount).map((x) => `${x.amount} €/${x.period}`).join(', '),
  t.coaches_count ? `${t.coaches_count} encadrant(s) ${[...(t.coach_types ?? []), ...(t.coach_titles ?? [])].join(', ')}` : '',
].filter(Boolean).join(' · ');

const fmt = (v: unknown): string => {
  if (!isFilled(v)) return '-';
  if (v === true) return 'Oui';
  if (v === false) return 'Non';
  if (Array.isArray(v)) {
    return v.map((x) => (x && typeof x === 'object' ? Object.values(x).filter((y) => y !== '' && y !== null && y !== undefined).map(fmt).join(' · ') : String(x))).join(' ; ');
  }
  return String(v);
};
const norm = (v: unknown) => (isFilled(v) ? JSON.stringify(Array.isArray(v) ? [...v].map((x) => JSON.stringify(x)).sort() : v) : '');

interface Submission {
  id: string; club_id: string | null; role: string | null; affiliation_match: boolean;
  submitted_at: string | null; payload: ClubPayload;
}

function AffBadge({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="rounded-pill bg-secondary px-2.5 py-0.5 text-micro font-bold text-secondary-foreground">Affiliation vérifiée</span>
  ) : (
    <span className="rounded-pill border border-destructive px-2.5 py-0.5 text-micro font-bold text-destructive">À vérifier</span>
  );
}

/* ---------- Fiches envoyées ---------- */

function SubmissionsList() {
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const [openId, setOpenId] = useState<string | null>(params.get('fiche'));
  const { user } = useAuth();
  const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const remove = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const { error, count } = await supabase.from('club_submissions').delete({ count: 'exact' }).eq('id', toDelete.id);
    setDeleting(false);
    if (error || !count) {
      toast({ title: 'Suppression impossible', description: error?.message ?? 'Droit de suppression manquant côté base (migration 0049).', variant: 'destructive' });
      return;
    }
    toast({ title: 'Brouillon supprimé' });
    setToDelete(null);
    qc.invalidateQueries({ queryKey: ['admin-submissions'] });
    qc.invalidateQueries({ queryKey: ['admin-overview-submissions'] });
  };

  const { data, isLoading } = useQuery({
    queryKey: ['admin-submissions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('club_submissions')
        .select('id, club_id, user_id, role, affiliation_match, submitted_at, payload, status, current_step, updated_at')
        .in('status', ['submitted', 'draft'])
        .order('updated_at', { ascending: false });
      if (error) throw error;
      const subs = (data ?? []) as unknown as (Submission & { status: string; current_step: number | null; updated_at: string; user_id: string })[];
      const ids = [...new Set(subs.map((s) => s.club_id).filter(Boolean))] as string[];
      const names = new Map<string, string>();
      if (ids.length) {
        const { data: cl } = await supabase.from('clubs_public').select('id, name').in('id', ids.slice(0, 200));
        for (const c of cl ?? []) names.set(c.id as string, c.name as string);
      }
      return subs.map((s) => ({
        ...s,
        clubName: (s.club_id && names.get(s.club_id)) || s.payload?.new_club?.name || 'Club pas encore choisi',
        isNew: !s.club_id,
        pct: completionPercent(s.payload ?? {}),
      }));
    },
  });

  if (isLoading) return <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />;
  const pending = (data ?? []).filter((s) => s.status === 'submitted');
  const drafts = (data ?? []).filter((s) => s.status === 'draft');
  const selected = pending.find((s) => s.id === openId) ?? pending[0];
  const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '-');

  return (
    <div className="flex flex-wrap items-start gap-5">
      <aside aria-label="Fiches" className="w-full space-y-3 lg:w-72 lg:shrink-0">
        <p className="px-1 text-micro font-bold uppercase text-nuit/70">À valider · {pending.length}</p>
        {pending.length === 0 && <p className="rounded-2xl bg-blanc p-4 text-small text-nuit/70 ring-1 ring-black/5">Aucune fiche en attente.</p>}
        {pending.map((s) => {
          const on = selected?.id === s.id;
          return (
            <button key={s.id} type="button" onClick={() => setOpenId(s.id)} aria-pressed={on}
              className={cn('flex w-full flex-col items-start gap-1 rounded-2xl p-4 text-left shadow-sm ring-1 ring-black/5',
                on ? 'bg-nuit text-creme' : 'bg-blanc text-nuit hover:ring-bleu-athlace')}>
              <span className="font-bold">{s.clubName}</span>
              <span className={cn('text-micro', on ? 'text-creme/80' : 'text-nuit/70')}>
                <span className="capitalize">{s.role ?? '-'}</span> · envoyée le {fmt(s.submitted_at)}
              </span>
              <span className="mt-1 flex flex-wrap gap-1"><AffBadge ok={s.affiliation_match} />
                {s.isNew && <span className="rounded-pill bg-creme px-2 py-0.5 text-micro font-bold text-bleu-athlace">Nouveau club</span>}</span>
            </button>
          );
        })}
        <p className="px-1 pt-3 text-micro font-bold uppercase text-nuit/70">Brouillons · {drafts.length}</p>
        {drafts.map((s) => (
          <div key={s.id} className="space-y-2 rounded-2xl bg-blanc p-4 shadow-sm ring-1 ring-black/5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-small font-bold text-nuit">{s.clubName}</p>
              <button type="button" onClick={() => setToDelete({ id: s.id, name: s.clubName })} aria-label={`Supprimer le brouillon ${s.clubName}`}
                className="-mr-1 -mt-1 rounded-lg p-1 text-nuit/60 hover:bg-destructive/10 hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {s.user_id === user?.id && <span className="inline-block rounded-pill bg-creme px-2 py-0.5 text-micro font-bold text-bleu-athlace">Créé par toi</span>}
            <div className="h-1.5 rounded-full bg-muted" aria-hidden="true"><div className="h-1.5 rounded-full bg-bleu-athlace" style={{ width: `${s.pct}%` }} /></div>
            <p className="text-micro text-nuit/70">Étape {s.current_step ?? 1} sur 5 · {s.pct} % · modifié le {fmt(s.updated_at)}</p>
          </div>
        ))}
      </aside>
      <div className="min-w-0 flex-[999_1_560px]">
        {selected ? (
          <div className="overflow-hidden rounded-3xl bg-blanc shadow-sm ring-1 ring-black/5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-6 pt-5">
              <h3 className="font-sans text-2xl font-black text-nuit">{selected.clubName}</h3>
              <AffBadge ok={selected.affiliation_match} />
            </div>
            <SubmissionDetail key={`${selected.id}-${(selected.payload as Record<string, unknown>)?.admin_edited_at ?? ''}`} sub={selected} onDone={() => { setOpenId(null); qc.invalidateQueries({ queryKey: ['admin-submissions'] }); qc.invalidateQueries({ queryKey: ['admin-overview-submissions'] }); }} />
          </div>
        ) : (
          <div className="rounded-3xl border-2 border-dashed border-nuit/20 p-10 text-center text-small text-nuit/70">
            Quand un club envoie sa fiche, elle s’affiche ici, comparée aux données de la fédération.
          </div>
        )}
      </div>
      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Supprimer ce brouillon ?</DialogTitle></DialogHeader>
          <p className="text-small text-nuit/70">
            Le brouillon de <b>{toDelete?.name}</b> sera supprimé définitivement, y compris côté club : s'il revient sur son questionnaire, il repartira de zéro.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>Annuler</Button>
            <Button variant="destructive" onClick={remove} disabled={deleting}>{deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Rubriques du questionnaire, pour lire la comparaison dans le même ordre que le club l'a remplie. */
const SECTIONS: { title: string; keys: string[] }[] = [
  { title: 'Votre club et contact', keys: ['affiliation_number', 'email', 'phone', 'website', 'instagram_url', 'facebook_url', 'tiktok_url', 'youtube_url', 'linkedin_url', 'twitter_url', 'other_links'] },
  { title: 'Identité et description', keys: ['logo', 'color_1', 'color_2', 'description', 'creation_date', 'venues', 'health_certificate', 'other_conditions', 'amenities', 'pmr', 'photos', 'video_url', 'video_urls', 'events', 'volunteers', 'ambiance'] },
  { title: 'Équipes et inscriptions', keys: ['teams', 'schedules', 'prices', 'sub_disciplines', 'sub_other', 'audiences', 'age_categories', 'practice_level', 'league', 'beginners_ok', 'min_age', 'max_age', 'coaches_certified', 'registration_start', 'registration_end', 'season_start', 'trial', 'trial_sessions', 'installments', 'aids', 'documents', 'registration_url', 'waitlist'] },
  { title: 'Spécificités du sport', keys: ['labels', 'required_level', 'equipment_provided', 'equipment_to_buy', 'sport_notes'] },
];
/** Champs composés : ils se corrigent dans le questionnaire, pas en ligne. */
const COMPLEX = new Set(['teams', 'venues', 'schedules', 'prices', 'photos', 'other_links', 'logo', 'color_1', 'color_2', 'video_urls']);
/** Champs du questionnaire dont la valeur envoyée à la validation est dérivée : on les garde alignés. */
const MIRRORS: Record<string, (v: unknown) => Record<string, unknown>> = {
  labels: (v) => ({ labels_list: typeof v === 'string' ? v.split(',').map((x) => x.trim()).filter(Boolean) : [] }),
  documents: (v) => { const d = splitDocuments(typeof v === 'string' ? v : ''); return { documents_list: d.signup, trial_documents_list: d.trial }; },
  other_conditions: (v) => ({ specific_conditions: typeof v === 'string' ? v.split(' ; ').map((x) => x.trim()).filter(Boolean) : [], has_specific_conditions: isFilled(v) }),
  video_url: (v) => ({ video_urls: isFilled(v) ? [v] : [] }),
};
const LONG = new Set(['description', 'other_conditions', 'sport_notes', 'documents', 'events']);

function Value({ v, strong }: { v: unknown; strong?: boolean }) {
  if (!isFilled(v)) return <span className="text-nuit/50">vide</span>;
  if (Array.isArray(v)) {
    return (
      <ul className={cn('list-disc space-y-0.5 pl-4', strong ? 'text-nuit' : 'text-nuit/70')}>
        {v.map((x, i) => <li key={i} className="break-words">{x && typeof x === 'object' ? Object.values(x).filter((y) => y !== '' && y !== null && y !== undefined && y !== false).map(fmt).join(' · ') : String(x)}</li>)}
      </ul>
    );
  }
  return <span className={cn('whitespace-pre-line break-words', strong ? 'text-nuit' : 'text-nuit/70')}>{fmt(v)}</span>;
}

function Editor({ value, field, onSave, onCancel }: { value: unknown; field: string; onSave: (v: unknown) => void; onCancel: () => void }) {
  const kind = typeof value === 'boolean' ? 'bool' : typeof value === 'number' ? 'num' : Array.isArray(value) ? 'list' : 'text';
  const [draft, setDraft] = useState<string>(
    kind === 'list' ? (value as unknown[]).map(String).join('\n') : value === null || value === undefined ? '' : String(value),
  );
  const commit = () => {
    if (kind === 'bool') onSave(draft === 'true' ? true : draft === 'false' ? false : null);
    else if (kind === 'num') onSave(draft.trim() === '' ? null : Number(draft));
    else if (kind === 'list') onSave(draft.split('\n').map((x) => x.trim()).filter(Boolean));
    else onSave(draft.trim());
  };
  return (
    <div className="space-y-2">
      {kind === 'bool' ? (
        <select className="w-full rounded-lg border border-input bg-background px-2 py-1.5 text-small" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={`Nouvelle valeur ${field}`}>
          <option value="">Non renseigné</option><option value="true">Oui</option><option value="false">Non</option>
        </select>
      ) : kind === 'list' || LONG.has(field) ? (
        <Textarea rows={kind === 'list' ? Math.min(8, Math.max(3, draft.split('\n').length + 1)) : 5} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={`Nouvelle valeur ${field}`} />
      ) : (
        <input className="w-full rounded-lg border border-input bg-background px-2 py-1.5 text-small" type={kind === 'num' ? 'number' : 'text'} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={`Nouvelle valeur ${field}`} />
      )}
      {kind === 'list' && <p className="text-micro text-nuit/70">Une valeur par ligne.</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={commit}>Enregistrer</Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>Annuler</Button>
      </div>
    </div>
  );
}

function SubmissionDetail({ sub, onDone }: { sub: Submission; onDone: () => void }) {
  const qc = useQueryClient();
  const [showSame, setShowSame] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [note, setNote] = useState('');
  const [p, setP] = useState<ClubPayload>(sub.payload ?? {});
  const [editing, setEditing] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const edited = (p as Record<string, unknown>).admin_edited_at as string | undefined;

  const { data: current = {}, isLoading } = useQuery({
    queryKey: ['admin-submission-current', sub.club_id],
    enabled: !!sub.club_id,
    queryFn: async (): Promise<ClubPayload> => {
      const id = sub.club_id!;
      const [club, contact, venues, schedules, prices] = await Promise.all([
        supabase.from('clubs_public').select('*').eq('id', id).maybeSingle(),
        supabase.rpc('get_club_contact', { p_club_id: id }),
        supabase.from('club_venues').select('*').eq('club_id', id),
        supabase.from('club_schedules').select('*').eq('club_id', id),
        supabase.from('club_prices').select('*').eq('club_id', id),
      ]);
      if (!club.data) return {};
      return prefillFromClub(
        club.data as Record<string, unknown>, Array.isArray(contact.data) ? contact.data[0] ?? null : null,
        (venues.data ?? []) as Record<string, unknown>[], (schedules.data ?? []) as Record<string, unknown>[],
        (prices.data ?? []) as Record<string, unknown>[],
      );
    },
  });

  const { data: answers = { cur: {}, labels: {} } } = useQuery({
    queryKey: ['admin-submission-answers', sub.club_id],
    queryFn: async () => {
      const [{ data: qs }, { data: cur }] = await Promise.all([
        supabase.from('sport_questions').select('key, label'),
        sub.club_id ? supabase.from('club_sport_answers').select('question_key, value').eq('club_id', sub.club_id) : Promise.resolve({ data: [] }),
      ]);
      const labels: Record<string, string> = {};
      for (const q of qs ?? []) labels[q.key] = q.label;
      const c: Record<string, string> = {};
      for (const a of (cur ?? []) as { question_key: string; value: string | null }[]) c[a.question_key] = a.value ?? '';
      return { cur: c, labels };
    },
  });

  type R = { key: string; label: string; cur: unknown; next: unknown; section: string };
  const sectionOf = (k: string) => SECTIONS.find((x) => x.keys.includes(k))?.title ?? 'Spécificités du sport';
  const rows: R[] = [
    ...FIELDS.map(([k, l]) => ({ key: k as string, label: l, cur: (current as ClubPayload)[k], next: p[k] })),
    { key: 'teams', label: 'Équipes et groupes', cur: (current.teams ?? []).map(teamSummary), next: (p.teams ?? []).map(teamSummary) },
    { key: 'venues', label: 'Lieux', cur: current.venues, next: p.venues },
    { key: 'schedules', label: 'Créneaux', cur: current.schedules, next: p.schedules },
    { key: 'prices', label: 'Tarifs', cur: current.prices, next: p.prices },
    ...Object.entries(p.sport_answers ?? {}).map(([k, v]) => ({
      key: `sport:${k}`, label: answers.labels[k] ?? sportExtraLabel(k) ?? k, cur: answers.cur[k], next: v,
    })),
  ].map((r) => ({ ...r, section: r.key.startsWith('sport:') ? 'Spécificités du sport' : sectionOf(r.key) }));
  const isChanged = (r: R) => isFilled(r.next) && norm(r.cur) !== norm(r.next) && !(typeof r.cur === 'string' && fmt(r.cur) === fmt(r.next));
  const changed = rows.filter(isChanged);
  // Champs laissés vides par le club (la valeur actuelle, s'il y en a une, est conservée à la validation).
  const empty = rows.filter((r) => !isFilled(r.next) && !r.key.startsWith('sport:') && !['ambiance', 'events', 'volunteers', 'schedules', 'prices', 'sub_other'].includes(r.key));
  const same = rows.filter((r) => isFilled(r.next) && !isChanged(r));
  const [showEmpty, setShowEmpty] = useState(true);

  /** Enregistre la fiche corrigée par l'admin (la validation reprend ensuite exactement ces valeurs). */
  const persist = async (key: string, next: ClubPayload) => {
    setSavingKey(key);
    const payload = { ...next, admin_edited_at: new Date().toISOString() };
    const { error } = await supabase.from('club_submissions').update({ payload: payload as never }).eq('id', sub.id);
    setSavingKey(null);
    if (error) { toast({ title: 'Correction impossible', description: error.message, variant: 'destructive' }); return; }
    setP(payload);
    setEditing(null);
    qc.invalidateQueries({ queryKey: ['admin-submissions'] });
  };
  const setField = (key: string, value: unknown) => {
    if (key.startsWith('sport:')) {
      const k = key.slice(6);
      const sa = { ...(p.sport_answers ?? {}) } as Record<string, unknown>;
      if (value === undefined) delete sa[k]; else sa[k] = value;
      return persist(key, { ...p, sport_answers: sa as ClubPayload['sport_answers'] });
    }
    const next = { ...p } as Record<string, unknown>;
    if (value === undefined) delete next[key]; else next[key] = value;
    Object.assign(next, MIRRORS[key]?.(value) ?? {});
    return persist(key, next as ClubPayload);
  };
  const keepCurrent = (r: R) => setField(r.key, undefined);

  const approve = async () => {
    setBusy(true);
    // expected_payload : la base refuse la validation si le club a modifié sa fiche depuis cette relecture.
    let { error } = await supabase.rpc('approve_submission', { submission_id: sub.id, expected_payload: p } as never);
    // Tant que la migration 0056 n'est pas appliquée, la fonction n'accepte qu'un paramètre.
    if (error?.code === 'PGRST202') ({ error } = await supabase.rpc('approve_submission', { submission_id: sub.id }));
    setBusy(false);
    if (error) { toast({ title: 'Validation impossible', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Fiche validée', description: 'Les informations du club sont mises à jour.' });
    qc.invalidateQueries({ queryKey: ['available-disciplines'] });
    qc.invalidateQueries({ queryKey: ['site-stats'] });
    onDone();
  };
  const reject = async () => {
    if (!note.trim()) return;
    setBusy(true);
    const { error } = await supabase.rpc('reject_submission', { submission_id: sub.id, note: note.trim() });
    setBusy(false);
    if (error) { toast({ title: 'Refus impossible', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Fiche refusée' });
    setRejectOpen(false);
    onDone();
  };

  const correctLink = `/compte/mon-club/?admin_submission=${sub.id}`;
  const renderRow = (r: R, hl: boolean, isEmpty = false) => (
    <div key={r.key} className={cn('grid gap-3 px-5 py-4 text-small md:grid-cols-[170px_minmax(0,1fr)_minmax(0,1fr)]', hl && 'bg-lime/10')}>
      <p className="font-bold text-nuit">{r.label}</p>
      <div className="space-y-1">
        <p className="text-micro font-bold uppercase text-nuit/60 md:hidden">Actuel</p>
        <Value v={r.cur} />
      </div>
      <div className="space-y-2">
        <p className="text-micro font-bold uppercase text-nuit/60 md:hidden">Proposé par le club</p>
        {editing === r.key ? (
          <Editor value={isFilled(r.next) ? r.next : r.cur ?? ''} field={r.key} onCancel={() => setEditing(null)} onSave={(v) => setField(r.key, v)} />
        ) : isEmpty ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="rounded-pill bg-muted px-2 py-0.5 text-micro font-bold text-nuit/70">Non rempli</span>
            {COMPLEX.has(r.key) ? (
              <Link to={correctLink} className="inline-flex items-center gap-1 text-micro font-bold text-bleu-athlace hover:underline"><Pencil className="h-3 w-3" aria-hidden="true" />Compléter dans le questionnaire</Link>
            ) : (
              <button type="button" onClick={() => setEditing(r.key)} className="inline-flex items-center gap-1 text-micro font-bold text-bleu-athlace hover:underline"><Pencil className="h-3 w-3" aria-hidden="true" />Compléter</button>
            )}
          </div>
        ) : (
          <>
            <Value v={r.next} strong={hl} />
            {hl && (
              <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                {COMPLEX.has(r.key) ? (
                  <Link to={correctLink} className="inline-flex items-center gap-1 text-micro font-bold text-bleu-athlace hover:underline"><Pencil className="h-3 w-3" aria-hidden="true" />Corriger dans le questionnaire</Link>
                ) : (
                  <button type="button" onClick={() => setEditing(r.key)} className="inline-flex items-center gap-1 text-micro font-bold text-bleu-athlace hover:underline"><Pencil className="h-3 w-3" aria-hidden="true" />Modifier</button>
                )}
                {isFilled(r.cur) && (
                  <button type="button" disabled={savingKey === r.key} onClick={() => keepCurrent(r)} className="inline-flex items-center gap-1 text-micro font-bold text-nuit/70 hover:text-nuit hover:underline">
                    <Undo2 className="h-3 w-3" aria-hidden="true" />Garder l'actuel
                  </button>
                )}
                {!isFilled(r.cur) && !COMPLEX.has(r.key) && (
                  <button type="button" disabled={savingKey === r.key} onClick={() => keepCurrent(r)} className="inline-flex items-center gap-1 text-micro font-bold text-nuit/70 hover:text-destructive hover:underline">
                    <Trash2 className="h-3 w-3" aria-hidden="true" />Ne pas reprendre
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-creme p-4">
        <div className="space-y-1 text-small text-nuit">
          <p><b>{changed.length}</b> changement{changed.length > 1 ? 's' : ''} proposé{changed.length > 1 ? 's' : ''}. {empty.length > 0 && <> <b>{empty.length}</b> champ{empty.length > 1 ? 's' : ''} non rempli{empty.length > 1 ? 's' : ''}.</>} Corrige ce qui est faux avant de valider : seule la version corrigée sera publiée.</p>
          {edited && <p className="text-micro text-bleu-athlace">Corrigée par un admin le {new Date(edited).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>}
        </div>
        <Button asChild variant="outline" size="sm"><Link to={correctLink}><Pencil className="mr-1.5 h-4 w-4" />Ouvrir dans le questionnaire</Link></Button>
      </div>

      {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : (
        <div className="space-y-5">
          {changed.length === 0 && <p className="text-small text-nuit/70">Aucune modification proposée.</p>}
          {SECTIONS.map((sec) => {
            const list = changed.filter((r) => r.section === sec.title);
            if (!list.length) return null;
            return (
              <section key={sec.title} className="overflow-hidden rounded-2xl ring-1 ring-black/10">
                <div className="flex items-center justify-between bg-nuit px-5 py-2.5 text-creme">
                  <h4 className="text-small font-bold">{sec.title}</h4>
                  <span className="text-micro">{list.length} changement{list.length > 1 ? 's' : ''}</span>
                </div>
                <div className="hidden grid-cols-[170px_minmax(0,1fr)_minmax(0,1fr)] gap-3 border-b px-5 py-2 text-micro font-bold uppercase text-nuit/60 md:grid">
                  <span>Champ</span><span>Actuel (fédération)</span><span>Proposé par le club</span>
                </div>
                <div className="divide-y">{list.map((r) => renderRow(r, true))}</div>
              </section>
            );
          })}
          {empty.length > 0 && (
            <div className="overflow-hidden rounded-2xl ring-1 ring-black/10">
              <button type="button" onClick={() => setShowEmpty(!showEmpty)} aria-expanded={showEmpty}
                className="flex w-full items-center justify-between gap-2 bg-muted px-5 py-3 text-small font-bold text-nuit">
                <span className="flex items-center gap-2"><ChevronDown className={cn('h-4 w-4 transition-transform', showEmpty && 'rotate-180')} />
                  {empty.length} champ{empty.length > 1 ? 's' : ''} non rempli{empty.length > 1 ? 's' : ''} par le club</span>
                <span className="text-micro font-normal text-nuit/70">La valeur actuelle est gardée</span>
              </button>
              {showEmpty && SECTIONS.map((sec) => {
                const list = empty.filter((r) => r.section === sec.title);
                if (!list.length) return null;
                return (
                  <div key={sec.title} className="border-t">
                    <p className="bg-creme px-5 py-2 text-micro font-bold uppercase text-nuit/70">{sec.title} · {list.length}</p>
                    <div className="divide-y">{list.map((r) => renderRow(r, false, true))}</div>
                  </div>
                );
              })}
            </div>
          )}
          {same.length > 0 && (
            <div className="overflow-hidden rounded-2xl ring-1 ring-black/10">
              <button type="button" onClick={() => setShowSame(!showSame)} aria-expanded={showSame}
                className="flex w-full items-center gap-2 px-5 py-3 text-small font-bold text-bleu-athlace">
                <ChevronDown className={cn('h-4 w-4 transition-transform', showSame && 'rotate-180')} />
                {same.length} champ{same.length > 1 ? 's' : ''} sans changement
              </button>
              {showSame && <div className="divide-y border-t">{same.map((r) => renderRow(r, false))}</div>}
            </div>
          )}
        </div>
      )}

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t bg-blanc/95 py-3 backdrop-blur">
        <Button variant="outline" onClick={() => setRejectOpen(true)} disabled={busy}>Refuser</Button>
        <Button onClick={approve} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Valider la version corrigée</Button>
      </div>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Refuser la fiche</DialogTitle></DialogHeader>
          <Textarea rows={4} placeholder="Motif du refus (visible par le club)" value={note} onChange={(e) => setNote(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>Annuler</Button>
            <Button onClick={reject} disabled={!note.trim() || busy}>Refuser</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------- Conflits ---------- */

interface Conflict { id: string; club_id: string; field: string; club_value: string | null; federation_value: string | null }

function ConflictsList() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ['admin-conflicts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('club_field_status')
        .select('id, club_id, field, club_value, federation_value')
        .eq('conflict', true)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      const rows = (data ?? []) as Conflict[];
      const ids = [...new Set(rows.map((r) => r.club_id))];
      const names = new Map<string, string>();
      for (let i = 0; i < ids.length; i += 200) {
        const { data: cl } = await supabase.from('clubs_public').select('id, name').in('id', ids.slice(i, i + 200));
        for (const c of cl ?? []) names.set(c.id as string, c.name as string);
      }
      return rows.map((r) => ({ ...r, clubName: names.get(r.club_id) ?? r.club_id }));
    },
  });

  const keep = async (id: string) => {
    setBusy(id);
    const { error } = await supabase.from('club_field_status').update({ conflict: false }).eq('id', id);
    setBusy(null);
    if (error) toast({ title: 'Action impossible', description: error.message, variant: 'destructive' });
    qc.invalidateQueries({ queryKey: ['admin-conflicts'] });
  };
  const takeFed = async (id: string) => {
    setBusy(id);
    const { error } = await supabase.rpc('accept_federation_value', { status_id: id });
    setBusy(null);
    if (error) toast({ title: 'Action impossible', description: error.message, variant: 'destructive' });
    qc.invalidateQueries({ queryKey: ['admin-conflicts'] });
  };

  if (isLoading) return <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />;
  if (!data?.length) return <p className="text-small text-nuit/70">Aucun conflit.</p>;

  return (
    <div className="divide-y rounded-2xl border bg-blanc">
      {data.map((c) => (
        <div key={c.id} className="space-y-3 p-4">
          <p className="font-bold text-nuit">{c.clubName} <span className="font-light text-nuit/70">· {c.field}</span></p>
          <div className="grid gap-2 text-small sm:grid-cols-2">
            <div className="rounded-xl bg-background p-3">
              <p className="text-micro font-bold uppercase text-nuit/70">Valeur du club</p>
              <p className="break-words text-nuit">{c.club_value ?? '-'}</p>
            </div>
            <div className="rounded-xl bg-creme p-3">
              <p className="text-micro font-bold uppercase text-nuit/70">Nouvelle valeur fédération</p>
              <p className="break-words font-bold text-bleu-athlace">{c.federation_value ?? '-'}</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" disabled={busy === c.id} onClick={() => keep(c.id)}>Garder la valeur du club</Button>
            <Button size="sm" disabled={busy === c.id} onClick={() => takeFed(c.id)}>Prendre la valeur fédération</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ClubSubmissionsAdmin() {
  const [view, setView] = useState<'submissions' | 'conflicts'>('submissions');
  return (
    <section className="space-y-6">
      <div className="flex gap-2" role="tablist">
        {([['submissions', 'Fiches envoyées'], ['conflicts', 'Conflits']] as const).map(([v, l]) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}
            className={cn('rounded-pill px-4 py-1.5 text-small font-bold',
              view === v ? 'bg-primary text-primary-foreground' : 'bg-creme text-bleu-athlace')}>
            {l}
          </button>
        ))}
      </div>
      {view === 'submissions' ? <SubmissionsList /> : <ConflictsList />}
    </section>
  );
}
