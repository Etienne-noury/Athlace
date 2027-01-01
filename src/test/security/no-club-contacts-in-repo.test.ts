// Tests de sécurité permanents (registre d'audit, T17) : le dépôt est public, il ne doit contenir aucun
// e-mail ni téléphone de club (règle d'AGENTS.md ; sur le site, ces contacts sont réservés aux inscrits).
// Ce test lit les scripts SQL et les données du dépôt et échoue s'il y trouve un e-mail ou un numéro de
// téléphone français. Les trois migrations déjà passées avant la règle sont listées à part : leurs contacts
// restent de toute façon dans l'historique git.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const FOLDERS = ['drizzle/migrations', 'docs/sql', 'supabase/migrations', 'src/data'];
const ALREADY_PUBLISHED = new Set([
  'drizzle/migrations/0053_verified_clubs_and_data_quality.sql',
  'drizzle/migrations/0055_recount_federations_part1.sql',
  'drizzle/migrations/0057_recount_federations_part2.sql',
]);
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g;
const PHONE = /(?<![\d.])0[1-9](?:[ .]?\d{2}){4}(?![\d.])/g;
const ALLOWED_EMAIL = /@(athlace\.fr|anthropic\.com|example\.(com|org|fr))$/i;

function files(dir: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(join(ROOT, dir));
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) return files(rel);
    return /\.(sql|ts|json|csv)$/.test(name) ? [rel] : [];
  });
}

describe('sécurité : aucun contact de club dans le dépôt public', () => {
  it('aucun e-mail ni téléphone dans les scripts SQL et les données', () => {
    const found: string[] = [];
    for (const rel of FOLDERS.flatMap(files)) {
      if (ALREADY_PUBLISHED.has(rel)) continue;
      const text = readFileSync(join(ROOT, rel), 'utf8');
      const emails = (text.match(EMAIL) ?? []).filter((e) => !ALLOWED_EMAIL.test(e));
      const phones = text.match(PHONE) ?? [];
      if (emails.length || phones.length) found.push(`${relative(ROOT, join(ROOT, rel))} (${emails.length} e-mails, ${phones.length} téléphones)`);
    }
    expect(found, 'Contacts de clubs dans le dépôt : les charger directement en base (AGENTS.md)').toEqual([]);
  });
});
