/**
 * Bloc « Progresser » des fiches sport : quelles compétitions de SPORT_GUIDES[id].competitions
 * forment les marches (de la base au sommet) et lesquelles se jouent à côté (coupes, circuits
 * féminins, formats parallèles…). Indices dans `competitions`. Sport absent : toutes les entrées
 * sont des marches, dans l'ordre. `libre` : pratique sans compétition, on n'affiche pas d'escalier.
 * sport-progression.test.ts vérifie que chaque compétition est utilisée une fois et une seule.
 */
export interface Progression { marches: number[]; aCote?: number[]; libre?: boolean }

export const PROGRESSION: Record<string, Progression> = {
  football: { marches: [0, 1, 2, 3], aCote: [4, 5] },
  'football-americain': { marches: [0, 2], aCote: [1] },
  rugby: { marches: [0, 1], aCote: [2, 3] },
  'rugby-a-xiii': { marches: [0, 2], aCote: [1] },
  basketball: { marches: [0, 1], aCote: [2, 3] },
  handball: { marches: [0, 1], aCote: [2] },
  volley: { marches: [0, 1], aCote: [2] },
  'hockey-sur-gazon': { marches: [0, 2], aCote: [1] },
  'hockey-sur-glace': { marches: [0, 1], aCote: [2] },
  'baseball-softball': { marches: [0, 2], aCote: [1] },
  'ultimate-et-disc': { marches: [0, 2], aCote: [1] },
  tennis: { marches: [0, 2], aCote: [1] },
  badminton: { marches: [0, 2], aCote: [1] },
  'tennis-de-table': { marches: [0, 2], aCote: [1] },
  'plongee-et-sports-sous-marins': { marches: [], aCote: [0, 1] },
  voile: { marches: [0, 2], aCote: [1] },
  aviron: { marches: [0, 2], aCote: [1] },
  karate: { marches: [0, 2], aCote: [1] },
  aikido: { marches: [], aCote: [0], libre: true },
  'boxe-anglaise': { marches: [0, 1], aCote: [2] },
  athletisme: { marches: [0, 1, 3], aCote: [2] },
  'randonnee-pedestre': { marches: [], aCote: [0, 1, 2], libre: true },
  'alpinisme-et-montagne': { marches: [], aCote: [0, 1], libre: true },
  speleologie: { marches: [], aCote: [0], libre: true },
  cyclotourisme: { marches: [], aCote: [0], libre: true },
  'sports-de-glace': { marches: [0, 2], aCote: [1] },
  'roller-et-skateboard': { marches: [0, 2], aCote: [1] },
  echecs: { marches: [0, 2], aCote: [1] },
  'longue-paume': { marches: [1, 0] },
  'course-camarguaise': { marches: [0], aCote: [1] },
  'course-landaise': { marches: [0], aCote: [1] },
};

/** Marches et compétitions « à côté » d'un sport, en texte. */
export function getProgression(id: string, competitions: string[]) {
  const p = PROGRESSION[id] ?? { marches: competitions.map((_, i) => i) };
  return {
    marches: p.marches.map((i) => competitions[i]),
    aCote: (p.aCote ?? []).map((i) => competitions[i]),
    libre: !!p.libre,
  };
}
