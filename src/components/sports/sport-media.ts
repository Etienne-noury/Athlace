/**
 * Photos et schémas des fiches sport, lus directement dans le dépôt au moment du build.
 *
 * - Photos : src/assets/sport-photos/<id>/<emplacement>.<jpg|jpeg|png|webp|avif>
 *   <id> = id du sport (ex. « rugby ») ou de la discipline (ex. « rugby--competition-a-xv »).
 * - Schémas : voir sport-schema-media.ts (chargé seulement avec la fiche, pour ne pas alourdir les autres pages).
 *
 * Ajouter ou remplacer un fichier suffit : aucun code à toucher. Mode d'emploi : docs/PHOTOS-ET-SCHEMAS.md
 */

/** Emplacements photo d'une fiche sport, dans l'ordre d'affichage. */
export const SPORT_PHOTO_SLOTS = ['principe', 'galerie-1', 'galerie-2', 'galerie-3', 'materiel'] as const;
/** Emplacements photo d'une fiche discipline. */
export const DISCIPLINE_PHOTO_SLOTS = ['principe'] as const;
export type PhotoSlot = (typeof SPORT_PHOTO_SLOTS)[number];

/** Sujet de chaque emplacement : sert de texte alternatif et de consigne de prise de vue. */
export const PHOTO_SLOT_SUBJECT: Record<PhotoSlot, string> = {
  principe: 'une situation de jeu typique',
  'galerie-1': "une séance d'entraînement",
  'galerie-2': 'un moment de compétition',
  'galerie-3': 'la vie du club',
  materiel: 'le matériel et la tenue',
};

export const PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];

const photoFiles = import.meta.glob('/src/assets/sport-photos/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const PHOTOS: Record<string, string> = {};
for (const [path, url] of Object.entries(photoFiles)) {
  const m = path.match(/\/sport-photos\/([^/]+)\/([^/.]+)\.[a-z]+$/i);
  if (m) PHOTOS[`${m[1]}/${m[2].toLowerCase()}`] = url;
}

/** URL de la photo déposée pour cet emplacement, ou undefined (le cadre décoratif s'affiche alors). */
export function getSportPhoto(id: string, slot: PhotoSlot): string | undefined {
  return PHOTOS[`${id}/${slot}`];
}

/** Pour les tests : ce que le build a trouvé dans le dépôt. */
export const __media = { photoPaths: Object.keys(photoFiles) };
