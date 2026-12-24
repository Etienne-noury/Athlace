// Admin > Fiches vérifiées : les clubs qui affichent le badge « Fiche vérifiée par le club », avec la possibilité
// de retirer le badge (fiche de test, club qui n'est plus le bon interlocuteur…) ou de le remettre.
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BadgeCheck, ExternalLink, RotateCcw, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

interface VerifiedClub {
  id: string;
  name: string;
  city: string | null;
  discipline: string;
  federation_code: string;
  claimed_by_club: boolean;
  club_verified_at: string | null;
}

const setVerified = (club: string, verified: boolean) =>
  (supabase.rpc as unknown as (fn: string, args: object) => Promise<{ error: { message: string } | null }>)(
    'admin_set_club_verified', { p_club: club, p_verified: verified });

const frDate = (d: string | null) => (d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–');

export function VerifiedClubsAdmin() {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-verified-clubs'],
    queryFn: async () => {
      const cols = 'id, name, city, discipline, federation_code, claimed_by_club, club_verified_at';
      // Badge actif, et fiches validées dont le badge a été retiré (pour pouvoir le remettre).
      const [{ data: verified, error: e1 }, { data: approved, error: e2 }] = await Promise.all([
        supabase.from('clubs_public').select(cols).eq('claimed_by_club', true).order('club_verified_at', { ascending: false }),
        supabase.from('club_submissions').select('club_id, updated_at').eq('status', 'approved').not('club_id', 'is', null),
      ]);
      if (e1) throw e1;
      if (e2) throw e2;
      const verifiedIds = new Set((verified ?? []).map((c) => c.id));
      const removedIds = [...new Set((approved ?? []).map((s) => s.club_id as string))].filter((id) => !verifiedIds.has(id));
      let removed: VerifiedClub[] = [];
      if (removedIds.length) {
        const { data: rows, error: e3 } = await supabase.from('clubs_public').select(cols).in('id', removedIds);
        if (e3) throw e3;
        removed = (rows ?? []) as unknown as VerifiedClub[];
      }
      return { verified: (verified ?? []) as unknown as VerifiedClub[], removed };
    },
  });

  const toggle = async (club: VerifiedClub, verified: boolean) => {
    const question = verified
      ? `Remettre le badge « Fiche vérifiée par le club » sur ${club.name} ?`
      : `Retirer le badge « Fiche vérifiée par le club » de ${club.name} ? Les informations de la fiche restent en place.`;
    if (!window.confirm(question)) return;
    setBusy(club.id);
    const { error: e } = await setVerified(club.id, verified);
    setBusy(null);
    if (e) { setError(e.message); return; }
    setError(null);
    queryClient.invalidateQueries({ queryKey: ['admin-verified-clubs'] });
  };

  const Row = ({ club, verified }: { club: VerifiedClub; verified: boolean }) => (
    <li className="flex flex-wrap items-center gap-3 rounded-2xl bg-blanc p-4 shadow-sm ring-1 ring-black/5">
      <span className={verified ? 'text-bleu-athlace' : 'text-nuit/30'}><BadgeCheck className="h-6 w-6" aria-hidden="true" /></span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">{club.name}</p>
        <p className="text-small text-nuit/70">
          {[club.city, club.discipline, club.federation_code].filter(Boolean).join(' · ')}
          {verified && <> · vérifiée le {frDate(club.club_verified_at)}</>}
        </p>
      </div>
      <Link to={`/club/${club.id}`} target="_blank" className="inline-flex items-center gap-1 text-small font-bold text-bleu-athlace hover:underline">
        Voir la fiche <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
      {verified ? (
        <Button variant="outline" size="sm" disabled={busy === club.id} onClick={() => toggle(club, false)}>
          <ShieldOff className="mr-1.5 h-4 w-4" aria-hidden="true" /> Retirer le badge
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled={busy === club.id} onClick={() => toggle(club, true)}>
          <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" /> Remettre le badge
        </Button>
      )}
    </li>
  );

  if (isLoading) return <p className="text-small text-nuit/70">Chargement…</p>;
  return (
    <div className="space-y-8">
      {error && <p role="alert" className="rounded-2xl bg-destructive/10 p-3 text-small text-destructive">{error}</p>}
      <section className="space-y-3">
        <h2 className="text-lg font-black">Badge actif ({data?.verified.length ?? 0})</h2>
        {data?.verified.length ? (
          <ul className="space-y-2">{data.verified.map((c) => <Row key={c.id} club={c} verified />)}</ul>
        ) : (
          <p className="text-small text-nuit/70">Aucune fiche n'affiche le badge pour l'instant.</p>
        )}
      </section>
      {!!data?.removed.length && (
        <section className="space-y-3">
          <h2 className="text-lg font-black">Fiches validées sans badge ({data.removed.length})</h2>
          <p className="text-small text-nuit/70">Fiches remplies par le club et validées, dont le badge a été retiré.</p>
          <ul className="space-y-2">{data.removed.map((c) => <Row key={c.id} club={c} verified={false} />)}</ul>
        </section>
      )}
    </div>
  );
}
