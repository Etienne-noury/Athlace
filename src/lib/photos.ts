import { getSportPhoto, type PhotoSlot } from '@/components/sports/sport-media';
import { PHOTO_CREDITS, type PhotoCredit } from '@/data/photo-credits';
import { slugify } from '@/lib/geo';

export interface Photo { src: string; credit?: PhotoCredit; sourceUrl?: string }

/** Ordre de préférence : photos d'ambiance d'abord, schéma de principe en dernier. */
const COVER_SLOTS: PhotoSlot[] = ['galerie-1', 'galerie-2', 'galerie-3', 'principe', 'materiel'];

/**
 * Photo d'illustration d'un sport (dossier src/assets/sport-photos).
 * Préfère une photo sans crédit obligatoire ; sinon renvoie le crédit à afficher.
 */
export function sportCover(id?: string | null): Photo | undefined {
  if (!id) return undefined;
  const ids = [id, id.split('--')[0]];
  for (const sid of ids) {
    const found = COVER_SLOTS.map((slot) => ({ slot, src: getSportPhoto(sid, slot) })).filter((p) => p.src);
    const free = found.find((p) => !PHOTO_CREDITS[`${sid}/${p.slot}`]);
    const pick = free ?? found[0];
    if (pick?.src) return { src: pick.src, credit: PHOTO_CREDITS[`${sid}/${pick.slot}`] };
  }
  return undefined;
}

/** Plusieurs photos libres d'un même sport (pour les galeries d'illustration). */
export function sportPhotos(id?: string | null, max = 3): Photo[] {
  if (!id) return [];
  const sid = getSportPhoto(id, 'galerie-1') || getSportPhoto(id, 'principe') ? id : id.split('--')[0];
  return COVER_SLOTS.filter((slot) => !PHOTO_CREDITS[`${sid}/${slot}`])
    .map((slot) => getSportPhoto(sid, slot))
    .filter((src): src is string => !!src)
    .slice(0, max)
    .map((src) => ({ src }));
}

const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

/** Photos de villes (Unsplash, licence libre sans attribution). Page source gardée pour traçabilité. */
const CITY_PHOTOS: Record<string, { id: string; page: string }> = {
  paris: { id: '1547566420-c0036b49cb8d', page: 'https://unsplash.com/photos/eiffel-tower-paris-france-oVxTjDzOxJk' },
  lyon: { id: '1602087594298-706ccc894bfd', page: 'https://unsplash.com/s/photos/lyon' },
  marseille: { id: '1566838217578-1903568a76d9', page: 'https://unsplash.com/s/photos/marseille' },
  bordeaux: { id: '1493564738392-d148cfbd6eda', page: 'https://unsplash.com/s/photos/bordeaux' },
  nantes: { id: '1544013592-1c2496aa255e', page: 'https://unsplash.com/s/photos/nantes' },
  toulouse: { id: '1628412813537-16d4334c0029', page: 'https://unsplash.com/s/photos/toulouse' },
  lille: { id: '1608651422537-da1f24fdc6fe', page: 'https://unsplash.com/s/photos/lille' },
};

/** Gradins / terrain : photo neutre quand on n'a ni ville ni sport. */
export const GENERIC_PHOTO: Photo = {
  src: unsplash('1532890198585-20730fc10d27'),
  sourceUrl: 'https://unsplash.com/s/photos/stadium',
};

export function placePhoto(name?: string | null): Photo | undefined {
  if (!name) return undefined;
  const key = slugify(name).split('-')[0];
  const hit = CITY_PHOTOS[slugify(name)] ?? CITY_PHOTOS[key];
  return hit ? { src: unsplash(hit.id), sourceUrl: hit.page } : undefined;
}

// Photos de personnes déposées dans src/assets/people (voir LISEZMOI.md) ; repli sur une photo de sport.
const PEOPLE = import.meta.glob('../assets/people/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' }) as Record<string, string>;
const PEOPLE_FALLBACK: Record<'sportif' | 'asso' | 'connexion', string> = { sportif: 'football', asso: 'basketball', connexion: 'football' };

export function peoplePhoto(name: 'sportif' | 'asso' | 'connexion'): Photo | undefined {
  const hit = Object.entries(PEOPLE).find(([path]) => path.split('/').pop()?.startsWith(`${name}.`));
  return hit ? { src: hit[1] } : sportCover(PEOPLE_FALLBACK[name]);
}
