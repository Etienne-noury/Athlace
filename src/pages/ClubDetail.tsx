// Page /club/:id : fiche d'un club. En haut l'essentiel, puis horaires, lieux sur la carte, tarifs, et tout ce que le club a renseigné.
// Règle : aucun bloc vide et aucune donnée inventée, chaque élément n'apparaît que si le champ existe en base.
import { useCallback, useMemo, useRef, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BadgeCheck, ChevronDown, ChevronLeft, ExternalLink, Facebook, Globe, Instagram, Link2, Linkedin, Loader2, Lock, Mail, Music2, Navigation, Phone, Share2, Twitter, UserPlus, Youtube } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { PageTitle } from '@/components/PageTitle';
import { FavoriteButton } from '@/components/clubs/FavoriteButton';
import { ClubPhotoCard, clubAges } from '@/components/clubs/ClubPhotoCard';
import { searchMapUrl } from '@/components/map/ClubMap';
import { Button } from '@/components/ui/button';
import { PhotoHero } from '@/components/ui/photo-hero';
import { useToast } from '@/hooks/use-toast';
import { usePublishedFederations } from '@/hooks/usePublishedFederations';
import { fetchEnrichedClubById, fetchEnrichedClubs } from '@/lib/api/enriched-clubs';
import { fetchClubsNear } from '@/lib/api/geo-search';
import { type TeamDraft } from '@/lib/club-form';
import { sportCover } from '@/lib/photos';
import { safeExternalUrl } from '@/lib/safe-url';
import { supabase } from '@/integrations/supabase/client';
import { getDisciplineById } from '@/data/disciplines';
import { ClubNav } from './club-detail/ClubNav';
import { GallerySection } from './club-detail/Gallery';
import { ScheduleSection } from './club-detail/Schedule';
import { directionsUrl, VenuesSection } from './club-detail/Venues';
import { ClubCoverImage, ClubLogo, InfoTile, KitImage, Pills, PracticeSection, Section, TeamsSection, ValidatedSections } from './club-detail/sections';
import type { Schedule, Venue } from './club-detail/sections';
import { DAYS, formatDate, formatPhone, has, normDay, ofSport, telHref } from './club-detail/format';

/** Rayon des « autres clubs autour », en km. */
const NEARBY_KM = 30;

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

  // Clubs du même sport les plus proches du club (par distance réelle) ; sans position connue, ceux du département.
  const position = useMemo(
    () => (club?.coordinates.lat && club.coordinates.lng ? { lat: club.coordinates.lat, lng: club.coordinates.lng } : null),
    [club?.coordinates.lat, club?.coordinates.lng],
  );
  const { data: nearby = [] } = useQuery({
    queryKey: ['club-nearby', club?.id],
    queryFn: async () => {
      const discipline = club!.row!.discipline!;
      if (position) return (await fetchClubsNear({ ...position, disciplines: [discipline], radiusKm: NEARBY_KM, limit: 9 })).clubs;
      return (await fetchEnrichedClubs({ discipline, department: club!.departmentCode ?? undefined, limit: 5, withTotal: false })).clubs;
    },
    enabled: !!club?.row?.discipline && (!!position || !!club?.departmentCode),
    staleTime: 5 * 60 * 1000,
  });
  const others = nearby.filter((c, i, all) => c.id !== club?.id && all.findIndex((x) => x.id === c.id) === i).slice(0, 4);

  const { canLink } = usePublishedFederations();
  const { toast } = useToast();
  const contentRef = useRef<HTMLDivElement>(null);
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);
  const showVenue = useCallback((venueId: string) => {
    setSelectedVenue(venueId);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('lieux')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, []);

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
  const mainVenue = venues.find((v) => v.is_main) ?? (venues.length === 1 ? venues[0] : undefined);
  const goUrl = directionsUrl(mainVenue?.latitude != null && mainVenue.longitude != null ? { lat: mainVenue.latitude, lng: mainVenue.longitude } : position, fullAddress);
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
  const place = club.city ? `${club.city}${club.departmentCode ? ` (${club.departmentCode})` : ''}` : '';
  const trial = r?.trial_sessions ?? 0;
  const fee = r?.membership_fee ?? 0;
  const photos = (r?.photo_urls ?? []).filter(Boolean);
  const videos = (has(r?.video_urls) ? r!.video_urls! : [r?.video_url]).map((v) => safeExternalUrl(v)).filter((v): v is string => !!v);
  const illustration = photos.length ? undefined : sportCover(club.discipline);

  // L'essentiel, sous le nom : les réponses que tout le monde cherche, dans l'ordre pour qui, quand, où, combien.
  const ages = clubAges(club);
  const audience = [...new Set((r?.audiences ?? []).filter(Boolean))];
  const days = DAYS.filter((d) => schedules.some((s) => normDay(s.day) === d));
  const venueCities = [...new Set(venues.map((v) => v.city?.trim()).filter(Boolean))];
  const facts: { label: string; value: string; to?: string }[] = [];
  if (ages) facts.push({ label: 'Pour qui', value: ages, to: 'presentation' });
  else if (audience.length) facts.push({ label: 'Pour qui', value: audience.slice(0, 2).join(', ') + (audience.length > 2 ? ` et ${audience.length - 2} autre${audience.length > 3 ? 's' : ''}` : ''), to: 'presentation' });
  if (days.length) facts.push({ label: 'Quand', value: days.length === 7 ? 'Tous les jours' : days.join(', ').replace(/^./, (c) => c.toUpperCase()), to: 'horaires' });
  else if (r?.opening_hours) facts.push({ label: 'Quand', value: 'Voir les horaires', to: 'horaires' });
  if (venues.length > 1) facts.push({ label: 'Où', value: `${venues.length} lieux${venueCities.length === 1 ? ` à ${venueCities[0]}` : ''}`, to: 'lieux' });
  else if (venues.length === 1 && venues[0].name) facts.push({ label: 'Où', value: venues[0].name, to: 'lieux' });
  else if (place) facts.push({ label: 'Où', value: place, to: 'lieux' });
  if (fee > 0) facts.push({ label: 'Cotisation', value: `${fee.toLocaleString('fr-FR')} €`, to: 'tarifs' });
  else if (r?.price_info) facts.push({ label: 'Tarifs', value: 'Voir les tarifs', to: 'tarifs' });
  if (trial > 0) facts.push({ label: 'Essai', value: `${trial} séance${trial > 1 ? 's' : ''} gratuite${trial > 1 ? 's' : ''}`, to: 'inscription' });
  if (facts.length < 3 && club.federationCode) facts.push({ label: 'Fédération', value: club.federationCode });
  const shownFacts = facts.slice(0, 5);

  const total = r?.licensees_total ?? null;
  const pct = (n: number | null | undefined) => (total && n != null ? Math.round((n / total) * 100) : null);
  const femalePct = pct(r?.licensees_female);
  const youthPct = pct(r?.licensees_youth);
  const about: { label: string; value: React.ReactNode }[] = [];
  if (has(r?.audiences)) about.push({ label: 'Publics', value: audience.join(', ') });
  if (has(r?.age_categories)) about.push({ label: 'Catégories d’âge', value: r!.age_categories!.join(', ') });
  if (r?.min_age) about.push({ label: 'Âge minimum', value: `${r.min_age} ans` });
  if (has(r?.practice_types)) about.push({ label: 'Types de pratique', value: r!.practice_types!.join(', ') });
  if (club.levelLabel) about.push({ label: 'Niveau', value: club.levelLabel });
  if (total != null) {
    const extra = [femalePct != null && `${femalePct} % de femmes`, youthPct != null && `${youthPct} % de jeunes`].filter(Boolean);
    about.push({ label: 'Licenciés', value: <>{total.toLocaleString('fr-FR')}{extra.length > 0 && <span className="font-light text-nuit/70">, dont {extra.join(' et ')}</span>}</> });
  }
  const official: { label: string; value: string }[] = [
    { label: 'Fédération', value: club.federationCode ?? '' },
    { label: 'Ligue', value: r?.league ?? '' },
    { label: 'Comité', value: r?.committee ?? '' },
    { label: 'Type de structure', value: r?.structure_type ?? '' },
    { label: 'Sigle', value: r?.acronym ?? '' },
    { label: 'Couleurs', value: r?.colors ?? '' },
    { label: 'Création', value: formatDate(r?.creation_date) ?? '' },
    { label: 'Numéro d’association (RNA)', value: r?.rna_number ?? '' },
    { label: 'SIRET', value: r?.siret ?? '' },
  ].filter((x) => x.value);
  const equipment = [...new Set([...(r?.amenities ?? []), ...(r?.accessibility ?? [])].filter(Boolean))];
  const labels = [...new Map((r?.labels ?? []).filter(Boolean).map((l) => [l.toLowerCase(), l])).values()];
  // Une seule pratique, identique au sport déjà écrit sous le nom : inutile de la répéter.
  const subs = [...new Set((club.subDisciplines ?? []).filter(Boolean))];
  const practices = subs.length === 1 && subs[0].toLowerCase() === club.disciplineName.toLowerCase() ? [] : subs;
  const updatedAt = formatDate(r?.claimed_by_club && r.club_verified_at ? r.club_verified_at : r?.scraped_at);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: club.name, url });
      else { await navigator.clipboard.writeText(url); toast({ title: 'Lien de la fiche copié' }); }
    } catch { /* partage annulé */ }
  };

  // Une seule action principale : la plus directe que le club permet.
  const loginLink = { to: '/compte/connexion/', state: { from: location.pathname } };
  const primary = registerUrl ? <a href={registerUrl} target="_blank" rel="noopener noreferrer"><UserPlus className="h-4 w-4" aria-hidden />S’inscrire</a>
    : contactLocked ? <Link {...loginLink}><Lock className="h-4 w-4" aria-hidden />Voir les contacts</Link>
    : contact?.phone ? <a href={telHref(contact.phone)}><Phone className="h-4 w-4" aria-hidden />Appeler le club</a>
    : contact?.email ? <a href={`mailto:${contact.email}`}><Mail className="h-4 w-4" aria-hidden />Écrire au club</a>
    : websiteUrl ? <a href={websiteUrl} target="_blank" rel="noopener noreferrer"><Globe className="h-4 w-4" aria-hidden />Voir le site du club</a>
    : null;
  const contactRows: { icon: React.ElementType; text: string; href: string; external?: boolean }[] = [
    contact?.phone && { icon: Phone, text: formatPhone(contact.phone), href: telHref(contact.phone) },
    contact?.email && { icon: Mail, text: contact.email, href: `mailto:${contact.email}` },
    websiteUrl && { icon: Globe, text: new URL(websiteUrl).hostname.replace(/^www\./, ''), href: websiteUrl, external: true },
    goUrl && { icon: Navigation, text: 'Itinéraire', href: goUrl, external: true },
  ].flatMap((x) => (x ? [x] : []));
  const mapUrl = position ? searchMapUrl({ ...position, clubId: club.id, discipline: discipline?.id }) : null;

  return (
    <Layout>
      <PageTitle title={club.name} description={`${club.name}, club ${ofSport(club.disciplineName)}${place ? ` à ${place}` : ''} : horaires, lieux et contacts.`} />

      <PhotoHero
        photo={illustration}
        background={photos.length ? <ClubCoverImage path={photos[0]} /> : undefined}
        caption={illustration ? 'Photo d’illustration' : undefined}
        contentClassName="pt-6 pb-20 lg:pb-24"
      >
        <nav aria-label="Fil d’Ariane" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-creme lg:mb-12">
          <Link to="/clubs/" className="inline-flex min-h-[32px] items-center gap-1 underline-offset-4 hover:underline"><ChevronLeft className="h-4 w-4" aria-hidden />Clubs</Link>
          {discipline && <><span aria-hidden>/</span><Link to={`/sports/${discipline.parentId ?? discipline.id}/`} className="underline-offset-4 hover:underline">{club.disciplineName}</Link></>}
        </nav>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center lg:gap-8">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-blanc p-2 lg:h-32 lg:w-32">
            <ClubLogo value={r?.logo_url ?? null} clubName={club.name} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-sans text-3xl font-black leading-tight text-creme sm:text-4xl lg:text-5xl">{club.name}</h1>
            <p className="mt-2 text-[length:var(--text-lead)] text-creme">Club {ofSport(club.disciplineName)}{place && ` à ${place}`}</p>
            {r?.claimed_by_club && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-blanc px-3 py-1 text-sm font-bold text-nuit">
                <BadgeCheck className="h-4 w-4 text-primary" aria-hidden />Fiche vérifiée par le club
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <FavoriteButton clubId={club.id} withLabel className="h-11 border-0 bg-blanc px-4 text-nuit" />
            <button type="button" onClick={share} aria-label="Partager la fiche" className="flex h-11 w-11 items-center justify-center rounded-pill bg-blanc text-nuit transition-colors hover:bg-creme">
              <Share2 className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </PhotoHero>

      <div className="container relative mx-auto -mt-12 px-4 pb-24 lg:pb-12">
        {shownFacts.length > 0 && (
          <dl className="mb-4 grid grid-cols-2 overflow-hidden rounded-3xl bg-blanc py-2 shadow-lg sm:py-4 lg:flex">
            {shownFacts.map((f) => (
              <div key={f.label} className="relative min-w-0 px-5 py-3 last:odd:col-span-2 lg:flex-1 lg:border-l lg:border-border lg:first:border-0 lg:px-6">
                <dt className="text-sm text-nuit/70">{f.label}</dt>
                <dd className="font-bold leading-snug text-nuit [overflow-wrap:anywhere]">
                  {f.to ? <a href={`#${f.to}`} className="underline-offset-4 after:absolute after:inset-0 hover:underline">{f.value}</a> : f.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <ClubNav content={contentRef} />

        <div className="grid gap-5 pt-1 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
          <div ref={contentRef} className="min-w-0 space-y-5">
            {(club.description || about.length > 0 || practices.length > 0 || !!r?.kit_image_url) && (
              <Section id="presentation" nav="Le club" title="Le club">
                {club.description && <Description text={club.description} />}
                {practices.length > 0 && (
                  <div className="mb-5">
                    <p className="mb-2 text-sm text-nuit/70">On y pratique</p>
                    <Pills items={practices} />
                  </div>
                )}
                {about.length > 0 && <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">{about.map((e) => <InfoTile key={e.label} label={e.label}>{e.value}</InfoTile>)}</div>}
                {r?.kit_image_url && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm text-nuit/70">Tenue du club</p>
                    <KitImage src={r.kit_image_url} clubName={club.name} />
                  </div>
                )}
              </Section>
            )}

            <ScheduleSection schedules={schedules} venues={venues} openingHours={r?.opening_hours ?? null} onVenue={showVenue} />

            <VenuesSection
              clubId={club.id} clubName={club.name} sport={{ id: discipline?.id, name: club.disciplineName }}
              venues={venues} contacts={venueContacts} address={fullAddress} position={position} fromFederation={!r?.claimed_by_club}
              selected={selectedVenue} onSelect={setSelectedVenue}
            />

            {Array.isArray(r?.teams) && <TeamsSection teams={r!.teams as Partial<TeamDraft>[]} />}
            {r && <ValidatedSections row={r} clubId={cleanId!} />}
            <GallerySection photos={photos} videos={videos} clubName={club.name} />
            {r && <PracticeSection row={r} />}

            {(equipment.length > 0 || labels.length > 0) && (
              <Section id="equipements" nav="Équipements" title={equipment.length && labels.length ? 'Équipements et labels' : equipment.length ? 'Équipements' : 'Labels'}>
                <div className="space-y-4">
                  {equipment.length > 0 && <Pills items={equipment} />}
                  {labels.length > 0 && (
                    <div>
                      {equipment.length > 0 && <p className="mb-2 text-sm text-nuit/70">Labels</p>}
                      <Pills items={labels} />
                    </div>
                  )}
                </div>
              </Section>
            )}

            {(has(r?.competitions) || has(r?.competition_categories)) && <Competitions list={r?.competitions ?? []} categories={r?.competition_categories ?? []} />}

            {official.length > 0 && (
              <details className="group rounded-3xl bg-card px-5 sm:px-8">
                <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 font-bold text-nuit [&::-webkit-details-marker]:hidden">
                  Informations officielles
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <div className="grid grid-cols-1 gap-x-8 pb-6 sm:grid-cols-2">{official.map((e) => <InfoTile key={e.label} label={e.label}>{e.value}</InfoTile>)}</div>
              </details>
            )}

            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1 text-sm text-nuit/70">
              {updatedAt && <p>Fiche mise à jour le {updatedAt}</p>}
              {sourceUrl && canLink(sourceUrl) && (
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 font-bold text-primary underline-offset-4 hover:underline">
                  <ExternalLink className="h-4 w-4" aria-hidden />Voir sur le site de la fédération
                </a>
              )}
              {!r?.claimed_by_club && <Link to="/pour-les-clubs/" className="inline-flex min-h-[44px] items-center font-bold text-primary underline-offset-4 hover:underline">C’est ton club ? Complète sa fiche</Link>}
            </div>
          </div>

          {(primary || contactRows.length > 0 || socials.length > 0) && (
            <aside aria-labelledby="contact-title" id="contact" className="scroll-mt-36 rounded-3xl bg-card p-5 sm:p-6 lg:sticky lg:top-40">
              <h2 id="contact-title" className="mb-4 font-sans text-xl font-black">Rejoindre le club</h2>
              {trial > 0 && <p className="mb-4 rounded-xl bg-lime px-4 py-3 font-bold text-nuit">{trial} séance{trial > 1 ? 's' : ''} d’essai gratuite{trial > 1 ? 's' : ''}</p>}
              {primary && <Button asChild size="lg" className="w-full rounded-pill font-bold">{primary}</Button>}
              {contactLocked && <p className="mt-3 text-sm text-nuit/70">L’e-mail et le téléphone du club sont réservés aux membres. L’inscription est gratuite.</p>}
              {contactRows.length > 0 && (
                <ul className="mt-3">
                  {contactRows.map(({ icon: Icon, text, href, external }) => (
                    <li key={href}>
                      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="flex min-h-[48px] items-center gap-3 rounded-xl px-2 text-nuit transition-colors hover:bg-creme">
                        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden /><span className={`min-w-0 [overflow-wrap:anywhere] ${text.length > 22 ? 'text-sm' : ''}`}>{text}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {socials.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-4">
                  {socials.map(({ url, icon: Icon, label }) => (
                    <a key={url} href={url!} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-pill bg-creme text-primary transition-colors hover:bg-nuit/10">
                      <Icon className="h-4 w-4" aria-hidden />
                    </a>
                  ))}
                </div>
              )}
            </aside>
          )}
        </div>

        {others.length > 0 && (
          <section className="pt-14">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 className="font-sans text-2xl font-black lg:text-3xl">D’autres clubs {ofSport(club.disciplineName)} {position ? 'autour' : 'dans le département'}</h2>
              {mapUrl && <Link to={mapUrl} className="inline-flex min-h-[44px] items-center text-sm font-bold text-primary underline-offset-4 hover:underline">Tout voir sur la carte</Link>}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
              {others.map((c) => <ClubPhotoCard key={c.id} club={c} distanceKm={(c as { distanceKm?: number }).distanceKm} />)}
            </div>
          </section>
        )}
      </div>

      {/* Mobile : l'action principale reste sous le pouce */}
      {primary && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-border bg-blanc px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
          <Button asChild size="lg" className="min-w-0 flex-1 rounded-pill font-bold">{primary}</Button>
          {goUrl && <a href={goUrl} target="_blank" rel="noopener noreferrer" aria-label="Itinéraire" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-creme text-primary"><Navigation className="h-5 w-5" aria-hidden /></a>}
        </div>
      )}
    </Layout>
  );
}

/** Présentation écrite par le club : repliée si elle est longue. */
function Description({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 420;
  return (
    <div className="mb-6 max-w-[68ch]">
      <p className={long && !open ? 'line-clamp-5 whitespace-pre-line text-nuit' : 'whitespace-pre-line text-nuit'}>{text}</p>
      {long && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-[44px] text-sm font-bold text-primary underline-offset-4 hover:underline">{open ? 'Réduire' : 'Lire la suite'}</button>}
    </div>
  );
}

function Competitions({ list, categories }: { list: string[]; categories: string[] }) {
  const [all, setAll] = useState(false);
  const items = [...new Set(list.filter(Boolean))];
  const shown = all || items.length <= 8 ? items : items.slice(0, 6);
  return (
    <Section id="competitions" title="Compétitions">
      {categories.length > 0 && <div className="mb-4"><Pills items={categories} /></div>}
      <ul className="grid gap-x-8 sm:grid-cols-2">{shown.map((c) => <li key={c} className="border-t border-border py-2.5 text-nuit">{c}</li>)}</ul>
      {shown.length < items.length && <button type="button" onClick={() => setAll(true)} className="mt-3 inline-flex h-11 items-center rounded-pill border border-bleu-athlace px-5 text-sm font-bold text-primary transition-colors hover:bg-creme">Voir les {items.length} compétitions</button>}
    </Section>
  );
}
