// Tests de sécurité permanents (registre d'audit, T16) : les vues du schéma public restent en lecture seule.
// Dans Supabase, une vue créée dans public reçoit par défaut INSERT, UPDATE et DELETE pour anon et
// authenticated ; si elle appartient à postgres, un visiteur peut alors écrire dans la table qu'elle lit en
// passant outre la RLS (failles du 06/11/2026 et du 01/01/2027). Ce test lit tous les scripts SQL
// (drizzle/migrations et docs/sql, dans l'ordre de leur numéro) et échoue si une vue publique est créée
// sans qu'un REVOKE vienne ensuite lui retirer ces droits.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const FOLDERS = [join(ROOT, 'drizzle', 'migrations'), join(ROOT, 'docs', 'sql')];

function sqlFilesInOrder(): string[] {
  return FOLDERS.flatMap((dir) => {
    try {
      return readdirSync(dir).filter((f) => /^\d+.*\.sql$/.test(f)).map((f) => join(dir, f));
    } catch {
      return [];
    }
  }).sort((a, b) => parseInt(a.split(/[\\/]/).pop()!, 10) - parseInt(b.split(/[\\/]/).pop()!, 10));
}

describe('sécurité : vues publiques en lecture seule', () => {
  it('chaque vue publique créée est suivie d\u2019un REVOKE de ses droits d\u2019écriture', () => {
    // Pour chaque vue : le rang du dernier script qui la crée (CREATE VIEW sans OR REPLACE, droits remis à zéro)
    // et celui du dernier script qui lui retire les droits.
    const lastCreate = new Map<string, number>();
    const lastRevoke = new Map<string, number>();
    sqlFilesInOrder().forEach((file, rank) => {
      const sql = readFileSync(file, 'utf8');
      for (const m of sql.matchAll(/CREATE\s+(?:OR\s+REPLACE\s+)?VIEW\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?"?(\w+)"?/gi)) {
        const replace = /OR\s+REPLACE/i.test(m[0]);
        if (!replace || !lastCreate.has(m[1].toLowerCase())) lastCreate.set(m[1].toLowerCase(), rank);
      }
      for (const m of sql.matchAll(/REVOKE\s+(?:ALL(?:\s+PRIVILEGES)?|[A-Z ,]*\bINSERT\b[A-Z ,]*)\s+ON\s+(?:TABLE\s+)?(?:public\.)?"?(\w+)"?\s+FROM[^;]*\banon\b/gi)) {
        lastRevoke.set(m[1].toLowerCase(), rank);
      }
    });
    const unprotected = [...lastCreate.entries()]
      .filter(([view, rank]) => (lastRevoke.get(view) ?? -1) < rank)
      .map(([view]) => view);
    expect(unprotected, 'Vue publique sans REVOKE après sa création : voir AGENTS.md').toEqual([]);
  });
});
