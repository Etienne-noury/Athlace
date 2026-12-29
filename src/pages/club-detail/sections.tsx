// Fiche club : petits composants d'affichage et sections validées (équipes, horaires, tarifs, photos…), utilisés par src/pages/ClubDetail.tsx.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, UserPlus, Euro, ListChecks, Gauge, Sparkles, Backpack, Shirt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { fetchEnrichedClubById } from '@/lib/api/enriched-clubs';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { safeExternalUrl } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { useClubMediaUrl } from '@/hooks/useClubMediaUrl';
import { splitDocuments, teamSubs, type TeamDraft } from '@/lib/club-form';
import { sportExtraLabel } from '@/data/club-form-catalog';
import { formatDate, has } from './format';

export type Venue = Tables<'club_venues'>;
export type Schedule = Tables<'club_schedules'>;



export function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <section className="bg-card rounded-2xl border border-border p-6">
      <div className="flex items-center gap-3 mb-4">
        <Icon className="w-5 h-5 text-primary" aria-hidden />
        <h2 className="font-sans text-xl font-black text-foreground">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function ComingSoonSection({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="bg-card rounded-2xl border border-border p-6 opacity-60">
      <div className="flex items-center gap-3 mb-3">
        <Icon className="w-5 h-5 text-muted-foreground" aria-hidden />
        <h2 className="font-sans text-lg font-black text-muted-foreground">{title}</h2>
      </div>
      <p className="text-sm text-muted-foreground">Disponible prochainement</p>
    </div>
  );
}

export function Pills({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.filter(Boolean).map((x) => (
        <span key={x} className="text-xs px-3 py-1 rounded-pill bg-creme text-bleu-athlace">{x}</span>
      ))}
    </div>
  );
}

export function InfoTile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-muted/50 p-4">
      <p className="text-sm font-bold text-nuit/70 mb-1">{label}</p>
      <div className="text-sm text-foreground">{children}</div>
    </div>
  );
}

/** Tenue du club : photo fournie par le club, masquée si elle ne se charge pas. */
export function KitImage({ src, clubName }: { src: string; clubName: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return (
    <img
      src={src}
      alt={`Tenue du club ${clubName}`}
      loading="lazy"
      onError={() => setBroken(true)}
      className="max-h-40 w-auto object-contain rounded-xl bg-creme p-3"
    />
  );
}

/** Logo du club ; sans logo, ses initiales (jamais un emoji). */
export function ClubLogo({ value, clubName }: { value: string | null; clubName: string }) {
  const src = useClubMediaUrl(value);
  const initials = clubName
    .split(/[\s-]+/)
    .filter((w) => w.length > 2 || /^[A-Z0-9]+$/.test(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return src ? (
    <img src={src} alt={`Logo de ${clubName}`} className="w-full h-full object-contain" />
  ) : (
    <span className="text-3xl lg:text-4xl font-black text-bleu-athlace" aria-hidden>{initials || clubName[0]}</span>
  );
}


const yn = (b: boolean) => (b ? 'Oui' : 'Non');

const TEAM_LEVEL: Record<string, string> = { loisir: 'Loisir', competition: 'Compétition', les_deux: 'Loisir et compétition' };
const TEAM_REG: Record<string, string> = { ouvertes: 'Inscriptions ouvertes', liste_attente: "Liste d'attente", complet: 'Complet' };

/** Équipes et groupes saisis par le club : public, niveau, créneaux, tarifs et encadrants de chacun. */
export function TeamsSection({ teams }: { teams: Partial<TeamDraft>[] }) {
  const list = teams.filter((t) => t && (t.name || t.categories?.length || t.slots?.length));
  if (!list.length) return null;
  return (
    <Section icon={Users} title="Équipes et groupes">
      <div className="grid grid-cols-1 gap-4">
        {list.map((t, i) => {
          const title = t.name?.trim() || [t.categories?.[0], t.gender].filter(Boolean).join(', ') || `Groupe ${i + 1}`;
          const ages = t.min_age || t.max_age
            ? t.min_age && t.max_age ? `${t.min_age} à ${t.max_age} ans` : t.min_age ? `Dès ${t.min_age} ans` : `Jusqu'à ${t.max_age} ans`
            : '';
          const tags = [
            t.categories?.[0] && t.name?.trim() ? t.categories[0] : '', t.gender && t.name?.trim() ? t.gender : '', ...teamSubs(t), ages,
            t.level ? TEAM_LEVEL[t.level] : '', t.division, t.required_level ? `Niveau minimum : ${t.required_level}` : '', t.beginners_ok === true ? 'Débutants acceptés' : t.beginners_ok === false ? 'Confirmés' : '',
          ].filter(Boolean) as string[];
          const coaches = t.coaches_count && t.coaches_count !== '0'
            ? `${t.coaches_count} encadrant${t.coaches_count === '1' ? '' : 's'}${[...(t.coach_types ?? []), ...(t.coach_titles ?? [])].length ? ` : ${[...(t.coach_types ?? []), ...(t.coach_titles ?? [])].join(', ')}` : ''}`
            : '';
          const slots = (t.slots ?? []).filter((x) => x.day);
          const prices = (t.prices ?? []).filter((x) => x.amount);
          return (
            <article key={t.id ?? i} className="rounded-xl bg-muted/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-sans font-bold text-foreground">{title}</h3>
                {t.registration && TEAM_REG[t.registration] && (
                  <Badge variant={t.registration === 'complet' ? 'destructive' : 'secondary'}>{TEAM_REG[t.registration]}</Badge>
                )}
              </div>
              {tags.length > 0 && <Pills items={tags} />}
              {slots.length > 0 && (
                <ul className="text-sm text-foreground space-y-1">
                  {slots.map((x, j) => (
                    <li key={j} className="flex flex-wrap gap-x-2">
                      <span className="font-bold capitalize">{x.day}</span>
                      <span className="tabular-nums">{x.start_time}{x.end_time && `–${x.end_time}`}</span>
                      {x.venue && <span className="text-muted-foreground">· {x.venue}</span>}
                    </li>
                  ))}
                </ul>
              )}
              {prices.length > 0 && (
                <p className="text-sm text-foreground">
                  {prices.map((x) => `${x.label ? `${x.label} : ` : ''}${Number(String(x.amount).replace(',', '.')).toLocaleString('fr-FR')} € / ${x.period}${x.includes_license ? ' (licence incluse)' : ''}`).join(', ')}
                </p>
              )}
              {coaches && <p className="text-sm text-muted-foreground">{coaches}</p>}
            </article>
          );
        })}
      </div>
    </Section>
  );
}

export function ClubPhoto({ path, alt }: { path: string; alt: string }) {
  const src = useClubMediaUrl(path);
  if (!src) return <div className="aspect-square rounded-xl bg-creme" aria-hidden />;
  return <img src={src} alt={alt} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />;
}
/** Photo du club en fond de bandeau (sous le dégradé). */
export function ClubCoverImage({ path }: { path: string }) {
  const src = useClubMediaUrl(path);
  if (!src) return null;
  return <img src={src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />;
}
export function ClubGalleryTile({ path, alt, className }: { path: string; alt: string; className?: string }) {
  const src = useClubMediaUrl(path);
  return src
    ? <img src={src} alt={alt} loading="lazy" className={cn('h-full w-full object-cover', className)} />
    : <div className={cn('bg-creme', className)} aria-hidden />;
}
/** Infos de pratique issues des annuaires fédéraux : seules les lignes renseignées s'affichent. */
export function PracticeSection({ row: r }: { row: NonNullable<Awaited<ReturnType<typeof fetchEnrichedClubById>>>['row'] & object }) {
  const lists: { label: string; items: string[] | null }[] = [
    { label: `Parcours${r.holes_total ? ` (${r.holes_total} trous au total)` : ''}`, items: r.courses },
    { label: "Conditions d'accès", items: r.access_conditions },
    { label: 'Durée des sorties', items: r.outing_durations },
    { label: 'Lieux des sorties', items: r.outing_places },
    { label: 'Transport', items: r.transports },
    { label: 'Formations et activités', items: r.trainings },
  ];
  const shown = lists.filter((l) => has(l.items));
  const texts = [{ label: 'Flotte', value: r.fleet }, { label: 'Installations', value: r.practice_info }].filter((x) => !!x.value);
  if (!shown.length && !texts.length) return null;
  return (
    <Section icon={ListChecks} title="Infos pratiques">
      <div className="space-y-4">
        {shown.map((l) => (
          <div key={l.label}>
            <p className="text-sm font-bold text-nuit/70 mb-2">{l.label}</p>
            <Pills items={l.items!} />
          </div>
        ))}
        {texts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {texts.map((x) => <InfoTile key={x.label} label={x.label}>{x.value}</InfoTile>)}
          </div>
        )}
      </div>
    </Section>
  );
}

const PRACTICE_MODE: Record<string, string> = { loisir: 'Loisir', competition: 'Compétition', les_deux: 'Loisir et compétition' };

export function ValidatedSections({ row: r, clubId }: { row: NonNullable<Awaited<ReturnType<typeof fetchEnrichedClubById>>>['row'] & object; clubId: string }) {
  const { data: prices = [] } = useQuery({
    queryKey: ['club-prices', clubId],
    queryFn: async () => {
      const { data } = await supabase.from('club_prices').select('*').eq('club_id', clubId).order('amount');
      return data ?? [];
    },
  });
  const { data: answers = [] } = useQuery({
    queryKey: ['club-sport-answers', clubId],
    queryFn: async () => {
      const { data: a } = await supabase.from('club_sport_answers').select('question_key, value').eq('club_id', clubId);
      if (!a?.length) return [];
      const { data: qs } = await supabase.from('sport_questions').select('key, label, type, sort, federation_code')
        .in('key', a.map((x) => x.question_key));
      const pick = (k: string) =>
        (qs ?? []).find((q) => q.key === k && q.federation_code === r.federation_code) ?? (qs ?? []).find((q) => q.key === k);
      return a
        .filter((x) => x.value != null && x.value !== '')
        .map((x) => {
          const q = pick(x.question_key);
          let value = x.value as string;
          const label = q?.label ?? sportExtraLabel(x.question_key) ?? x.question_key;
          if (value === 'true') value = 'Oui';
          else if (value === 'false') value = 'Non';
          else if (value.startsWith('[')) { try { value = (JSON.parse(value) as string[]).join(', '); } catch { /* texte brut */ } }
          return { key: x.question_key, label, value, sort: q?.sort ?? 999 };
        })
        .sort((a, b) => a.sort - b.sort);
    },
  });

  const registerUrl = safeExternalUrl(r.registration_url || r.helloasso_url);
  const regPeriod = r.registration_start || r.registration_end
    ? [r.registration_start && `du ${formatDate(r.registration_start)}`, r.registration_end && `au ${formatDate(r.registration_end)}`].filter(Boolean).join(' ')
    : null;

  const signup: { label: string; value: React.ReactNode }[] = [];
  if (r.trial_sessions != null) signup.push({ label: "Séance d'essai", value: r.trial_sessions > 0 ? `${r.trial_sessions} séance${r.trial_sessions > 1 ? 's' : ''} gratuite${r.trial_sessions > 1 ? 's' : ''}` : 'Non' });
  if (regPeriod) signup.push({ label: "Période d'inscription", value: regPeriod });
  if (r.season_start) signup.push({ label: 'Date de reprise', value: formatDate(r.season_start) });
  if (r.waitlist != null) signup.push({ label: "Liste d'attente", value: yn(r.waitlist) });
  const docs = splitDocuments(r.required_documents ?? '');
  if (docs.trial.length) signup.push({ label: "À prévoir pour la séance d'essai", value: <span className="whitespace-pre-line">{docs.trial.join('\n')}</span> });
  if (docs.signup.length) signup.push({ label: "Pièces à fournir pour l'inscription", value: <span className="whitespace-pre-line">{docs.signup.join('\n')}</span> });

  const prereq: { label: string; value: React.ReactNode }[] = [];
  if (r.beginners_accepted != null) prereq.push({ label: 'Débutants acceptés', value: yn(r.beginners_accepted) });
  if (r.min_age != null || r.max_age != null) {
    prereq.push({
      label: 'Âge',
      value: r.min_age != null && r.max_age != null ? `De ${r.min_age} à ${r.max_age} ans`
        : r.min_age != null ? `À partir de ${r.min_age} ans` : `Jusqu'à ${r.max_age} ans`,
    });
  }
  if (r.required_level) prereq.push({ label: 'Niveau requis', value: r.required_level });
  if (r.medical_required != null) prereq.push({ label: 'Certificat ou questionnaire de santé', value: r.medical_required ? 'Demandé' : 'Non demandé' });
  if (r.other_conditions) prereq.push({ label: 'Conditions spécifiques', value: <span className="whitespace-pre-line">{r.other_conditions.split(' ; ').join('\n')}</span> });

  const level: { label: string; value: React.ReactNode }[] = [];
  if (r.practice_mode) level.push({ label: 'Pratique', value: PRACTICE_MODE[r.practice_mode] ?? r.practice_mode });
  if (r.league) level.push({ label: 'Ligue ou division', value: r.league });
  if (r.qualified_coaches != null) level.push({ label: 'Encadrants diplômés', value: r.qualified_coaches });
  const hasAtmosphere = r.atmosphere != null && r.atmosphere >= 1 && r.atmosphere <= 5;

  const hasPrices = prices.length > 0 || has(r.accepted_aids) || r.installments != null;

  return (
    <>
      {hasPrices && (
        <Section icon={Euro} title="Tarifs">
          <div className="space-y-4">
            {prices.length > 0 && (
              <ul className="divide-y divide-border rounded-xl border border-border">
                {prices.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                    <span className="text-sm text-foreground">
                      {p.label}
                      {p.includes_license && <span className="ml-2 text-xs text-muted-foreground">licence incluse</span>}
                    </span>
                    <span className="font-sans font-bold text-bleu-athlace">
                      {Number(p.amount).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €
                      <span className="ml-1 text-xs font-light text-muted-foreground">/ {p.period}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {has(r.accepted_aids) && (
              <div>
                <p className="text-sm font-bold text-nuit/70 mb-2">Aides acceptées</p>
                <Pills items={r.accepted_aids} />
              </div>
            )}
            {r.installments != null && (
              <p className="text-sm text-foreground">Paiement en plusieurs fois : {yn(r.installments)}</p>
            )}
          </div>
        </Section>
      )}

      {(signup.length > 0 || registerUrl) && (
        <Section icon={UserPlus} title="S'inscrire">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {signup.map((e) => <InfoTile key={e.label} label={e.label}>{e.value}</InfoTile>)}
          </div>
          {registerUrl && (
            <Button asChild className="rounded-pill mt-4">
              <a href={registerUrl} target="_blank" rel="noopener noreferrer"><UserPlus className="w-4 h-4" /> S'inscrire en ligne</a>
            </Button>
          )}
        </Section>
      )}

      {prereq.length > 0 && (
        <Section icon={ListChecks} title="Prérequis">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prereq.map((e) => <InfoTile key={e.label} label={e.label}>{e.value}</InfoTile>)}
          </div>
        </Section>
      )}

      {(level.length > 0 || hasAtmosphere) && (
        <Section icon={Gauge} title="Niveau et ambiance">
          {level.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {level.map((e) => <InfoTile key={e.label} label={e.label}>{e.value}</InfoTile>)}
            </div>
          )}
          {hasAtmosphere && (
            <div className={cn(level.length > 0 && 'mt-4')}>
              <p className="text-sm font-bold text-nuit/70 mb-2">Ambiance</p>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>Convivial</span>
                <div className="flex flex-1 gap-1" role="img" aria-label={`Ambiance ${r.atmosphere} sur 5, de conviviale à compétitive`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className={cn('h-2 flex-1 rounded-pill', i === r.atmosphere ? 'bg-primary' : 'bg-creme')} />
                  ))}
                </div>
                <span>Compétitif</span>
              </div>
            </div>
          )}
        </Section>
      )}

      {(has(r.equipment_provided) || has(r.equipment_to_buy)) && (
        <Section icon={Backpack} title="Matériel">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {has(r.equipment_provided) && (
              <div>
                <p className="text-sm font-bold text-nuit/70 mb-2 flex items-center gap-1"><Shirt className="w-3 h-3" aria-hidden /> Fourni par le club</p>
                <Pills items={r.equipment_provided} />
              </div>
            )}
            {has(r.equipment_to_buy) && (
              <div>
                <p className="text-sm font-bold text-nuit/70 mb-2">À prévoir soi-même</p>
                <Pills items={r.equipment_to_buy} />
              </div>
            )}
          </div>
        </Section>
      )}

      {(answers.length > 0 || r.sport_notes) && (
        <Section icon={Sparkles} title="Infos spécifiques">
          {answers.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {answers.map((a) => <InfoTile key={a.key} label={a.label}>{a.value}</InfoTile>)}
            </div>
          )}
          {r.sport_notes && <p className={cn('text-sm text-foreground whitespace-pre-line', answers.length > 0 && 'mt-4')}>{r.sport_notes}</p>}
        </Section>
      )}
    </>
  );
}
