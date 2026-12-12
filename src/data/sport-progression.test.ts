import { describe, expect, it } from 'vitest';
import { SPORT_GUIDES } from './sport-guides';
import { PROGRESSION } from './sport-progression';

describe('sport-progression', () => {
  it('ne vise que des sports qui ont une fiche', () => {
    for (const id of Object.keys(PROGRESSION)) expect(SPORT_GUIDES[id], id).toBeDefined();
  });
  it('utilise chaque compétition une fois et une seule', () => {
    for (const [id, p] of Object.entries(PROGRESSION)) {
      const used = [...p.marches, ...(p.aCote ?? [])].sort((a, b) => a - b);
      expect(used, id).toEqual(SPORT_GUIDES[id].competitions.map((_, i) => i));
    }
  });
});
