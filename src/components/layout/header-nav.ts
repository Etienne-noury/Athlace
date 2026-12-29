// En-tête du site : contenu des menus (sports, localisation, découvrir, villes mises en avant).
import { MapPin, Compass, Map, LocateFixed, Newspaper, Calendar, Landmark } from 'lucide-react';

type NavItem = {
  id: string;
  label: string;
  href: string | null;
  icon: typeof Compass;
  megaMenu?: boolean;
  type?: string;
};

export const navItems: NavItem[] = [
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

export type MenuLink = { label: string; description: string; href: string | null; icon: typeof Compass };

export const localisationMenuLinks: MenuLink[] = [
  { label: 'Autour de moi', description: 'Les clubs proches de ta position', href: '/clubs/?autour=1', icon: LocateFixed },
  { label: 'Par ville', description: 'Cherchez parmi toutes les villes', href: '/clubs/tout/?onglet=villes', icon: MapPin },
  { label: 'Par département', description: 'Tous les départements, en un clic', href: '/clubs/tout/?onglet=departements', icon: Map },
  { label: 'Par région', description: 'Les clubs région par région', href: '/clubs/tout/?onglet=regions', icon: Map },
];

export const topCities = ['Paris', 'Lyon', 'Marseille', 'Bordeaux', 'Lille', 'Nantes', 'Strasbourg', 'Toulouse'];

export const decouvrirMenuLinks: MenuLink[] = [
  { label: 'Le journal', description: 'Actualités, guides et conseils pour bien choisir son club', href: '/blog/', icon: Newspaper },
  { label: 'Événements', description: 'Compétitions, portes ouvertes et rendez-vous sportifs à venir', href: '/evenements/', icon: Calendar },
  { label: 'Fédérations', description: 'Les fédérations agréées par l\'État et leurs licences', href: '/federations/', icon: Landmark },
];

/** Lien de méga-menu : même rendu dans les trois menus. */
