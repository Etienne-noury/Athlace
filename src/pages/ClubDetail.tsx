import { useMemo, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  MapPin, Phone, Globe, Star, Clock, ChevronLeft, CreditCard, Loader2, Info,
  Trophy, Mail, Users, Award, Accessibility, Dumbbell, ExternalLink,
  Facebook, Instagram, Twitter, Linkedin, Youtube, Music2, UserPlus, Building2, Navigation,
  BadgeCheck, Euro, ListChecks, Gauge, Sparkles, Link2, Backpack, Images, Shirt,
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { FavoriteButton } from '@/components/clubs/FavoriteButton';
import { VenuesMap, type VenuePoint } from '@/components/clubs/VenuesMap';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ClubMiniMap } from '@/components/foot/ClubMiniMap';
import { fetchEnrichedClubById, fetchEnrichedClubs } from '@/lib/api/enriched-clubs';
import { PhotoHero } from '@/components/ui/photo-hero';
import { ClubPhotoCard } from '@/components/clubs/ClubPhotoCard';
import { sportCover } from '@/lib/photos';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { getDisciplineById } from '@/data/disciplines';
import { safeExternalUrl } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { useClubMediaUrl } from '@/hooks/useClubMediaUrl';
import { splitDocuments, teamSubs, type TeamDraft } from '@/lib/club-form';
import { sportExtraLabel } from '@/data/club-form-catalog';

type Venue = Tables<'club_venues'>;
type Schedule = Tables<'club_schedules'>;

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

function normDay(d: string | null): string {
  return (d ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}
function hm(t: string | null): string {
  return t ? t.slice(0, 5) : '';
}
function formatDate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
function has(arr: string[] | null | undefined): arr is string[] {
  return !!arr && arr.filter(Boolean).length > 0;
}

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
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

function ComingSoonSection({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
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

function Pills({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.filter(Boolean).map((x) => (
        <span key={x} className="text-xs px-3 py-1 rounded-pill bg-creme text-bleu-athlace">{x}</span>
      ))}
    </div>
  );
}

function InfoTile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-muted/50 p-4">
      <p className="text-sm font-bold text-nuit/70 mb-1">{label}</p>
      <div className="text-sm text-foreground">{children}</div>
    </div>
  );
}

/** Tenue du club : photo fournie par le club, masquée si elle ne se charge pas. */
function KitImage({ src, clubName }: { src: string; clubName: string }) {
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
function ClubLogo({ value, clubName }: { value: string | null; clubName: string }) {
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

function availability(notes: string | null): 'full' | 'open' | null {
  if (!notes) return null;
  const n = notes.toLowerCase();
  if (/complet/.test(n)) return 'full';
  if (/places?\s+disponibles?/.test(n)) return 'open';
  return null;
}

const yn = (b: boolean) => (b ? 'Oui' : 'Non');

const TEAM_LEVEL: Record<string, string> = { loisir: 'Loisir', competition: 'Compétition', les_deux: 'Loisir et compétition' };
const TEAM_REG: Record<string, string> = { ouvertes: 'Inscriptions ouvertes', liste_attente: "Liste d'attente", complet: 'Complet' };

/** Équipes et groupes saisis par le club : public, niveau, créneaux, tarifs et encadrants de chacun. */
function TeamsSection({ teams }: { teams: Partial<TeamDraft>[] }) {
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

function ClubPhoto({ path, alt }: { path: string; alt: string }) {
  const src = useClubMediaUrl(path);
  if (!src) return <div className="aspect-square rounded-xl bg-creme" aria-hidden />;
  return <img src={src} alt={alt} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />;
}
/** Photo du club en fond de bandeau (sous le dégradé). */
function ClubCoverImage({ path }: { path: string }) {
  const src = useClubMediaUrl(path);
  if (!src) return null;
  return <img src={src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />;
}
function ClubGalleryTile({ path, alt, className }: { path: string; alt: string; className?: string }) {
  const src = useClubMediaUrl(path);
  return src
    ? <img src={src} alt={alt} loading="lazy" className={cn('h-full w-full object-cover', className)} />
    : <div className={cn('bg-creme', className)} aria-hidden />;
}
const PRACTICE_MODE: Record<string, string> = { loisir: 'Loisir', competition: 'Compétition', les_deux: 'Loisir et compétition' };

function ValidatedSections({ row: r, clubId }: { row: NonNullable<Awaited<ReturnType<typeof fetchEnrichedClubById>>>['row'] & object; clubId: string }) {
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

export default function ClubDetail() {
  const { id } = useParams();
  const location = useLocation();
  const cleanId = id?.startsWith('fed:') ? id.slice(4) : id;

  const { data: club, isLoading } = useQuery({
    queryKey: ['club', id],
    queryFn: () => fetchEnrichedClubById(id || ''),
    enabled: !!id,
  });
  const { data: contact } = useQuery({
    queryKey: ['club-contact', cleanId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_club_contact', { p_club_id: cleanId! });
      if (error || !data?.length) return null;
      return data[0] as { email: string | null; phone: string | null };
    },
    enabled: !!cleanId,
  });
  const { data: venues = [] } = useQuery({
    queryKey: ['club-venues', cleanId],
    queryFn: async () => {
      const { data } = await supabase.from('club_venues').select('*').eq('club_id', cleanId!);
      return (data ?? []) as Venue[];
    },
    enabled: !!cleanId,
  });
  const { data: schedules = [] } = useQuery({
    queryKey: ['club-schedules', cleanId],
    queryFn: async () => {
      const { data } = await supabase.from('club_schedules').select('*').eq('club_id', cleanId!);
      return (data ?? []) as Schedule[];
    },
    enabled: !!cleanId,
  });

  const { data: similarResult } = useQuery({
    queryKey: ['club-similar', club?.id],
    queryFn: () => fetchEnrichedClubs({ discipline: club!.row?.discipline ?? undefined, department: club!.departmentCode ?? undefined, limit: 5 }),
    enabled: !!club?.row?.discipline && !!club?.departmentCode,
    staleTime: 5 * 60 * 1000,
  });
  const similar = (similarResult?.clubs ?? []).filter((c) => c.id !== club?.id).slice(0, 4);

  const scheduleByDay = useMemo(() => {
    const groups = new Map<string, Schedule[]>();
    for (const s of schedules) {
      const key = normDay(s.day);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(s);
    }
    const order = (k: string) => { const i = DAYS.indexOf(k); return i === -1 ? 99 : i; };
    return [...groups.entries()]
      .sort((a, b) => order(a[0]) - order(b[0]))
      .map(([key, list]) => ({
        day: list[0].day ?? key,
        list: [...list].sort((a, b) => hm(a.start_time).localeCompare(hm(b.start_time))),
      }));
  }, [schedules]);

  const venuePoints = useMemo<VenuePoint[]>(
    () => venues
      .filter((v) => v.latitude != null && v.longitude != null)
      .map((v) => ({ lat: v.latitude!, lng: v.longitude!, label: v.name ?? 'Lieu de pratique' })),
    [venues],
  );

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
        </div>
      </Layout>
    );
  }

  if (!club) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-sans text-2xl font-black mb-4">Club non trouvé</h1>
          <Button asChild><Link to="/clubs/">Retour à la recherche</Link></Button>
        </div>
      </Layout>
    );
  }

  const r = club.row;
  const discipline = getDisciplineById(club.discipline);
  const registerUrl = safeExternalUrl(r?.registration_url || r?.helloasso_url);
  const websiteUrl = safeExternalUrl(club.website);
  const sourceUrl = safeExternalUrl(r?.source_url);
  const fullAddress = [club.address, r?.address_complement, `${club.postalCode} ${club.city}`.trim()].filter(Boolean).join(', ');
  const directionsUrl = club.coordinates?.lat && club.coordinates?.lng
    ? `https://www.google.com/maps/dir/?api=1&destination=${club.coordinates.lat},${club.coordinates.lng}`
    : fullAddress
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`
      : null;
  const socials = [
    { url: r?.facebook_url, icon: Facebook, label: 'Facebook' },
    { url: r?.instagram_url, icon: Instagram, label: 'Instagram' },
    { url: r?.twitter_url, icon: Twitter, label: 'X / Twitter' },
    { url: r?.linkedin_url, icon: Linkedin, label: 'LinkedIn' },
    { url: r?.youtube_url, icon: Youtube, label: 'YouTube' },
    { url: r?.tiktok_url, icon: Music2, label: 'TikTok' },
    ...(Array.isArray(r?.other_links) ? (r!.other_links as { network?: string; url?: string }[]) : [])
      .map((l) => ({ url: l.url, icon: Link2, label: l.network || 'Lien' })),
  ].map((s) => ({ ...s, url: safeExternalUrl(s.url) })).filter((s) => !!s.url);
  // Contacts réservés aux comptes inscrits (anti-spam) : sans compte, get_club_contact renvoie
  // une ligne vide quand le club a un contact, et on invite à s'inscrire pour le voir.
  const contactLocked = !!contact && !contact.email && !contact.phone;
  const hasActions = registerUrl || websiteUrl || contact?.email || contact?.phone || contactLocked || socials.length > 0 || !!directionsUrl;

  const total = r?.licensees_total ?? null;
  const pct = (n: number | null | undefined) => (total && n != null ? Math.round((n / total) * 100) : null);
  const femalePct = pct(r?.licensees_female);
  const youthPct = pct(r?.licensees_youth);

  const essentials: { label: string; value: React.ReactNode }[] = [];
  if (has(r?.age_categories)) essentials.push({ label: "Catégories d'âge", value: r!.age_categories!.join(', ') });
  if (r?.min_age != null) essentials.push({ label: 'Âge minimum', value: `${r.min_age} ans` });
  if (has(r?.audiences)) essentials.push({ label: 'Publics', value: r!.audiences!.join(', ') });
  if (has(r?.practice_types)) essentials.push({ label: 'Types de pratique', value: r!.practice_types!.join(', ') });
  if (total != null) {
    const extra = [femalePct != null && `${femalePct} % de femmes`, youthPct != null && `${youthPct} % de jeunes`].filter(Boolean);
    essentials.push({
      label: 'Licenciés',
      value: <>{total.toLocaleString('fr-FR')}{extra.length > 0 && <span className="block text-muted-foreground">{extra.join(', ')}</span>}</>,
    });
  }
  if (r?.creation_date) essentials.push({ label: 'Création', value: formatDate(r.creation_date) });
  if (r?.committee) essentials.push({ label: 'Comité', value: r.committee });
  if (r?.structure_type) essentials.push({ label: 'Type de structure', value: r.structure_type });

  const cityLine = [club.city, r?.league].filter(Boolean).join(', ');
  const trial = r?.trial_sessions ?? 0;
  const fee = r?.membership_fee ?? null;
  const clubCover = has(r?.photo_urls) ? r!.photo_urls![0] : null;
  const heroIllustration = clubCover ? undefined : sportCover(club.discipline);
  const highlights: { icon: React.ElementType; label: string }[] = [];
  if (trial > 0) highlights.push({ icon: Sparkles, label: `${trial} séance${trial > 1 ? 's' : ''} d’essai gratuite${trial > 1 ? 's' : ''}` });
  if (r?.beginners_accepted) highlights.push({ icon: Users, label: 'Débutants bienvenus' });
  if (r?.min_age != null) highlights.push({ icon: BadgeCheck, label: `Dès ${r.min_age} ans` });
  const updatedAt = formatDate(r?.scraped_at);

  return (
    <Layout>
      {/* 1. En-tête : photo du club (ou illustration du sport) + dégradé bleu */}
      <PhotoHero
        photo={heroIllustration}
        contentClassName="pt-6 pb-32 lg:pb-44"
        caption={heroIllustration && !clubCover ? 'Photo d’illustration' : undefined}
        background={clubCover ? <ClubCoverImage path={clubCover} /> : undefined}
      >
        <nav aria-label="Fil d’Ariane" className="relative flex flex-wrap items-center gap-2 text-sm text-creme/90 mb-8">
          <Link to="/clubs/" className="inline-flex items-center gap-1 hover:text-creme"><ChevronLeft className="w-4 h-4" /> Clubs</Link>
          {discipline && <><span aria-hidden>/</span><Link to={`/sports/${discipline.parentId ?? discipline.id}/`} className="hover:text-creme">{club.disciplineName}</Link></>}
          {club.city && <><span aria-hidden>/</span><span>{club.city}</span></>}
        </nav>
      </PhotoHero>

      <div className="container mx-auto px-4 -mt-20 lg:-mt-24 relative">
        <div className="bg-card rounded-3xl shadow-xl p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-24 h-24 lg:w-28 lg:h-28 rounded-2xl bg-creme flex items-center justify-center flex-shrink-0 overflow-hidden">
              <ClubLogo value={r?.logo_url ?? null} clubName={club.name} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start gap-2 mb-3">
                {club.levelLabel && <Badge>{club.levelLabel}</Badge>}
                <Badge variant="secondary">{club.disciplineName}</Badge>
                {r?.claimed_by_club && (
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                    <BadgeCheck className="w-4 h-4" aria-hidden /> Fiche vérifiée par le club
                  </span>
                )}
              </div>

              <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:justify-between sm:gap-4 mb-1">
                <h1 className="font-sans text-3xl lg:text-4xl font-black text-foreground break-words min-w-0">{club.name}</h1>
                <FavoriteButton clubId={club.id} withLabel className="flex-shrink-0" />
              </div>
              {r?.acronym && <p className="text-sm text-muted-foreground mb-2">{r.acronym}</p>}
              {r?.claimed_by_club && r.club_verified_at && (
                <p className="text-xs text-nuit/70 mb-2">
                  Mis à jour le {new Date(r.club_verified_at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </p>
              )}
              {cityLine && (
                <div className="flex items-center gap-1 text-muted-foreground mb-3">
                  <MapPin className="w-4 h-4" aria-hidden /> <span>{cityLine}</span>
                </div>
              )}
              {has(club.subDisciplines) && <Pills items={club.subDisciplines} />}
            </div>
          </div>

          {/* Points forts : uniquement des champs renseignés */}
          {highlights.length > 0 && (
            <ul className="mt-6 pt-6 border-t border-border grid gap-3 sm:grid-cols-3">
              {highlights.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-creme text-primary"><Icon className="h-5 w-5" /></span>
                  <span className="font-bold text-sm">{label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Galerie : vraies photos du club seulement */}
        {has(r?.photo_urls) && r!.photo_urls!.length >= 2 && (
          <div className="mt-6 grid grid-cols-4 grid-rows-2 gap-2 h-56 sm:h-72 lg:h-96 overflow-hidden rounded-3xl">
            {r!.photo_urls!.slice(0, 5).map((ph, i, arr) => (
              <ClubGalleryTile
                key={ph}
                path={ph}
                alt={`Photo ${i + 1} de ${club.name}`}
                className={cn(
                  i === 0 && (arr.length === 2 ? 'col-span-2 row-span-2' : 'col-span-2 row-span-2'),
                  i > 0 && arr.length === 2 && 'col-span-2 row-span-2',
                  i > 0 && arr.length === 3 && 'col-span-2',
                  i > 0 && arr.length === 4 && (i === 1 ? 'col-span-2' : ''),
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          {/* Carte latérale : essai, cotisation, contact (données réelles uniquement) */}
          {(hasActions || trial > 0 || fee != null) && (
            <aside className="lg:order-2 lg:sticky lg:top-24 rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
              {trial > 0 && (
                <div>
                  <p className="font-sans text-xl font-black">Séance d’essai</p>
                  <p className="text-sm text-muted-foreground">
                    {trial} séance{trial > 1 ? 's' : ''} d’essai gratuite{trial > 1 ? 's' : ''} proposée{trial > 1 ? 's' : ''} par le club.
                  </p>
                </div>
              )}
              {fee != null && fee > 0 && (
                <p className="text-sm">Cotisation : <span className="font-black text-lg">{fee.toLocaleString('fr-FR')} €</span></p>
              )}
              {registerUrl && (
                <Button asChild size="lg" className="w-full rounded-pill font-bold">
                  <a href={registerUrl} target="_blank" rel="noopener noreferrer"><UserPlus className="w-4 h-4" /> S'inscrire</a>
                </Button>
              )}
              {trial > 0 && !registerUrl && (
                <Button size="lg" disabled className="w-full rounded-pill font-bold">Réserver un essai (bientôt)</Button>
              )}
              <div className="flex flex-col gap-2">
                {websiteUrl && (
                  <Button asChild variant="secondary" className="rounded-pill justify-start">
                    <a href={websiteUrl} target="_blank" rel="noopener noreferrer"><Globe className="w-4 h-4" /> Site web</a>
                  </Button>
                )}
                {contact?.email && (
                  <Button asChild variant="secondary" className="rounded-pill justify-start">
                    <a href={`mailto:${contact.email}`}><Mail className="w-4 h-4" /> Email</a>
                  </Button>
                )}
                {contact?.phone && (
                  <Button asChild variant="secondary" className="rounded-pill justify-start">
                    <a href={`tel:${contact.phone.replace(/\s/g, '')}`}><Phone className="w-4 h-4" /> {contact.phone}</a>
                  </Button>
                )}
                {contactLocked && (
                  <div className="rounded-2xl bg-creme p-3 text-sm space-y-2">
                    <p>Inscris-toi pour voir l’e-mail et le téléphone du club. C’est gratuit et ça prend une minute.</p>
                    <Button asChild variant="secondary" className="w-full rounded-pill justify-start">
                      <Link to="/compte/connexion/" state={{ from: location.pathname }}><Mail className="w-4 h-4" /> Voir le contact</Link>
                    </Button>
                  </div>
                )}
                {directionsUrl && (
                  <Button asChild variant="secondary" className="rounded-pill justify-start">
                    <a href={directionsUrl} target="_blank" rel="noopener noreferrer"><Navigation className="w-4 h-4" /> Itinéraire</a>
                  </Button>
                )}
              </div>
              {socials.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                  {socials.map(({ url, icon: Icon, label }) => (
                    <a key={label} href={url!} target="_blank" rel="noopener noreferrer" aria-label={label}
                      className="w-10 h-10 rounded-pill bg-creme text-bleu-athlace flex items-center justify-center hover:opacity-80">
                      <Icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              )}
            </aside>
          )}

        <div className="lg:order-1 min-w-0 space-y-6">
          {/* 3. L'essentiel */}
          {(essentials.length > 0 || !!r?.kit_image_url) && (
            <Section icon={Users} title="L'essentiel">
              {essentials.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {essentials.map((e) => <InfoTile key={e.label} label={e.label}>{e.value}</InfoTile>)}
                </div>
              )}
              {r?.kit_image_url && (
                <div className={cn(essentials.length > 0 && 'mt-4')}>
                  <p className="text-sm font-bold text-nuit/70 mb-2">Tenue du club</p>
                  <KitImage src={r.kit_image_url} clubName={club.name} />
                </div>
              )}
            </Section>
          )}

          {/* Équipes et groupes (questionnaire club) */}
          {Array.isArray(r?.teams) && <TeamsSection teams={r!.teams as Partial<TeamDraft>[]} />}

          {/* 4. Horaires */}
          {scheduleByDay.length > 0 && (
            <Section icon={Clock} title="Horaires">
              <div className="space-y-5">
                {scheduleByDay.map(({ day, list }) => (
                  <div key={day}>
                    <h3 className="font-sans font-bold text-foreground capitalize mb-2">{day}</h3>
                    <ul className="space-y-2">
                      {list.map((s) => {
                        const av = availability(s.notes);
                        const meta = [s.category, s.discipline, s.venue_name].filter(Boolean).join(', ');
                        return (
                          <li key={s.id} className="rounded-xl bg-muted/50 p-3 flex flex-wrap items-start gap-x-4 gap-y-1">
                            <span className="font-bold text-foreground tabular-nums">
                              {hm(s.start_time)}{s.end_time && `–${hm(s.end_time)}`}
                            </span>
                            <div className="flex-1 min-w-0">
                              {s.title && <p className="text-sm text-foreground">{s.title}</p>}
                              {meta && <p className="text-xs text-muted-foreground">{meta}</p>}
                            </div>
                            {av === 'full' && <Badge variant="destructive">Complet</Badge>}
                            {av === 'open' && <Badge className="bg-secondary text-nuit border-0">Places disponibles</Badge>}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* 5. Lieux de pratique */}
          {venues.length > 0 ? (
            <Section icon={Building2} title="Lieux de pratique">
              <ul className="space-y-3 mb-4">
                {venues.map((v) => {
                  const addr = [v.address, v.address_complement, [v.postal_code, v.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
                  return (
                    <li key={v.id} className="rounded-xl bg-muted/50 p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-foreground">{v.name || 'Lieu de pratique'}</p>
                        {v.kind && <span className="text-xs px-2 py-0.5 rounded-pill bg-creme text-bleu-athlace">{v.kind}</span>}
                        {v.is_main && <Badge variant="secondary">Principal</Badge>}
                      </div>
                      {addr && <p className="text-sm text-muted-foreground">{addr}</p>}
                      {has(v.amenities) && <div className="mt-2"><Pills items={v.amenities!} /></div>}
                    </li>
                  );
                })}
              </ul>
              <VenuesMap points={venuePoints} />
            </Section>
          ) : (
            <Section icon={MapPin} title="Localisation">
              {fullAddress && <p className="text-muted-foreground mb-4">{fullAddress}</p>}
              <ClubMiniMap lat={club.coordinates.lat || null} lng={club.coordinates.lng || null} address={fullAddress} />
            </Section>
          )}

          {/* 6. Compétitions */}
          {(has(r?.competitions) || has(r?.competition_categories)) && (
            <Section icon={Trophy} title="Compétitions">
              {has(r?.competitions) && (
                <ul className="list-disc pl-5 space-y-1 text-muted-foreground mb-3">
                  {r!.competitions!.map((c) => <li key={c}>{c}</li>)}
                </ul>
              )}
              {has(r?.competition_categories) && <Pills items={r!.competition_categories!} />}
            </Section>
          )}

          {/* 7. Labels et accessibilité */}
          {(has(r?.labels) || has(r?.accessibility)) && (
            <Section icon={Award} title="Labels et accessibilité">
              <div className="flex flex-wrap gap-2">
                {(r?.labels ?? []).filter(Boolean).map((l) => (
                  <Badge key={`l-${l}`} variant="secondary" className="gap-1"><Award className="w-3 h-3" />{l}</Badge>
                ))}
                {(r?.accessibility ?? []).filter(Boolean).map((a) => (
                  <Badge key={`a-${a}`} variant="outline" className="gap-1"><Accessibility className="w-3 h-3" />{a}</Badge>
                ))}
              </div>
            </Section>
          )}

          {/* Photos et vidéos */}
          {(has(r?.photo_urls) || has(r?.video_urls) || !!r?.video_url) && (
            <Section icon={Images} title="Photos et vidéos">
              {has(r?.photo_urls) && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {r!.photo_urls!.slice(0, 6).map((ph, i) => <ClubPhoto key={ph} path={ph} alt={`Photo ${i + 1} de ${club.name}`} />)}
                </div>
              )}
              {(() => {
                const vids = (has(r?.video_urls) ? r!.video_urls! : [r?.video_url]).map((v) => safeExternalUrl(v)).filter(Boolean) as string[];
                return vids.length > 0 && (
                  <ul className={cn('space-y-2', has(r?.photo_urls) && 'mt-4')}>
                    {vids.map((v, i) => (
                      <li key={v}>
                        <a href={v} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
                          <ExternalLink className="w-4 h-4" aria-hidden /> Vidéo {vids.length > 1 ? i + 1 : ''}
                        </a>
                      </li>
                    ))}
                  </ul>
                );
              })()}
            </Section>
          )}

          {/* 8. Équipements et services */}
          {has(r?.amenities) && (
            <Section icon={Dumbbell} title="Équipements et services">
              <Pills items={r!.amenities!} />
            </Section>
          )}

          {/* Infos validées par le club */}
          {r && <ValidatedSections row={r} clubId={cleanId!} />}

          {/* 9. Description, Prix, Avis */}
          {club.description && (
            <Section icon={Info} title="Description">
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{club.description}</p>
            </Section>
          )}
          {r?.price_info ? (
            <Section icon={CreditCard} title="Prix">
              <p className="text-muted-foreground whitespace-pre-line">{r.price_info}</p>
            </Section>
          ) : (
            <ComingSoonSection icon={CreditCard} title="Prix" />
          )}
          <ComingSoonSection icon={Star} title="Avis" />

          {/* 10. Pied de fiche */}
          {(r?.source_url || r?.affiliation_number || updatedAt) && (
            <footer className="pt-2 space-y-1 text-center">
              {sourceUrl && (
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
                  <ExternalLink className="w-4 h-4" /> Voir la fiche sur le site de la fédération
                </a>
              )}
              <p className="text-xs text-muted-foreground">
                {[r?.affiliation_number && `N° d'affiliation : ${r.affiliation_number}`, updatedAt && `Mis à jour le ${updatedAt}`]
                  .filter(Boolean).join(', ')}
              </p>
            </footer>
          )}
        </div>
        </div>

        {/* Clubs similaires près de chez toi */}
        {similar.length > 0 && (
          <section className="pt-12">
            <h2 className="font-sans text-2xl lg:text-3xl font-black mb-6">Clubs similaires près de toi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {similar.map((c) => <ClubPhotoCard key={c.id} club={c} />)}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
