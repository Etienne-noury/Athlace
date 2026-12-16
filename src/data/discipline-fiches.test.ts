import { describe, expect, it } from 'vitest';
import { DISCIPLINE_FICHES } from '@/data/discipline-fiches';
import { DISCIPLINE_GUIDES } from '@/data/sport-guides';

/** Sports dont toutes les sous-disciplines ont leur fiche complète (lots livrés). */
const SPORTS_COMPLETS = ['rugby', 'handball', 'judo-jujitsu', 'ski', 'danse', 'canoe-kayak', 'tir-a-l-arc', 'basketball', 'boxe-anglaise', 'randonnee-pedestre'];

describe('fiches de sous-discipline', () => {
  it('correspondent à une sous-discipline existante', () => {
    const inconnues = Object.keys(DISCIPLINE_FICHES).filter((id) => !DISCIPLINE_GUIDES[id]);
    expect(inconnues).toEqual([]);
  });

  it('couvrent toutes les sous-disciplines des sports livrés, avec un schéma propre', () => {
    const manquantes = Object.keys(DISCIPLINE_GUIDES)
      .filter((id) => SPORTS_COMPLETS.includes(id.split('--')[0]))
      .filter((id) => !DISCIPLINE_FICHES[id] || DISCIPLINE_GUIDES[id].schema !== id);
    expect(manquantes).toEqual([]);
  });

  it('sont complètes : étapes, matériel, bienfaits, niveaux et sources', () => {
    const incompletes = Object.entries(DISCIPLINE_FICHES)
      .filter(([, f]) =>
        f.jeu.length < 4 || f.toBuy.length < 1 || f.bienfaits.length !== 4 || f.niveaux.length < 2 || f.sources.length < 1
        || (!f.progression.libre && f.progression.marches.length < 1),
      )
      .map(([id]) => id);
    expect(incompletes).toEqual([]);
  });

  it("n'utilisent pas le tiret long", () => {
    expect(JSON.stringify(DISCIPLINE_FICHES)).not.toContain('—');
  });
});
