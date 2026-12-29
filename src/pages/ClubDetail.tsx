// Page /clubs/:id : fiche détaillée d'un club (en-tête, contact réservé aux inscrits, carte des lieux, sections validées).
import { useMemo } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Phone, Globe, Star, Clock, ChevronLeft, CreditCard, Loader2, Info, Trophy, Mail, Users, Award, Accessibility, Dumbbell, ExternalLink, Facebook, Instagram, Twitter, Linkedin, Youtube, Music2, UserPlus, Building2, Navigation, BadgeCheck, Sparkles, Link2, Images } from 'lucide-react';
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
import { getDisciplineById } from '@/data/disciplines';
import { safeExternalUrl } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { type TeamDraft } from '@/lib/club-form';
import { Section, ComingSoonSection, Pills, InfoTile, KitImage, ClubLogo, TeamsSection, ClubPhoto, ClubCoverImage, ClubGalleryTile, PracticeSection, ValidatedSections } from './club-detail/sections';
import type { Venue, Schedule } from './club-detail/sections';
import { DAYS, normDay, hm, formatDate, has, availability } from './club-detail/format';

/** 0612345678 devient 06 12 34 56 78 ; les autres formats restent tels quels. */
const formatPhone = (phone: string) => (/^0\d{9}$/.test(phone) ? phone.replace(/(\d{2})(?=\d)/g, '$1 ') : phone);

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
  // Téléphone et e-mail propres à un lieu : lisibles par les admins seulement (RLS), vide pour les autres.
  const venueIds = venues.map((v) => v.id);
  const { data: venueContacts = {} } = useQuery({
    queryKey: ['club-venue-contacts', cleanId, venueIds.length],
    queryFn: async () => {
      const { data } = await supabase.from('club_venue_contacts' as never).select('venue_id, phone, email').in('venue_id', venueIds);
      const rows = (data ?? []) as { venue_id: string; phone: string | null; email: string | null }[];
      return Object.fromEntries(rows.map((c) => [c.venue_id, c]));
    },
    enabled: venueIds.length > 0,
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
  if (r?.min_age) essentials.push({ label: 'Âge minimum', value: `${r.min_age} ans` });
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
  if (r?.rna_number) essentials.push({ label: "Numéro d'association (RNA)", value: r.rna_number });
  if (r?.siret) essentials.push({ label: 'SIRET', value: r.siret });

  const cityLine = [club.city, r?.league].filter(Boolean).join(', ');
  const trial = r?.trial_sessions ?? 0;
  const fee = r?.membership_fee ?? null;
  const clubCover = has(r?.photo_urls) ? r!.photo_urls![0] : null;
  const heroIllustration = clubCover ? undefined : sportCover(club.discipline);
  const highlights: { icon: React.ElementType; label: string }[] = [];
  if (trial > 0) highlights.push({ icon: Sparkles, label: `${trial} séance${trial > 1 ? 's' : ''} d’essai gratuite${trial > 1 ? 's' : ''}` });
  if (r?.beginners_accepted) highlights.push({ icon: Users, label: 'Débutants bienvenus' });
  if (r?.min_age) highlights.push({ icon: BadgeCheck, label: `Dès ${r.min_age} ans` });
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
                    <a href={`tel:${contact.phone.replace(/\s/g, '')}`}><Phone className="w-4 h-4" /> {formatPhone(contact.phone)}</a>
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
          {(scheduleByDay.length > 0 || !!r?.opening_hours) && (
            <Section icon={Clock} title="Horaires">
              {r?.opening_hours && (
                <p className={cn('text-sm text-foreground whitespace-pre-line', scheduleByDay.length > 0 && 'mb-5')}>{r.opening_hours}</p>
              )}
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
                  const vc = venueContacts[v.id];
                  const addr = [v.address, v.address_complement, [v.postal_code, v.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
                  return (
                    <li key={v.id} className="rounded-xl bg-muted/50 p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-foreground">{v.name || 'Lieu de pratique'}</p>
                        {v.kind && <span className="text-xs px-2 py-0.5 rounded-pill bg-creme text-bleu-athlace">{v.kind}</span>}
                        {v.is_main && <Badge variant="secondary">Principal</Badge>}
                      </div>
                      {addr && <p className="text-sm text-muted-foreground">{addr}</p>}
                      {(vc?.phone || vc?.email) && (
                        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-primary">
                          {vc.phone && <a href={`tel:${vc.phone.replace(/\s/g, '')}`} className="hover:underline">{formatPhone(vc.phone)}</a>}
                          {vc.email && <a href={`mailto:${vc.email}`} className="break-all hover:underline">{vc.email}</a>}
                        </p>
                      )}
                      {(has(v.amenities) || has(v.accessibility)) && (
                        <div className="mt-2"><Pills items={[...(v.amenities ?? []), ...(v.accessibility ?? [])]} /></div>
                      )}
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

          {/* Infos de pratique publiées par la fédération : parcours de golf, sorties de randonnée, flotte… */}
          {r && <PracticeSection row={r} />}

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
