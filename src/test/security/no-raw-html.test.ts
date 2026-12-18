// Tests de sécurité permanents (registre d'audit, T12) : aucune donnée venue de la base ne doit
// être injectée comme HTML brut dans la page. Ces tests lisent le code source et échouent si un
// motif dangereux réapparaît (popups de carte en HTML, Leaflet ou MapLibre setHTML, innerHTML, dangerouslySetInnerHTML hors liste blanche).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === 'test' ? [] : sourceFiles(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

const files = sourceFiles(ROOT).map((f) => ({ path: relative(ROOT, f), code: readFileSync(f, 'utf8') }));

describe('Pas de HTML brut construit à partir des données', () => {
  it('les popups et infobulles de carte reçoivent un élément DOM ou du texte, jamais une chaîne HTML', () => {
    const offenders = files.flatMap(({ path, code }) =>
      [...code.matchAll(/\.(bindPopup|bindTooltip|setContent)\(\s*(`|'|")|\.setHTML\(/g)].map(() => path),
    );
    expect(offenders).toEqual([]);
  });

  it("aucune chaîne HTML qui insère un nom, une ville ou un libellé venant des données", () => {
    // Exemple interdit : `<div>${club.name}</div>` passé ensuite à Leaflet ou au DOM.
    const pattern = /`[^`]*<[a-z][^`]*\$\{[^}]*\b(name|city|region|label|title|disciplineName|description)\b[^`]*`/i;
    const offenders = files.filter(({ code }) => pattern.test(code)).map((f) => f.path);
    expect(offenders).toEqual([]);
  });

  it("aucun innerHTML / outerHTML / insertAdjacentHTML dans le code de l'application", () => {
    const offenders = files.filter(({ code }) => /\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML\(/.test(code)).map((f) => f.path);
    expect(offenders).toEqual([]);
  });

  it('dangerouslySetInnerHTML seulement dans les fichiers relus et autorisés', () => {
    const allowed = new Set(['components/ui/chart.tsx', 'components/sports/SportGuide.tsx']);
    const offenders = files
      .filter(({ code }) => code.includes('dangerouslySetInnerHTML'))
      .map((f) => f.path.replace(/\\/g, '/'))
      .filter((p) => !allowed.has(p));
    expect(offenders).toEqual([]);
  });
});
