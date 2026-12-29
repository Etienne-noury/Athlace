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

/** Texte de tarifs publié par la fédération (« Adultes : 137 € ; Jeunes : 87 € ») en lignes, sans rien changer au contenu. */
export function splitPriceInfo(text: string | null | undefined): { label: string; price: string | null }[] {
  return (text ?? '')
    .split(/\s*(?:;|\n)\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (/^\d[\d\s.,]*\s*€$/.test(part)) return { label: 'Tarif', price: part };
      const m = part.match(/^(.+?)\s*:\s*(\d[\d\s.,]*\s*€)$/);
      return m ? { label: m[1], price: m[2] } : { label: part, price: null };
    });
}

/** 0612345678 devient 06 12 34 56 78 ; les autres formats restent tels quels. */
export const formatPhone = (phone: string) => (/^0\d{9}$/.test(phone) ? phone.replace(/(\d{2})(?=\d)/g, '$1 ') : phone);
export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;

/** « de judo », « d’escrime ». */
export const ofSport = (name: string) => `${/^[aeiouyhàâéèêîôû]/i.test(name) ? 'd’' : 'de '}${name.toLowerCase()}`;
