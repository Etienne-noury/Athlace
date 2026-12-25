// Fiche club : petites fonctions de mise en forme (jours, heures, dates, listes, disponibilité).

export const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

export function normDay(d: string | null): string {
  return (d ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

export function hm(t: string | null): string {
  return t ? t.slice(0, 5) : '';
}

export function formatDate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function has(arr: string[] | null | undefined): arr is string[] {
  return !!arr && arr.filter(Boolean).length > 0;
}

export function availability(notes: string | null): 'full' | 'open' | null {
  if (!notes) return null;
  const n = notes.toLowerCase();
  if (/complet/.test(n)) return 'full';
  if (/places?\s+disponibles?/.test(n)) return 'open';
  return null;
}
