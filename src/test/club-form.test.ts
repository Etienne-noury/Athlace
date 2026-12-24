import { describe, it, expect } from 'vitest';
import { completionPercent, clubIdentified, COMPLETION_FIELDS, flattenPayload, flattenTeams, missingRequired, newTeam, normalizeTeam, splitDocuments, teamsFromPrefill, upgradePayload } from '@/lib/club-form';

describe('questionnaire club', () => {
  it("la page 1 n'exige que l'identification du club", () => {
    expect(clubIdentified({ club_id: 'x' })).toBe(true);
    expect(clubIdentified({ new_club: { name: 'A', discipline: '', city: 'Nantes' } })).toBe(false);
    expect(clubIdentified({ new_club: { name: 'A', discipline: 'Judo', city: 'Nantes' } })).toBe(true);
  });

  it("liste les champs obligatoires manquants (minimum + l'essentiel)", () => {
    expect(missingRequired({}).map((m) => m.page)).toEqual([1, 1, 2, 2, 3, 5]);
    const t = { ...newTeam(), slots: [{ day: 'Lundi', start_time: '18:00', end_time: '19:30', venue: 'Gymnase' }] };
    expect(missingRequired({
      club_id: 'x', email: 'a@b.fr', description: 'Club', venues: [{ name: 'Gymnase', address: '', is_main: true }], teams: [t], role: 'président',
    })).toEqual([]);
  });

  it('recopie les équipes dans les champs lus par la validation admin', () => {
    const t = { ...newTeam(), name: 'U11', sub_disciplines: ['Futsal', 'Foot à 5'], categories: ['Moins de 12 ans'], level: 'competition' as const, division: 'D2',
      slots: [{ day: 'Mercredi', start_time: '14:00', end_time: '15:30', venue: 'Gymnase' }],
      prices: [{ label: 'Cotisation', amount: '120', period: 'saison' as const, includes_license: true }] };
    const flat = flattenTeams({ teams: [t] });
    expect(flat.schedules).toEqual([{ day: 'Mercredi', start_time: '14:00', end_time: '15:30', category: 'U11 · Moins de 12 ans', level: 'D2', venue: 'Gymnase' }]);
    expect(flat.prices?.[0].label).toBe('U11 · Cotisation');
    expect(flat.sub_disciplines).toEqual(['Futsal', 'Foot à 5']);
    expect(flat.practice_level).toBe('competition');
  });

  it("regroupe les créneaux et tarifs de la fédération dans une première équipe", () => {
    const teams = teamsFromPrefill({ schedules: [{ day: 'Lundi', start_time: '18:00', end_time: '19:00', category: '', level: '', venue: 'Salle A' }] });
    expect(teams).toHaveLength(1);
    expect(teams[0].venues).toEqual(['Salle A']);
    expect(teamsFromPrefill({})).toEqual([]);
  });

  it('la jauge compte aussi les questions du sport', () => {
    expect(completionPercent({})).toBe(0);
    const total = COMPLETION_FIELDS.length + 1 + 2;
    expect(completionPercent({ club_id: 'x', sport_answers: { a: true } }, ['a', 'b'])).toBe(Math.round((2 / total) * 100));
  });
});

describe('flattenPayload : champs visibles sur la fiche publique', () => {
  it('garde toutes les vidéos, range X dans twitter_url et Strava dans other_links', () => {
    const out = flattenPayload({
      video_urls: [' https://youtu.be/a ', '', 'https://youtu.be/b'],
      socials: [
        { network: 'X (Twitter)', url: 'https://x.com/club' },
        { network: 'Strava', url: 'https://strava.com/clubs/1' },
        { network: 'Instagram', url: '' },
      ],
    });
    expect(out.video_urls).toEqual(['https://youtu.be/a', 'https://youtu.be/b']);
    expect(out.video_url).toBe('https://youtu.be/a');
    expect(out.twitter_url).toBe('https://x.com/club');
    expect(out.other_links).toEqual([{ network: 'Strava', url: 'https://strava.com/clubs/1' }]);
  });
});

describe('équipements par lieu de pratique', () => {
  const lieu = (name: string, amenities?: string[]) => ({ name, address: '', is_main: false, amenities });
  it('réunit les équipements des lieux pour la fiche du club, sans les dupliquer à la réouverture', () => {
    const flat = flattenPayload({ venues: [lieu('Base', ['Vestiaires']), lieu('Piscine', ['Douches', 'Vestiaires'])], amenities: ['Parking'] });
    expect(flat.amenities).toEqual(['Parking', 'Vestiaires', 'Douches']);
    expect(upgradePayload(flat).amenities).toEqual(['Parking']);
  });
  it('un club à lieu unique retrouve ses équipements dans ce lieu', () => {
    const p = upgradePayload({ venues: [lieu('Base')], amenities: ['Parking'] });
    expect(p.venues?.[0].amenities).toEqual(['Parking']);
    expect(p.amenities).toEqual([]);
  });
});

it("garde la sous-discipline des équipes enregistrées avec l'ancien choix unique", () => {
  const t = normalizeTeam({ id: 'a', sub_discipline: 'Slalom' });
  expect(t.sub_disciplines).toEqual(['Slalom']);
  expect('sub_discipline' in t).toBe(false);
});

it("sépare les pièces de l'inscription et celles de la séance d'essai", () => {
  const flat = flattenPayload({ trial: true, documents_list: ['Photo'], trial_documents_list: ['Savoir nager'] });
  expect(splitDocuments(flat.documents!)).toEqual({ signup: ['Photo'], trial: ['Savoir nager'] });
  expect(flattenPayload({ trial: false, documents_list: ['Photo'], trial_documents_list: ['Savoir nager'] }).documents).toBe('Photo');
});
