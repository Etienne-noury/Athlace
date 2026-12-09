import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, CheckCircle, MapPin, Users, CalendarDays, MessageSquare, Newspaper, ChartNoAxesCombined, ClipboardList, CalendarCheck } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AppointmentForm } from '@/components/clubs/AppointmentForm';
import { useAuth } from '@/lib/auth';
import { PageTitle } from '@/components/PageTitle';
import { ASkyline } from '@/components/brand/ASkyline';
import { OnboardingTutorials } from '@/components/journal/OnboardingTutorials';
import communityPhoto from '@/assets/espace-club-community.jpg';
import { SoonBadge } from '@/components/ui/SoonBadge';
import { clubFormPath } from '@/lib/club-form-access';
import { supabase } from '@/integrations/supabase/client';

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function ClubFinder() {
  const [q, setQ] = useState('');
  const term = useDebounced(q.trim());
  const { data, isFetching } = useQuery({
    queryKey: ['b2b-club-search', term],
    enabled: term.length >= 2,
    queryFn: async () => {
      // Seulement les fiches publiées (accord de la fédération) ; les autres se retrouvent dans « Compléter ma fiche ».
      const safe = term.replace(/[%,()*]/g, ' ');
      const { data, error } = await supabase
        .from('clubs_public')
        .select('id, name, city, postal_code, discipline')
        .or(`name.ilike.%${safe}%,city.ilike.%${safe}%`)
        .order('name')
        .limit(10);
      if (error) throw error;
      return data;
    },
  });

  return (
    <div>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-nuit/60" aria-hidden />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Nom du club ou ville"
          aria-label="Rechercher ton club par nom ou ville"
          className="pl-12 h-14 rounded-xl bg-blanc text-base"
          maxLength={100}
        />
      </div>
      <div className="mt-3 max-h-72 space-y-2 overflow-y-auto" aria-live="polite">
        {term.length >= 2 && isFetching && <p className="text-sm text-nuit/70">Recherche…</p>}
        {term.length >= 2 && !isFetching && data?.length === 0 && (
          <p className="text-sm text-nuit/70">Aucun club trouvé. Essaie un autre nom ou une autre ville.</p>
        )}
        {data?.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-4 rounded-xl border border-nuit/10 p-3">
            <div className="min-w-0">
              <p className="font-bold text-nuit truncate">{c.name}</p>
              <p className="text-sm text-nuit/70 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden />
                <span className="truncate">
                  {[c.postal_code, c.city].filter(Boolean).join(' ')}
                  {c.discipline ? `, ${c.discipline}` : ''}
                </span>
              </p>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link to={clubFormPath(c.id)}>C’est mon club</Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

const offers = [
  {
    name: 'Fiche gratuite',
    available: true,
    features: ['Mise à jour des infos', 'Horaires', 'Tarifs', 'Photos', 'Présentation', "Lien d'inscription"],
  },
  {
    name: 'Athlace Club Essentiel',
    available: false,
    features: ['Gestion des adhérents', 'Inscriptions en ligne', 'Statistiques de visite de la fiche'],
  },
  {
    name: 'Athlace Club Pro',
    available: false,
    features: [
      'Tout Essentiel',
      'Animation de la communauté (actus, événements, messagerie adhérents)',
      'Mise en avant dans les recherches',
    ],
  },
];

const tools = [
  { name: 'Adhérents', icon: Users }, { name: 'Inscriptions en ligne', icon: ClipboardList },
  { name: 'Calendrier et entraînements', icon: CalendarDays }, { name: 'Messagerie', icon: MessageSquare },
  { name: 'Actualités et événements', icon: Newspaper }, { name: 'Statistiques de la fiche', icon: ChartNoAxesCombined },
];
const faq = [
  { q: 'Pourquoi mon club est-il déjà sur Athlace ?', a: 'Athlace référence les clubs à partir des données publiques des fédérations agréées. En réclamant ta fiche, tu en prends le contrôle.' },
  { q: 'Qui peut gérer la fiche du club ?', a: 'Un dirigeant ou un bénévole mandaté. On vérifie ton rattachement au club avant d’activer l’accès.' },
  { q: 'Combien de temps pour être en ligne ?', a: 'Quelques minutes pour réclamer ta fiche, le temps de la compléter à ton rythme ensuite.' },
  { q: 'Je ne veux plus apparaître, c’est possible ?', a: 'Oui, tu peux demander la modification ou le retrait de ta fiche à tout moment.' },
];

const steps = [
  { title: 'Trouve ton club', text: 'Recherche ton club par son nom ou sa ville.' },
  { title: 'Identifie-toi', text: 'Indique ton rôle dans le club et ton numéro d’affiliation fédérale.' },
  { title: 'Complète ou corrige ta fiche', text: 'Horaires, tarifs, photos, contact : partage les informations de ton club.' },
  { title: 'Nous vérifions, puis ta fiche est mise à jour', text: 'Ta fiche actualisée permet aux sportifs de découvrir ton club.' },
];

export default function ClubsB2B() {
  const { user } = useAuth();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'auto' });
  }, [hash]);
  return (
    <Layout>
      <PageTitle title="Espace club" description="Votre club est déjà sur Athlace. Prenez la main sur votre fiche, puis gérez et animez votre club au même endroit." />

      {/* Hero : accroche à gauche, recherche de fiche dans une carte à droite */}
      <section className="relative isolate overflow-hidden bg-nuit text-creme">
        <img src={communityPhoto} alt="" width={1536} height={1024} className="absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-nuit via-nuit/95 to-nuit/70" aria-hidden="true" />
        <div className="container mx-auto grid items-center gap-12 px-4 py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-24">
          <div>
            <h1 className="font-black leading-[1.02] tracking-[-0.02em] text-[length:var(--text-display)] mb-6 max-w-[12ch]">
              Ton club mérite d’être vu.
            </h1>
            <p className="text-lg leading-relaxed text-creme/85 max-w-xl">
              Ton club est déjà sur Athlace. Prends la main sur ta fiche, puis gère et anime ton club au même endroit.
            </p>
            <div className="flex flex-wrap gap-3 mt-10">
              <Button asChild variant="secondary" size="lg"><Link to={clubFormPath()}>Compléter ma fiche</Link></Button>
              <Button asChild size="lg" variant="outline" className="border-creme/40 bg-transparent text-creme hover:bg-creme/10 hover:text-creme"><a href="#rendez-vous">Prendre rendez-vous</a></Button>
            </div>
          </div>

          <div id="trouver-ma-fiche" className="scroll-mt-24 rounded-3xl bg-blanc p-6 text-nuit shadow-2xl lg:p-8">
            <h2 className="font-black text-2xl mb-2">Ta fiche existe déjà</h2>
            <p className="text-nuit/70 mb-6">Cherche ton club par son nom ou sa ville, puis réclame sa fiche.</p>
            <ClubFinder />
          </div>
        </div>
      </section>

      {user && (
        <section className="bg-nuit text-creme border-t border-creme/10 py-16">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <h2 className="text-2xl lg:text-3xl font-black">Mon espace club</h2>
              <Button asChild variant="secondary"><Link to="/compte/mon-club/">Accéder à ma fiche club</Link></Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => (
                <div key={tool.name} className="flex items-start gap-4 rounded-2xl border border-creme/10 bg-creme/5 p-6">
                  <tool.icon className="h-6 w-6 shrink-0 text-lime" aria-hidden="true" />
                  <div className="min-w-0 space-y-3"><h3 className="font-bold">{tool.name}</h3><SoonBadge /></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="comment-ca-marche" className="bg-nuit text-creme border-t border-creme/10 py-16 lg:py-24 scroll-mt-24">
        <div className="container mx-auto px-4">
          <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] mb-12 max-w-[16ch]">Comment ça marche</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-creme/10 bg-creme/5 p-6 lg:p-8">
                <span aria-hidden className="block font-black text-4xl text-lime mb-6">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-sm leading-relaxed text-creme/80">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <Button asChild variant="secondary" size="lg"><Link to={clubFormPath()}>Compléter ma fiche</Link></Button>
          </div>
        </div>
      </section>

      <OnboardingTutorials audience="Club" />

      <section className="bg-creme py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] mb-12 text-center mx-auto max-w-[20ch]">Les offres</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offers.map((o) => (
              <div key={o.name} className={o.available ? 'flex flex-col rounded-3xl bg-blanc p-8 text-nuit' : 'flex flex-col rounded-3xl bg-nuit p-8 text-creme'}>
                <div className="mb-6">
                  {o.available
                    ? <span className="rounded-pill bg-creme px-3 py-1 text-xs font-bold text-nuit">Disponible</span>
                    : <span className="rounded-pill bg-lime px-3 py-1 text-xs font-bold text-nuit">Bientôt</span>}
                </div>
                <h3 className="font-black text-2xl mb-1">{o.name}</h3>
                <p className={o.available ? 'text-sm text-nuit/70 mb-6' : 'text-sm text-creme/70 mb-6'}>{o.available ? 'Gratuit' : 'Tarif à venir'}</p>
                <ul className="space-y-3 flex-1">
                  {o.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle className={o.available ? 'w-4 h-4 text-bleu-athlace mt-0.5 shrink-0' : 'w-4 h-4 text-lime mt-0.5 shrink-0'} aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
                {o.available
                  ? <Button asChild className="mt-8"><Link to={clubFormPath()}>Compléter ma fiche</Link></Button>
                  : <Button disabled variant="outline" className="mt-8 border-creme/25 bg-transparent text-creme disabled:opacity-60">Choisir cette offre</Button>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="rendez-vous" className="bg-nuit text-creme py-16 lg:py-24 scroll-mt-24">
        <div className="container mx-auto grid gap-12 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] mb-6 max-w-[12ch]">Prendre rendez-vous</h2>
            <p className="text-lg text-creme/85 max-w-md mb-6">Échange avec l’équipe Athlace pour mettre ta fiche en ligne ou parler de tes besoins.</p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-creme/80">
              <CalendarCheck className="h-5 w-5 text-lime" aria-hidden />
              <span>Réservation d’un créneau en ligne</span>
              <span className="rounded-pill bg-lime px-3 py-1 text-xs font-bold text-nuit">Bientôt</span>
            </div>
          </div>
          <div className="rounded-3xl bg-blanc p-6 text-nuit lg:p-10">
            <AppointmentForm />
          </div>
        </div>
      </section>

      <section id="faq" className="bg-blanc py-16 lg:py-24 scroll-mt-24">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] max-w-[14ch]">Tes questions, nos réponses.</h2>
          <dl className="space-y-3">
            {faq.map((item) => (
              <div key={item.q} className="rounded-2xl bg-creme p-6">
                <dt className="font-bold text-lg mb-2">{item.q}</dt>
                <dd className="text-nuit/75">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ASkyline className="bg-blanc text-lime" />
      <section className="bg-lime text-nuit py-16 lg:py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-black leading-[1.05] text-[length:var(--text-section)] mb-4">Prêt à prendre ta place&nbsp;?</h2>
          <p className="text-lg mb-8">Retrouve la fiche de ton club et complète-la gratuitement.</p>
          <Button asChild size="lg" className="bg-nuit text-creme hover:bg-nuit/85"><Link to={clubFormPath()}>Compléter ma fiche</Link></Button>
        </div>
      </section>
    </Layout>
  );
}
