// Lecture des fichiers d'import de l'admin (RNA/WALDEC, équipements sportifs) et conversion en lignes de base.
import Papa from "papaparse";
import { resolveWaldec, WALDEC_NON_CLUB_CODES } from "@/lib/waldec-map";

export const SOURCE_URL =
  "https://www.data.gouv.fr/fr/datasets/repertoire-national-des-associations/";
export const NOT_DISSOLVED = "0001-01-01";
export const NA = { sigle: "N/A", discipline: "N/A" };

/** Code WALDEC "011XXX" à partir d'objet_social1/2, ou null si association non sportive. */
export function extractWaldecSport(row: Record<string, string>): string | null {
  for (const code of [row.objet_social1, row.objet_social2]) {
    const trimmed = (code || "").trim();
    if (trimmed.startsWith("011") && trimmed.length >= 6) return trimmed.slice(0, 6);
  }
  return null;
}

export function isSport(row: Record<string, string>): boolean {
  // Association active et non dissoute uniquement
  if (row.position !== "A" || row.date_disso !== NOT_DISSOLVED) return false;
  const waldecCode = extractWaldecSport(row);
  if (!waldecCode || WALDEC_NON_CLUB_CODES.has(waldecCode)) return false;
  return true;
}

export const mapRow = (row: Record<string, string>) => {
  const address = [
    row.adrs_numvoie,
    row.adrs_typevoie,
    row.adrs_libvoie,
  ].filter((p) => p && p.trim()).join(' ').trim();

  const waldecCode = extractWaldecSport(row) || '';
  const resolved = resolveWaldec(waldecCode, row.titre || '', row.objet || '') ?? NA;

  return {
    federation_code: resolved.sigle,
    external_id: row.id || null,
    name: row.titre || 'Sans nom',
    description: row.objet || null,
    discipline: resolved.discipline,
    address: address || null,
    complement: row.adrs_complement || null,
    distrib: row.adrs_distrib || null,
    postal_code: row.adrs_codepostal || null,
    city: row.adrs_libcommune || null,
    region: null,
    latitude: null,
    longitude: null,
    phone: null,
    email: null,
    website: row.siteweb || null,
    date_creation: row['date_creat'] || row['date_creat '] || row[' date_creat'] || null,
    source_url: SOURCE_URL,
  };
};

export const BATCH_SIZE = 200;

export const parseFile = (file: File): Promise<Record<string, string>[]> =>
  new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      delimiter: ";",
      skipEmptyLines: true,
      complete: (result) => {
        resolve(result.data);
      },
      error: reject,
    });
  });

export const parseTabFile = (file: File): Promise<Record<string, string>[]> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      Papa.parse<Record<string, string>>(content, {
        header: true,
        delimiter: ';',
        skipEmptyLines: true,
        complete: (result) => {
          resolve(result.data);
        },
        error: reject,
      });
    };
    reader.readAsText(file, 'UTF-8');
  });

export const normalizeKey = (k: string) =>
  k
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const pick = (row: Record<string, string>, label: string): string => {
  const target = normalizeKey(label);
  for (const [k, v] of Object.entries(row)) {
    if (normalizeKey(k) === target) return (v ?? "").trim();
  }
  return "";
};

export const toNum = (v: string): number | null => {
  if (!v) return null;
  const n = parseFloat(v.replace(",", "."));
  return isNaN(n) ? null : n;
};

export const mapEquipementRow = (row: Record<string, string>) => ({
  external_id: pick(row, "Numéro de l'équipement sportif") || null,
  nom_installation: pick(row, "Nom de l'installation sportive") || null,
  adresse: pick(row, "Adresse") || null,
  postal_code: pick(row, "Code Postal") || null,
  city: pick(row, "Commune nom") || null,
  departement: pick(row, "Département Nom") || null,
  region: pick(row, "Région Nom") || null,
  latitude: toNum(pick(row, "Latitude")),
  longitude: toNum(pick(row, "Longitude")),
  type_equipement: pick(row, "Type d'équipement sportif") || null,
  famille_equipement: pick(row, "Famille d'équipement sportif") || null,
  activites: pick(row, "Activités") || null,
  website: pick(row, "Adresse internet de l'équipement") || null,
  acces_libre: pick(row, "Equipement d'accès libre").toLowerCase() === "true",
});
