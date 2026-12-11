// Tests de sécurité permanents (registre d'audit, T13) : personne ne doit pouvoir « devenir admin ».
// Ils lisent le code source et échouent si une fonction serveur n'est pas classée (admin ou publique),
// si une fonction admin oublie requireAdmin, ou si le site essaie d'écrire dans user_roles.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const FUNCTIONS_DIR = join(ROOT, 'supabase', 'functions');

/** Fonctions edge réservées aux admins : elles doivent toutes appeler requireAdmin (supabase/functions/_shared/require-admin.ts). */
const ADMIN_FUNCTIONS = [
  'admin-bulk-upsert',
  'check-club-positions',
  'enrich-from-es',
  'geocode-clubs',
  'import-clubs',
  'import-equipements',
  'import-rna',
  'suggest-federation',
];

/** Fonctions edge ouvertes sans rôle admin, avec la raison. Toute nouvelle fonction doit être ajoutée ici ou dans ADMIN_FUNCTIONS. */
const NON_ADMIN_FUNCTIONS: Record<string, string> = {
  'auth-email-hook': 'appelée par Supabase Auth, signature du hook vérifiée',
  'club-appointment': 'formulaire public de rendez-vous, validé et limité',
  'delete-account': "supprime uniquement le compte de l'utilisateur connecté",
  'get-google-places': 'JWT exigé (verify_jwt = true)',
  'preview-transactional-email': 'protégée par LOVABLE_API_KEY',
};

/** Seules ces fonctions peuvent désactiver la vérification du JWT dans supabase/config.toml. */
const VERIFY_JWT_FALSE_ALLOWED = ['auth-email-hook', 'club-appointment', 'preview-transactional-email'];

function edgeFunctions(): string[] {
  return readdirSync(FUNCTIONS_DIR).filter(
    (name) => !name.startsWith('_') && statSync(join(FUNCTIONS_DIR, name)).isDirectory(),
  );
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

describe('sécurité : rôle admin', () => {
  it('chaque fonction edge est classée admin ou publique', () => {
    const unclassified = edgeFunctions().filter(
      (name) => !ADMIN_FUNCTIONS.includes(name) && !(name in NON_ADMIN_FUNCTIONS),
    );
    expect(unclassified, 'Nouvelle fonction edge : la classer dans ADMIN_FUNCTIONS ou NON_ADMIN_FUNCTIONS').toEqual([]);
  });

  it('chaque fonction edge admin appelle requireAdmin', () => {
    const missing = ADMIN_FUNCTIONS.filter((name) => {
      const file = join(FUNCTIONS_DIR, name, 'index.ts');
      return !existsSync(file) || !/\brequireAdmin\s*\(/.test(readFileSync(file, 'utf8'));
    });
    expect(missing).toEqual([]);
  });

  it('seules les fonctions prévues désactivent la vérification du JWT', () => {
    const config = readFileSync(join(ROOT, 'supabase', 'config.toml'), 'utf8');
    const disabled = [...config.matchAll(/\[functions\.([\w-]+)\][^[]*?verify_jwt\s*=\s*false/g)].map((m) => m[1]);
    expect(disabled.filter((name) => !VERIFY_JWT_FALSE_ALLOWED.includes(name))).toEqual([]);
  });

  it("le site n'écrit jamais dans user_roles (lecture seule côté navigateur)", () => {
    const offenders = sourceFiles(join(ROOT, 'src'))
      .filter((file) => !file.includes(join('src', 'test')))
      .filter((file) =>
        /from\(\s*['"]user_roles['"]\s*\)[\s\S]{0,80}?\.(insert|upsert|update|delete)\s*\(/.test(readFileSync(file, 'utf8')),
      )
      .map((file) => relative(ROOT, file));
    expect(offenders).toEqual([]);
  });
});
