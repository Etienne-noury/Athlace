import { useState, useRef, useEffect } from 'react';
import { useAvailableDisciplines, formatClubCount } from '@/hooks/useAvailableDisciplines';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  User,
  MapPin,
  Heart,
  Bell,
  ChevronDown,
  HelpCircle,
  Compass,
  Map,
  LocateFixed,
  Newspaper,
  Calendar,
  Landmark,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { SoonBadge } from '@/components/ui/SoonBadge';
import { ARBORESCENCE, slugifyDiscipline } from '@/data/disciplines';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth, signOut } from '@/lib/auth';


type NavItem = {
  id: string;
  label: string;
  href: string | null;
  icon: typeof Compass;
  megaMenu?: boolean;
  type?: string;
};

const navItems: NavItem[] = [
  {
    id: 'sports',
    label: 'Trouver par sport',
    href: '/sports/',
    icon: Compass,
    megaMenu: true,
    type: 'sports',
  },
  {
    id: 'clubs',
    label: 'Trouver par localisation',
    href: '/clubs/',
    icon: MapPin,
    megaMenu: true,
    type: 'clubs',
  },
  {
    id: 'decouvrir',
    label: 'Découvrir',
    href: null,
    icon: Compass,
    megaMenu: true,
    type: 'decouvrir',
  },
];

type MenuLink = { label: string; description: string; href: string | null; icon: typeof Compass };

const localisationMenuLinks: MenuLink[] = [
  { label: 'Autour de moi', description: 'Les clubs proches de votre position', href: '/clubs/?autour=1', icon: LocateFixed },
  { label: 'Par ville', description: 'Cherchez parmi toutes les villes', href: '/clubs/tout/?onglet=villes', icon: MapPin },
  { label: 'Par département', description: 'Tous les départements, en un clic', href: '/clubs/tout/?onglet=departements', icon: Map },
  { label: 'Par région', description: 'Les clubs région par région', href: '/clubs/tout/?onglet=regions', icon: Map },
];

const topCities = ['Paris', 'Lyon', 'Marseille', 'Bordeaux', 'Lille', 'Nantes', 'Strasbourg', 'Toulouse'];

const decouvrirMenuLinks: MenuLink[] = [
  { label: 'Le journal', description: 'Actualités, guides et conseils pour bien choisir son club', href: '/blog/', icon: Newspaper },
  { label: 'Événements', description: 'Compétitions, portes ouvertes et rendez-vous sportifs à venir', href: '/evenements/', icon: Calendar },
  { label: 'Fédérations', description: 'Les fédérations agréées par l\'État et leurs licences', href: '/federations/', icon: Landmark },
];

/** Lien de méga-menu : même rendu dans les trois menus. */
function MegaMenuLink({ link, onClick }: { link: MenuLink; onClick?: () => void }) {
  const body = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-creme text-primary">
        <link.icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-sm font-bold text-foreground">
          {link.label}
          {!link.href && <SoonBadge />}
        </span>
        <span className="block text-xs text-muted-foreground">{link.description}</span>
      </span>
    </>
  );
  if (!link.href) {
    return <span className="flex items-start gap-3 rounded-lg p-2 opacity-60 cursor-not-allowed" aria-disabled="true">{body}</span>;
  }
  return (
    <Link to={link.href} onClick={onClick} className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted">
      {body}
    </Link>
  );
}

/** En-tête de colonne de méga-menu. */
function MegaMenuHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-2 px-2 text-sm font-bold text-nuit/70">{children}</h3>;
}

type Avail = ReturnType<typeof useAvailableDisciplines>;

function SportMenuLink({
  sport,
  avail,
  className,
  onClick,
}: {
  sport: string;
  avail: Avail;
  className?: string;
  onClick?: () => void;
}) {
  const id = slugifyDiscipline(sport);
  if (!avail.isSportAvailable(id)) {
    return (
      <span className={cn(className, 'opacity-50 cursor-not-allowed hover:text-muted-foreground')} aria-disabled="true">
        {sport} <span className="text-xs">· Bientôt</span>
      </span>
    );
  }
  return (
    <Link to={`/sports/${id}/`} onClick={onClick} className={className}>
      {sport}
      {avail.isReady && (
        <span className="ml-1 text-xs opacity-70">({formatClubCount(avail.sportCount(id))})</span>
      )}
    </Link>
  );
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const avail = useAvailableDisciplines();
  const navigate = useNavigate();
  const auth = useAuth();
  const { profile } = auth;
  // Session anonyme (questionnaire club sans compte) affichée comme un visiteur.
  const user = auth.user && !auth.user.is_anonymous ? auth.user : null;
  const megaTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Sur l'accueil, l'en-tête se fond dans le mur de photos ; il prend son fond au survol, au défilement ou menu ouvert.
  const isHome = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  // Close the mobile menu whenever the route changes
  useEffect(() => {
    setIsMenuOpen(false);
    setActiveMega(null);
  }, [location.pathname, location.search]);

  // Prevent background scroll while the mobile panel is open
  useEffect(() => {
    if (!isMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMenuOpen]);


  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Mon compte';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/clubs/?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const solid = !isHome || scrolled || hovered || isMenuOpen || !!activeMega;
  // Espace club : identité sombre (nuit + lime) ; l'en-tête reste nuit, texte crème.
  const isClubSpace = location.pathname.startsWith('/pour-les-clubs');
  // Menu mobile ouvert : fond crème partout (son contenu est prévu pour un fond clair).
  const dark = isClubSpace && !isMenuOpen;
  const light = solid && !dark;

  return (
    <header
      data-solid={solid}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        'group/header sticky top-0 z-50 border-b transition-colors duration-300',
        dark ? 'bg-nuit border-creme/10 text-creme' : solid ? 'bg-creme border-border text-nuit' : 'bg-transparent border-transparent text-creme',
      )}
    >
      <div className="container mx-auto px-4">
        <div className="app-header-bar grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 lg:flex lg:h-20 lg:justify-between lg:gap-8">
          {/* Gauche : burger (mobile) ou logo (ordinateur) */}
          <div className="flex min-w-0 items-center">
            <button
              type="button"
              className="-ml-2 flex h-11 w-11 items-center justify-center rounded-lg lg:hidden"
              aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <Link to="/" className="hidden shrink-0 lg:block" aria-label="Athlace, accueil">
              <img src={light ? '/logos/wordmark-bleu.png' : '/logos/wordmark-creme.png'} alt="Athlace" className="h-8 xl:h-9 w-auto object-contain" />
            </Link>
          </div>

          {/* Centre : logo (mobile) ou navigation (ordinateur) */}
          <Link to="/" className="justify-self-center lg:hidden" aria-label="Athlace, accueil">
            <img src={light ? '/logos/wordmark-bleu.png' : '/logos/wordmark-creme.png'} alt="Athlace" className="h-7 w-auto object-contain" />
          </Link>
          <nav className="hidden lg:flex shrink-0 items-center justify-center gap-6 xl:gap-12">


            {navItems.map((item) => {
              const isActive = item.id === 'decouvrir'
                ? ['/blog/', '/evenements/', '/federations/'].some((path) => location.pathname.startsWith(path))
                : !!item.href && (location.pathname === item.href || location.pathname.startsWith(item.href));
              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => {
                    if (item.megaMenu) {
                      if (megaTimeoutRef.current) clearTimeout(megaTimeoutRef.current);
                      setActiveMega(item.id);
                    }
                  }}
                  onMouseLeave={() => {
                    megaTimeoutRef.current = setTimeout(() => setActiveMega(null), 150);
                  }}
                >
                  {item.href ? (
                    <Link
                      to={item.href}
                      className={cn(
                        "py-2 text-[15px] whitespace-nowrap transition-colors duration-200 flex items-center gap-1 underline-offset-[6px] decoration-2 hover:underline",
                        isActive ? "font-bold underline" : "font-light",
                        light ? "text-nuit decoration-bleu-athlace" : "text-creme decoration-lime"
                      )}
                    >
                      {item.label}
                      {item.megaMenu && <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden />}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      aria-expanded={activeMega === item.id}
                      onClick={() => setActiveMega(activeMega === item.id ? null : item.id)}
                      className={cn(
                        "py-2 text-[15px] whitespace-nowrap transition-colors duration-200 flex items-center gap-1 underline-offset-[6px] decoration-2 hover:underline",
                        isActive ? "font-bold underline" : "font-light",
                        light ? "text-nuit decoration-bleu-athlace" : "text-creme decoration-lime"
                      )}
                    >
                      {item.label}
                      {item.megaMenu && <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden />}
                    </button>
                  )}

                  {/* Mega menu */}
                  {item.megaMenu && activeMega === item.id && (
                    <div className="fixed left-1/2 -translate-x-1/2 top-16 lg:top-20 w-[900px] max-w-[95vw]">
                      <div className="h-3 w-full" />
                      <div className="bg-popover border border-border rounded-xl shadow-xl p-6">
                        {item.type === 'sports' && (
                          <div className="grid grid-cols-4 gap-x-6 gap-y-5 max-h-[min(70vh,calc(100dvh-6rem))] overflow-y-auto">
                            {ARBORESCENCE.map((cat) => (
                              <div key={cat.id}>
                                {avail.isCategoryAvailable(cat.id) ? (
                                  <Link
                                    to={`/sports/famille/${cat.id}/`}
                                    className="font-sans font-bold text-sm text-foreground hover:text-primary block mb-2"
                                  >
                                    {cat.name}
                                  </Link>
                                ) : (
                                  <span className="font-sans font-bold text-sm text-muted-foreground opacity-60 block mb-2">
                                    {cat.name} (bientôt)
                                  </span>
                                )}
                                <ul className="space-y-1.5">
                                  {cat.sports.slice(0, 6).map((sport) => (
                                    <li key={sport.name}>
                                      <SportMenuLink sport={sport.name} avail={avail} className="text-sm text-muted-foreground hover:text-foreground transition-colors" />
                                    </li>
                                  ))}
                                  {cat.sports.length > 6 && (
                                    <li>
                                      <Link
                                        to={`/sports/famille/${cat.id}/`}
                                        className="text-sm text-primary font-bold hover:underline"
                                      >
                                        Voir tout
                                      </Link>
                                    </li>
                                  )}
                                </ul>
                              </div>
                            ))}
                          </div>
                        )}


                        {item.type === 'clubs' && (
                          <div className="grid grid-cols-[1fr_1.4fr] gap-8">
                            <div>
                              <MegaMenuHeading>Rechercher</MegaMenuHeading>
                              <div className="space-y-1">
                                {localisationMenuLinks.map((link) => <MegaMenuLink key={link.label} link={link} />)}
                              </div>
                            </div>
                            <div>
                              <form
                                className="mb-4"
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const value = new FormData(e.currentTarget).get('ville')?.toString().trim();
                                  if (value) navigate(`/clubs/?q=${encodeURIComponent(value)}`);
                                }}
                              >
                                <label htmlFor="mega-ville" className="sr-only">Ville ou code postal</label>
                                <div className="relative">
                                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
                                  <Input id="mega-ville" name="ville" placeholder="Une ville ou un code postal…" className="pl-9" autoComplete="off" />
                                </div>
                              </form>
                              <MegaMenuHeading>Villes populaires</MegaMenuHeading>
                              <div className="grid grid-cols-2 gap-1">
                                {topCities.map((city) => (
                                  <Link
                                    key={city}
                                    to={`/clubs/?q=${encodeURIComponent(city)}`}
                                    className="flex items-center gap-2 rounded-lg p-2 text-sm text-foreground transition-colors hover:bg-muted"
                                  >
                                    <MapPin className="h-4 w-4 text-primary" />
                                    Clubs à {city}
                                  </Link>
                                ))}
                              </div>
                              <Link to="/clubs/tout/?onglet=villes" className="mt-3 inline-block px-2 text-sm font-bold text-primary hover:underline">
                                Toutes les villes
                              </Link>
                            </div>
                          </div>
                        )}

                        {item.type === 'decouvrir' && (
                          <div className="grid grid-cols-3 gap-4">
                            {decouvrirMenuLinks.map((link) => (
                              <Link
                                key={link.label}
                                to={link.href ?? '/blog/'}
                                className="group flex flex-col gap-3 rounded-xl border border-border p-5 transition-colors hover:border-primary hover:bg-muted"
                              >
                                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-creme text-primary">
                                  <link.icon className="h-5 w-5" />
                                </span>
                                <span className="text-base font-bold text-foreground">{link.label}</span>
                                <span className="flex-1 text-sm text-muted-foreground">{link.description}</span>
                                <span className="text-sm font-bold text-primary group-hover:underline">Voir</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Droite : espace club mis en avant + connexion */}
          <div className="flex items-center justify-end gap-3 sm:gap-6">
            <Link
              to="/pour-les-clubs/"
              className="hidden h-11 items-center whitespace-nowrap rounded-pill bg-lime px-7 text-sm font-bold text-nuit transition-colors hover:bg-lime/85 sm:inline-flex"
            >
              Vous êtes un club&nbsp;?
            </Link>
            {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className={cn('gap-2 rounded-pill font-bold', light ? 'text-nuit hover:bg-nuit/5' : 'text-creme hover:bg-creme/15 hover:text-creme')}>
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-micro">{initials}</AvatarFallback>
                      </Avatar>
                      <span className="max-w-[120px] truncate">{displayName}</span>
                      <ChevronDown className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-popover z-50">
                    <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild><Link to="/compte/">Tableau de bord</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/compte/profil/">Mon profil</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/compte/favoris/">Mes favoris</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/compte/alertes/">Mes alertes</Link></DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={async () => {
                        await signOut();
                        navigate('/');
                      }}
                    >
                      Déconnexion
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            ) : (
              <Link
                to="/compte/connexion/"
                aria-label="Connexion"
                className={cn(
                  'inline-flex h-11 items-center gap-2 text-sm font-bold underline-offset-[6px] decoration-2 transition-colors hover:underline',
                  light ? 'text-nuit decoration-bleu-athlace' : 'text-creme decoration-lime',
                )}
              >
                <User className="h-5 w-5 sm:hidden" aria-hidden />
                <span className="hidden sm:inline">Connexion</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="mobile-menu-panel lg:hidden py-4 border-t border-border max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Sport, ville, club..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10"
                />
              </div>
            </form>

            <nav className="flex flex-col gap-2">
              <Accordion type="single" collapsible>
                <AccordionItem value="nav-sports">
                  <AccordionTrigger className="px-4 text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <Compass className="h-4 w-4" />
                      Trouver par sport
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <Accordion type="single" collapsible>
                      {ARBORESCENCE.map((cat) => (
                        <AccordionItem key={cat.id} value={cat.id}>
                          <AccordionTrigger className="px-4 text-sm font-bold">
                            {cat.name}
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="mobile-sports-list flex flex-col gap-1 px-4 pb-2">
                              {cat.sports.map((sport) => (
                                <li key={sport.name}>
                                  <SportMenuLink
                                    sport={sport.name}
                                    avail={avail}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="block py-1.5 text-sm text-muted-foreground hover:text-foreground"
                                  />
                                </li>
                              ))}
                              <li>
                                <Link
                                  to={`/sports/famille/${cat.id}/`}
                                  onClick={() => setIsMenuOpen(false)}
                                  className="block py-1.5 text-sm text-primary font-bold"
                                >
                                  Voir la catégorie
                                </Link>
                              </li>
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="nav-localisation">
                  <AccordionTrigger className="px-4 text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Trouver par localisation
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="flex flex-col gap-1 px-4 pb-2">
                      {localisationMenuLinks.map((link) => (
                        <li key={link.label}>
                          {link.href ? (
                            <Link
                              to={link.href}
                              onClick={() => setIsMenuOpen(false)}
                              className="flex items-center gap-2 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                            >
                              <link.icon className="h-4 w-4" />
                              {link.label}
                            </Link>
                          ) : (
                            <span
                              className="flex items-center gap-2 py-1.5 text-sm text-muted-foreground opacity-60 cursor-not-allowed"
                              aria-disabled="true"
                            >
                              <link.icon className="h-4 w-4" />
                              {link.label}
                              <SoonBadge />
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="nav-decouvrir">
                  <AccordionTrigger className="px-4 text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <Compass className="h-4 w-4" />
                      Découvrir
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="flex flex-col gap-1 px-4 pb-2">
                      {decouvrirMenuLinks.map((link) => (
                        <li key={link.href}>
                          <Link
                            to={link.href ?? '/blog/'}
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center gap-2 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                          >
                            <link.icon className="h-4 w-4" />
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-border">
                {user ? (
                  <>
                    <div className="px-1 pb-1 text-sm text-muted-foreground truncate">{user.email}</div>
                    <Button asChild variant="secondary" className="w-full">
                      <Link to="/pour-les-clubs/" onClick={() => setIsMenuOpen(false)}>
                        Vous êtes un club&nbsp;?
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full gap-2">
                      <Link to="/compte/" onClick={() => setIsMenuOpen(false)}>
                        <User className="h-4 w-4" />
                        Mon Compte
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" className="w-full gap-2">
                      <Link to="/compte/favoris/" onClick={() => setIsMenuOpen(false)}>
                        <Heart className="h-4 w-4" />
                        Mes favoris
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" className="w-full gap-2"><Link to="/compte/alertes/" onClick={() => setIsMenuOpen(false)}><Bell className="h-4 w-4" />Mes alertes</Link></Button>
                    <Button
                      variant="ghost"
                      className="w-full text-destructive"
                      onClick={async () => {
                        setIsMenuOpen(false);
                        await signOut();
                        navigate('/');
                      }}
                    >
                      Déconnexion
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="secondary" className="w-full">
                      <Link to="/pour-les-clubs/" onClick={() => setIsMenuOpen(false)}>
                        Vous êtes un club&nbsp;?
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full gap-2">
                      <Link to="/compte/connexion/" onClick={() => setIsMenuOpen(false)}>
                        <User className="h-4 w-4" />
                        Connexion
                      </Link>
                    </Button>
                  </>
                )}
              </div>
              <Link
                to="/aide/faq/"
                onClick={() => setIsMenuOpen(false)}
                className="px-4 py-3 rounded-lg font-bold text-muted-foreground hover:text-foreground hover:bg-muted flex items-center gap-2"
              >
                <HelpCircle className="h-4 w-4" />
                Une question ?
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
