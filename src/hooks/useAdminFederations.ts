import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { isFederationRow } from '@/lib/federation-directory';

export type FedStatus = 'done' | 'in_progress' | 'to_import' | 'blocked' | 'todo';

export interface FedRow {
  sigle: string;
  nom: string;
  categorie: string;
  status: FedStatus;
  block_reason: string | null;
  next_step: string | null;
  source_total: number | null;
  /** Date du dernier contrôle du nombre de clubs contre l'annuaire officiel de la fédé. */
  source_checked_on: string | null;
  check_note: string | null;
  last_scraped_on: string | null;
  clubs: number;
  gps: number;
  /** Codes fédération présents dans la base pour cette fédé (codes historiques compris). */
  codes: string[];
  /** Publiée au grand public (accord écrit de la fédération reçu). */
  published: boolean;
  /** Date de l'accord (publication), si publiée. */
  published_at: string | null;
}

export const FED_STATUS: Record<FedStatus, { label: string; bar: string; badge: string }> = {
  done: { label: 'En base', bar: 'bg-lime', badge: 'border-lime bg-lime/20 text-nuit' },
  in_progress: { label: 'En cours', bar: 'bg-bleu-athlace', badge: 'border-bleu-athlace bg-bleu-athlace/10 text-bleu-athlace' },
  to_import: { label: 'À importer', bar: 'bg-bleu-athlace/50', badge: 'border-bleu-athlace/50 text-bleu-athlace' },
  blocked: { label: 'Bloquée', bar: 'bg-destructive', badge: 'border-destructive bg-destructive/10 text-destructive' },
  todo: { label: 'À tenter', bar: 'bg-muted-foreground/30', badge: 'border-border text-muted-foreground' },
};
export const FED_ORDER: FedStatus[] = ['done', 'in_progress', 'to_import', 'blocked', 'todo'];
export const frNum = new Intl.NumberFormat('fr-FR');

/**
 * Suivi des fédérations pour l'admin : statut de scraping (federation_scraping_status), clubs en base
 * (admin_scraping_stats) et publication (federation_publication). Source unique pour la vue d'ensemble,
 * le tableau Kanban et le tableau détaillé.
 */
export function useAdminFederations() {
  const queryClient = useQueryClient();
  const [saveError, setSaveError] = useState<string | null>(null);

  const statusQuery = useQuery({
    queryKey: ['admin-scraping-status'],
    queryFn: async () => {
      const [{ data: feds, error: e1 }, { data: statuses, error: e2 }, { data: publication, error: e3 }] = await Promise.all([
        supabase.from('federations_sportives').select('sigle, nom, categorie'),
        supabase.from('federation_scraping_status').select('*'),
        supabase.from('federation_publication').select('federation_code, authorized, authorized_at'),
      ]);
      if (e1) throw e1;
      if (e2) throw e2;
      if (e3) throw e3;
      return { feds: feds ?? [], statuses: statuses ?? [], publication: publication ?? [] };
    },
  });
  const statsQuery = useQuery({
    queryKey: ['admin-scraping-club-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('admin_scraping_stats');
      if (error) throw error;
      return (data ?? []).map((r) => ({ ...r, clubs: Number(r.clubs), gps: Number(r.gps) }));
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const rows = useMemo<FedRow[]>(() => {
    if (!statusQuery.data || !statsQuery.data) return [];
    const bySigle = new Map(statusQuery.data.statuses.map((s) => [s.sigle, s]));
    const pub = new Map(statusQuery.data.publication.map((p) => [p.federation_code, p]));
    return statusQuery.data.feds.map((f) => {
      const s = bySigle.get(f.sigle);
      const stats = statsQuery.data.filter((r) => isFederationRow(f.sigle, r));
      const clubs = stats.reduce((a, r) => a + r.clubs, 0);
      const lastImport = stats.reduce<string | null>((max, r) => (r.last_import && (!max || r.last_import > max) ? r.last_import : max), null);
      // Statut automatique : des clubs en base font passer une fédé "à tenter", "à importer" ou "bloquée" en "en base".
      const manual = (s?.status ?? 'todo') as FedStatus;
      const status: FedStatus = clubs > 0 && ['todo', 'to_import', 'blocked'].includes(manual) ? 'done' : manual;
      const pubs = stats.map((r) => pub.get(r.federation_code));
      const published = stats.length > 0 && pubs.every((p) => p?.authorized);
      return {
        sigle: f.sigle,
        nom: f.nom,
        categorie: f.categorie,
        status,
        // Une fédé débloquée automatiquement (des clubs sont arrivés) ne garde pas son ancien blocage.
        block_reason: status === manual ? s?.block_reason ?? null : null,
        next_step: s?.next_step ?? null,
        source_total: s?.source_total ?? null,
        source_checked_on: (s as { source_checked_on?: string | null } | undefined)?.source_checked_on ?? null,
        check_note: (s as { check_note?: string | null } | undefined)?.check_note ?? null,
        last_scraped_on: lastImport ?? s?.last_scraped_on ?? null,
        clubs,
        gps: stats.reduce((a, r) => a + r.gps, 0),
        codes: [...new Set(stats.map((r) => r.federation_code))],
        published,
        published_at: published ? pubs.reduce<string | null>((m, p) => (p?.authorized_at && (!m || p.authorized_at > m) ? p.authorized_at : m), null) : null,
      };
    });
  }, [statusQuery.data, statsQuery.data]);

  const save = async (sigle: string, patch: Partial<FedRow>) => {
    const { error } = await supabase
      .from('federation_scraping_status')
      .upsert({ sigle, ...patch, updated_at: new Date().toISOString() } as never, { onConflict: 'sigle' });
    if (error) { setSaveError(error.message); return false; }
    setSaveError(null);
    queryClient.invalidateQueries({ queryKey: ['admin-scraping-status'] });
    return true;
  };

  const setPublished = async (row: FedRow, published: boolean) => {
    if (!row.codes.length) return false;
    if (published && !window.confirm(`Publier les ${frNum.format(row.clubs)} clubs ${row.sigle} pour tous les visiteurs ? À faire uniquement avec l'accord écrit de la fédération.`)) return false;
    if (!published && !window.confirm(`Retirer ${row.sigle} du public ? Ses clubs redeviennent visibles par les admins seulement.`)) return false;
    const now = new Date().toISOString();
    const { error } = await supabase.from('federation_publication').upsert(
      row.codes.map((code) => ({ federation_code: code, authorized: published, authorized_at: published ? now : null, updated_at: now })),
      { onConflict: 'federation_code' },
    );
    if (error) { setSaveError(error.message); return false; }
    setSaveError(null);
    queryClient.invalidateQueries({ queryKey: ['admin-scraping-status'] });
    queryClient.invalidateQueries({ queryKey: ['published-federations'] });
    return true;
  };

  return {
    rows,
    /** Clubs par code fédération et discipline (admin_scraping_stats), pour les graphiques. */
    stats: statsQuery.data ?? [],
    isLoading: statusQuery.isLoading || statsQuery.isLoading,
    error: statusQuery.error || statsQuery.error,
    saveError,
    save,
    setPublished,
  };
}
