// Tests de sécurité permanents (registre d'audit, T15) : revendication de club.
// Ils lisent la dernière migration qui définit chaque fonction et le code de l'écran admin, et échouent si
// une protection de l'audit du 25/12/2026 disparaît (n° d'affiliation lisible, validation sans verrou de
// relecture, effacement des lieux, créneaux et tarifs par une liste vide).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const MIGRATIONS = join(ROOT, 'drizzle', 'migrations');

/** Texte de la dernière définition d'une fonction SQL dans les migrations (ordre des numéros). */
function lastDefinition(fn: string): string {
  const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
  let found = '';
  for (const file of files) {
    const sql = readFileSync(join(MIGRATIONS, file), 'utf8');
    const re = new RegExp(`CREATE (?:OR REPLACE )?FUNCTION public\\.${fn}\\(([\\s\\S]*?)\\$(\\w*)\\$([\\s\\S]*?)\\$\\2\\$`, 'g');
    for (const m of sql.matchAll(re)) found = m[0];
  }
  return found;
}

describe('sécurité : revendication de club', () => {
  it("get_club_for_claim ne renvoie pas le n° d'affiliation (il sert de vérification)", () => {
    const def = lastDefinition('get_club_for_claim');
    expect(def).not.toBe('');
    expect(def).toMatch(/-\s*'affiliation_number'/);
  });

  it('approve_submission refuse une fiche modifiée depuis la relecture', () => {
    const def = lastDefinition('approve_submission');
    expect(def).toMatch(/expected_payload jsonb/);
    expect(def).toMatch(/IS DISTINCT FROM expected_payload/);
  });

  it("approve_submission n'efface rien quand une liste est vide", () => {
    const def = lastDefinition('approve_submission');
    for (const key of ['venues', 'schedules', 'prices']) {
      expect(def).toContain(`jsonb_array_length(p -> '${key}') > 0`);
    }
  });

  it("l'écran admin envoie la fiche relue au moment de valider", () => {
    const code = readFileSync(join(ROOT, 'src', 'components', 'admin', 'ClubSubmissionsAdmin.tsx'), 'utf8');
    expect(code).toMatch(/rpc\('approve_submission',\s*\{\s*submission_id:\s*sub\.id,\s*expected_payload:/);
  });
});
