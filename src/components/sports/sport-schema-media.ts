/**
 * Schémas des fiches sport : src/assets/sport-schemas/<clé>.svg, ou <clé>.webp pour un schéma en image
 * (titre et légende dans src/data/sport-schemas.ts). Module importé uniquement par SportGuide, chargé à la demande :
 * les quelque 170 SVG restent ainsi hors du bundle principal du site.
 */
import { SPORT_SCHEMA_TEXTS } from '@/data/sport-schemas';

const schemaFiles = import.meta.glob('/src/assets/sport-schemas/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

/**
 * Les fichiers SVG gardent les vraies couleurs de la charte (lisibles dans n'importe quel éditeur).
 * À l'affichage, on les remplace par les variables CSS de src/index.css.
 */
const BRAND_COLORS: Record<string, string> = {
  '#415caf': 'hsl(var(--bleu-athlace))',
  '#0f172a': 'hsl(var(--nuit))',
  '#f2efe6': 'hsl(var(--creme))',
  '#d5de5b': 'hsl(var(--lime))',
  '#ffffff': 'hsl(var(--blanc))',
  '#fff': 'hsl(var(--blanc))',
  '#34498c': 'color-mix(in srgb, hsl(var(--bleu-athlace)) 78%, hsl(var(--nuit)))',
  '#8fa2dc': 'color-mix(in srgb, hsl(var(--bleu-athlace)) 55%, hsl(var(--blanc)))',
};
const brand = (hex: string) => BRAND_COLORS[hex.toLowerCase()];

function toBrandColors(svg: string): string {
  return svg
    .replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '')
    .replace(/<([a-zA-Z][\w:-]*)(\s[^<>]*?)?(\/?)>/g, (tag, name: string, attrs = '', selfClose: string) => {
      const style: string[] = [];
      let rest = attrs.replace(/\s(fill|stroke|stop-color)="(#[0-9a-fA-F]{3,6})"/g, (m: string, prop: string, hex: string) => {
        const v = brand(hex);
        if (!v) return m;
        style.push(`${prop}:${v}`);
        return '';
      });
      rest = rest.replace(/\sstyle="([^"]*)"/, (_m: string, css: string) => {
        style.unshift(css.replace(/#[0-9a-fA-F]{3,6}\b/g, (hex) => brand(hex) ?? hex).replace(/;\s*$/, ''));
        return '';
      });
      return style.length ? `<${name}${rest} style="${style.join(';')}"${selfClose}>` : tag;
    });
}

/** Schéma vectoriel (`svg`, injecté en ligne) ou image (`src`, fichier .webp/.png/.jpg du même dossier). */
export interface SportSchema { cap: string; legend: string[]; svg?: string; src?: string }

/** Schémas livrés en image (PNG validés de la bibliothèque, convertis en WebP). Prioritaires sur un SVG de même clé. */
const schemaImages = import.meta.glob('/src/assets/sport-schemas/*.{webp,png,jpg,jpeg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const SCHEMAS: Record<string, SportSchema> = {};
for (const [path, raw] of Object.entries(schemaFiles)) {
  const key = path.split('/').pop()!.replace(/\.svg$/, '');
  const text = SPORT_SCHEMA_TEXTS[key];
  if (!text) continue;
  const svg = toBrandColors(raw)
    .replace(/<title>[\s\S]*?<\/title>|<desc>[\s\S]*?<\/desc>/g, '')
    .replace(/<svg\b([^>]*?)\srole="[^"]*"/, '<svg$1')
    .replace(/<svg\b/, `<svg role="img" aria-label="${text.cap.replace(/"/g, '&quot;')}"`);
  SCHEMAS[key] = { ...text, svg };
}
for (const [path, src] of Object.entries(schemaImages)) {
  const key = path.split('/').pop()!.replace(/\.\w+$/, '');
  const text = SPORT_SCHEMA_TEXTS[key];
  if (text) SCHEMAS[key] = { ...text, src };
}

export function getSportSchema(key: string | null): SportSchema | undefined {
  return key ? SCHEMAS[key] : undefined;
}

/** Pour les tests : les schémas trouvés dans le dépôt. */
export const __schemas = { keys: Object.keys(SCHEMAS) };
