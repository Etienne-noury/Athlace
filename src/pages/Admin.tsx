import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Papa from "papaparse";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { WaitlistAdmin } from "@/components/admin/WaitlistAdmin";
import { SportQuestionsAdmin } from "@/components/admin/SportQuestionsAdmin";
import { ClubSubmissionsAdmin } from "@/components/admin/ClubSubmissionsAdmin";
import { EventsAdmin } from "@/components/admin/EventsAdmin";
import { ScrapingAdmin } from "@/components/admin/ScrapingAdmin";
import { Link, useSearchParams } from "react-router-dom";
import { BarChart3, CalendarDays, ClipboardCheck, Database, Flag, HelpCircle, LayoutDashboard, Menu, X } from "lucide-react";
import { AdminOverview, type AdminSection } from "@/components/admin/AdminOverview";
import { FederationsBoard } from "@/components/admin/FederationsBoard";
import { useAdminFederations } from "@/hooks/useAdminFederations";
import { cn } from "@/lib/utils";
import { resolveWaldec, WALDEC_NON_CLUB_CODES } from "@/lib/waldec-map";

const SOURCE_URL =
  "https://www.data.gouv.fr/fr/datasets/repertoire-national-des-associations/";
const NOT_DISSOLVED = "0001-01-01";
const NA = { sigle: "N/A", discipline: "N/A" };

/** Code WALDEC "011XXX" à partir d'objet_social1/2, ou null si association non sportive. */
function extractWaldecSport(row: Record<string, string>): string | null {
  for (const code of [row.objet_social1, row.objet_social2]) {
    const trimmed = (code || "").trim();
    if (trimmed.startsWith("011") && trimmed.length >= 6) return trimmed.slice(0, 6);
  }
  return null;
}

function isSport(row: Record<string, string>): boolean {
  // Association active et non dissoute uniquement
  if (row.position !== "A" || row.date_disso !== NOT_DISSOLVED) return false;
  const waldecCode = extractWaldecSport(row);
  if (!waldecCode || WALDEC_NON_CLUB_CODES.has(waldecCode)) return false;
  return true;
}

const mapRow = (row: Record<string, string>) => {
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

const BATCH_SIZE = 200;

const parseFile = (file: File): Promise<Record<string, string>[]> =>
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

const parseTabFile = (file: File): Promise<Record<string, string>[]> =>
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

const normalizeKey = (k: string) =>
  k
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const pick = (row: Record<string, string>, label: string): string => {
  const target = normalizeKey(label);
  for (const [k, v] of Object.entries(row)) {
    if (normalizeKey(k) === target) return (v ?? "").trim();
  }
  return "";
};

const toNum = (v: string): number | null => {
  if (!v) return null;
  const n = parseFloat(v.replace(",", "."));
  return isNaN(n) ? null : n;
};

const mapEquipementRow = (row: Record<string, string>) => ({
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


export default function Admin() {
  const [files, setFiles] = useState<File[]>([]);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>("");
  const [result, setResult] = useState<{
    imported: number;
    errors: number;
    filtered: number;
    lastError: string;
  } | null>(null);
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeResult, setGeocodeResult] = useState<string>("");
  const [suggesting, setSuggesting] = useState(false);
  const [suggestResult, setSuggestResult] = useState<string>("");
  const [enriching, setEnriching] = useState(false);
  const [enrichResult, setEnrichResult] = useState<string>("");

  const [esFiles, setEsFiles] = useState<File[]>([]);
  const [esRunning, setEsRunning] = useState(false);
  const [esProgress, setEsProgress] = useState(0);
  const [esStatus, setEsStatus] = useState("");
  const [esResult, setEsResult] = useState<{ upserted: number; errors: number; lastError: string } | null>(null);

  const [clFiles, setClFiles] = useState<File[]>([]);
  const [clRunning, setClRunning] = useState(false);
  const [clProgress, setClProgress] = useState(0);
  const [clStatus, setClStatus] = useState("");
  const [clResult, setClResult] = useState<{ upserted: number; errors: number; lastError: string; ignored: string[]; venues: number; schedules: number; jsonErrors: number } | null>(null);

  const queryClient = useQueryClient();

  // Suivi en direct : toutes les données de la page sont relues toutes les 30 s (et au retour sur l'onglet).
  const [lastRefresh, setLastRefresh] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ refetchType: "active" });
      setLastRefresh(new Date());
    };
    const timer = window.setInterval(() => { if (!document.hidden) refresh(); }, 30_000);
    const onVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [queryClient]);

  // Compteurs en direct, lus depuis la vue publique des clubs (miroir de la table clubs).
  const { data: stats } = useQuery({
    queryKey: ["admin-clubs-stats"],
    queryFn: async () => {
      const { count: total } = await supabase
        .from("clubs_public")
        .select("id", { count: "exact", head: true });
      const { count: withoutCoords } = await supabase
        .from("clubs_public")
        .select("id", { count: "exact", head: true })
        .is("latitude", null);

      const codes = new Set<string>();
      let from = 0;
      for (;;) {
        const { data, error } = await supabase
          .from("clubs_public")
          .select("federation_code")
          .range(from, from + 999);
        if (error || !data || data.length === 0) break;
        data.forEach((r) => {
          if (r.federation_code) codes.add(r.federation_code);
        });
        if (data.length < 1000) break;
        from += 1000;
      }
      return { total: total ?? 0, withoutCoords: withoutCoords ?? 0, federations: codes.size };
    },
  });

  const refreshStats = () => queryClient.invalidateQueries({ queryKey: ["admin-clubs-stats"] });


  const runEnrichFromEs = async () => {
    setEnriching(true);
    let gps = 0;
    let disc = 0;
    let equip = 0;

    for (let i = 0; i < 200; i++) {
      const { data, error } = await supabase.functions.invoke("enrich-from-es", {
        body: { batchSize: 500 },
      });
      if (error || !data || data.error) {
        setEnrichResult(`Erreur: ${error?.message || data?.error || "inconnue"}`);
        break;
      }

      gps += data.gps || 0;
      disc += data.disciplines || 0;
      equip += data.equipements || 0;
      setEnrichResult(`GPS : ${gps} - Disciplines : ${disc} - Équipements : ${equip}`);

      if (!data.updated) {
        setEnrichResult(`Terminé - GPS : ${gps}, Disciplines : ${disc}, Équipements : ${equip}`);
        break;
      }
      await new Promise((r) => setTimeout(r, 300));
    }

    setEnriching(false);
  };

  const runSuggestFederation = async () => {

    setSuggesting(true);
    let totalUpdated = 0;
    let totalSkipped = 0;
    let offset = 0;

    while (true) {
      const { data, error } = await supabase.functions.invoke("suggest-federation", {
        body: { offset },
      });
      if (error || !data || data.error) {
        setSuggestResult(`Erreur: ${error?.message || data?.error || "inconnue"}`);
        break;
      }

      totalUpdated += data.updated || 0;
      totalSkipped += data.skipped || 0;
      setSuggestResult(`Assignés : ${totalUpdated} - Ignorés : ${totalSkipped}`);

      if (!data.processed) break;
      // Les clubs mis à jour sortent du filtre; on décale de ce qui reste ignoré.
      offset += data.skipped || 0;
      if ((data.updated || 0) === 0 && (data.skipped || 0) === 0) break;
      await new Promise((r) => setTimeout(r, 300));
    }

    setSuggesting(false);
    setSuggestResult((prev) => `Terminé - ${totalUpdated} assignés, ${totalSkipped} ignorés${prev.startsWith("Erreur") ? ` (${prev})` : ""}`);
  };


  const runEquipementsImport = async () => {
    if (!esFiles.length) return;
    setEsRunning(true);
    setEsProgress(0);
    setEsResult(null);

    let upserted = 0;
    let errors = 0;
    let lastError = "";

    try {
      for (let fi = 0; fi < esFiles.length; fi++) {
        const file = esFiles[fi];
        setEsStatus(`Lecture de ${file.name}…`);
        const rows = await parseTabFile(file);
        const mapped = rows.map(mapEquipementRow).filter((r) => r.external_id);

        for (let i = 0; i < mapped.length; i += BATCH_SIZE) {
          const batch = mapped.slice(i, i + BATCH_SIZE);
          setEsStatus(
            `${file.name} - batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(
              mapped.length / BATCH_SIZE
            )}`
          );
          const { data, error } = await supabase.functions.invoke("import-equipements", {
            body: { rows: batch },
          });
          if (error || data?.error || data?.errors?.length) {
            lastError = error?.message || data?.error || data?.errors?.join("; ");
            errors += batch.length;
          } else {
            upserted += data?.upserted || batch.length;
          }
          const fileProgress = (i + batch.length) / Math.max(mapped.length, 1);
          setEsProgress(((fi + fileProgress) / esFiles.length) * 100);
        }
        setEsProgress(((fi + 1) / esFiles.length) * 100);
      }
      setEsStatus("Terminé");
    } catch (e) {
      setEsStatus(`Erreur: ${(e as Error).message}`);
    } finally {
      setEsResult({ upserted, errors, lastError });
      setEsRunning(false);
    }
  };

  const runClubsImport = async () => {
    if (!clFiles.length) return;
    setClRunning(true);
    setClProgress(0);
    setClResult(null);
    let upserted = 0;
    let errors = 0;
    let lastError = "";
    const ignored = new Set<string>();
    let venues = 0;
    let schedules = 0;
    let jsonErrors = 0;
    try {
      for (let fi = 0; fi < clFiles.length; fi++) {
        const file = clFiles[fi];
        setClStatus(`Lecture de ${file.name}…`);
        const rows = await new Promise<Record<string, string>[]>((resolve, reject) => {
          Papa.parse<Record<string, string>>(file, {
            header: true,
            delimiter: ",",
            skipEmptyLines: true,
            complete: (r) => resolve(r.data),
            error: (err) => reject(err),
          });
        });
        for (let i = 0; i < rows.length; i += BATCH_SIZE) {
          const batch = rows.slice(i, i + BATCH_SIZE);
          setClStatus(`${file.name} - lot ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(rows.length / BATCH_SIZE)}`);
          const { data, error } = await supabase.functions.invoke("import-clubs", { body: { rows: batch } });
          for (const c of (data?.ignored_columns ?? []) as string[]) ignored.add(c);
          venues += data?.venues_inserted ?? 0;
          schedules += data?.schedules_inserted ?? 0;
          jsonErrors += data?.json_errors ?? 0;
          if (error || data?.error || data?.errors?.length) {
            lastError = error?.message || data?.error || data?.errors?.join("; ");
            errors += batch.length;
          } else {
            upserted += data?.upserted ?? 0;
          }
          setClProgress(((fi + (i + batch.length) / Math.max(rows.length, 1)) / clFiles.length) * 100);
        }
        setClProgress(((fi + 1) / clFiles.length) * 100);
      }
      setClStatus("Terminé");
    } catch (e) {
      setClStatus(`Erreur: ${(e as Error).message}`);
    } finally {
      setClResult({ upserted, errors, lastError, ignored: [...ignored].sort(), venues, schedules, jsonErrors });
      setClRunning(false);
      refreshStats();
      if (upserted > 0) {
        queryClient.invalidateQueries({ queryKey: ['available-disciplines'] });
        queryClient.invalidateQueries({ queryKey: ['site-stats'] });
      }
    }
  };

  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{ checked: number; reset: number; error: string } | null>(null);

  const runCheckPositions = async () => {
    setChecking(true);
    let checked = 0;
    let reset = 0;
    let errMsg = "";
    setCheckResult({ checked, reset, error: "" });
    while (true) {
      const { data, error } = await supabase.functions.invoke("check-club-positions");
      if (error || !data || data.error) {
        errMsg = error?.message ?? data?.error ?? "Réponse vide";
        break;
      }
      checked += data.checked || 0;
      reset += data.reset || 0;
      setCheckResult({ checked, reset, error: "" });
      if ((data.remaining || 0) === 0 || (data.checked || 0) === 0) break;
    }
    setCheckResult({ checked, reset, error: errMsg });
    setChecking(false);
    refreshStats();
  };


  const runGeocode = async () => {
    setGeocoding(true);
    let totalGeocoded = 0;
    let totalFailed = 0;

    while (true) {
      const { data, error } = await supabase.functions.invoke('geocode-clubs');
      if (error || !data) break;

      totalGeocoded += data.geocoded || 0;
      totalFailed += data.failed || 0;
      setGeocodeResult(`Géocodés : ${totalGeocoded} - Échecs : ${totalFailed}`);

      if ((data.geocoded || 0) === 0 && (data.failed || 0) === 0) break;

      await new Promise((r) => setTimeout(r, 1000));
    }

    setGeocoding(false);
    setGeocodeResult(`Terminé - ${totalGeocoded} géocodés, ${totalFailed} échecs`);
    refreshStats();
  };

  const runImport = async () => {
    if (!files.length) return;
    setRunning(true);
    setProgress(0);
    setResult(null);

    let imported = 0;
    let errors = 0;
    let filtered = 0;
    let lastError = '';

    try {
      for (let fi = 0; fi < files.length; fi++) {
        const file = files[fi];
        setStatus(`Lecture de ${file.name}…`);
        const rows = await parseFile(file);
        const matched = rows.filter(isSport);
        filtered += matched.length;
        const mapped = matched.map(mapRow).filter((r) => r.external_id);

        for (let i = 0; i < mapped.length; i += BATCH_SIZE) {
          const batch = mapped.slice(i, i + BATCH_SIZE);
          setStatus(
            `${file.name} - batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(
              mapped.length / BATCH_SIZE
            )}`
          );
          const { data, error } = await supabase.functions.invoke('admin-bulk-upsert', {
            body: { rows: batch }
          });
          if (error || data?.error) {
            lastError = error?.message || data?.error;
            console.error('Erreur upsert:', lastError);
            setStatus(`Erreur: ${lastError}`);
            errors += batch.length;
          } else {
            imported += data?.inserted || batch.length;
          }
          const fileProgress = (i + batch.length) / Math.max(mapped.length, 1);
          setProgress(((fi + fileProgress) / files.length) * 100);
        }

        setProgress(((fi + 1) / files.length) * 100);
      }
      setStatus("Terminé");
    } catch (e) {
      console.error(e);
      setStatus(`Erreur: ${(e as Error).message}`);
    } finally {
      setResult({ imported, errors, filtered, lastError });
      setRunning(false);
    }
  };

  const dataSection = (
        <div className="space-y-10">
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-sans text-2xl font-black text-nuit">Clubs fédéraux</h2>
          <p className="text-body text-nuit/70">
            Importez les clubs depuis les CSV fédéraux, puis géocodez ceux qui n'ont pas de
            coordonnées. Ces clubs sont ceux affichés sur le site.
          </p>
        </div>

        <Card className="space-y-4 rounded-2xl p-6">
          <h3 className="font-sans text-lg font-black text-nuit">Importer un CSV de clubs</h3>
          <p className="text-small text-nuit/70">
            Fichier(s) CSV séparé(s) par des virgules, avec en-têtes identiques aux colonnes de la
            table clubs.
          </p>
          <Input
            type="file"
            accept=".csv,text/csv"
            multiple
            disabled={clRunning}
            onChange={(e) => setClFiles(Array.from(e.target.files || []))}
          />
          {clFiles.length > 0 && (
            <p className="text-small text-nuit/70">{clFiles.length} fichier(s) sélectionné(s)</p>
          )}
          <Button onClick={runClubsImport} disabled={clRunning || !clFiles.length}>
            {clRunning ? "Import en cours…" : "Lancer l'import clubs"}
          </Button>
          {(clRunning || clProgress > 0) && (
            <div className="space-y-2">
              <Progress value={clProgress} />
              <p className="text-small text-nuit/70">{clStatus}</p>
            </div>
          )}
          {clResult && (
            <div className="space-y-1 rounded-md border p-4 text-small">
              <p><strong>Enregistrés :</strong> {clResult.upserted}</p>
              <p><strong>Erreurs :</strong> {clResult.errors}</p>
              <p><strong>Lieux de pratique enregistrés :</strong> {clResult.venues}</p>
              <p><strong>Créneaux horaires enregistrés :</strong> {clResult.schedules}</p>
              {clResult.jsonErrors > 0 && (
                <p className="text-destructive"><strong>Lieux/horaires illisibles (JSON invalide) :</strong> {clResult.jsonErrors}</p>
              )}
              <p><strong>Colonnes du CSV ignorées :</strong> {clResult.ignored.length ? clResult.ignored.join(", ") : "aucune"}</p>
              {clResult.lastError && (
                <p className="text-destructive"><strong>Dernière erreur :</strong> {clResult.lastError}</p>
              )}
            </div>
          )}
        </Card>

        <Card className="space-y-4 rounded-2xl p-6">
          <h3 className="font-sans text-lg font-black text-nuit">
            Vérifier les positions des clubs
          </h3>
          <p className="text-small text-nuit/70">
            Compare la position de chaque club au centre de sa commune (seuil 30 km, 120 km en
            Guyane). Les positions trop éloignées sont remises à zéro pour être re-géocodées.
          </p>
          <Button onClick={runCheckPositions} disabled={checking}>
            {checking ? "Vérification…" : "Vérifier les positions"}
          </Button>
          {(checking || checkResult) && (
            <p className="text-small">
              Vérifiés : {checkResult?.checked ?? 0} - Positions remises à zéro : {checkResult?.reset ?? 0}
            </p>
          )}
          {checkResult?.error && (
            <p className="text-small text-destructive">Erreur : {checkResult.error}</p>
          )}
        </Card>


        <Card className="space-y-4 rounded-2xl p-6">
          <h3 className="font-sans text-lg font-black text-nuit">
            Géocoder les clubs sans coordonnées
          </h3>
          <p className="text-small text-nuit/70">
            Géocode jusqu'à 50 clubs de la table clubs sans coordonnées via l'API
            adresse.data.gouv.fr (adresse complète, puis centre de la commune en secours).
          </p>
          <Button onClick={runGeocode} disabled={geocoding}>
            {geocoding ? "Géocodage…" : "Géocoder TOUS les clubs"}
          </Button>
          {geocodeResult && <p className="text-small">{geocodeResult}</p>}
        </Card>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-sans text-2xl font-black text-nuit">Équipements sportifs</h2>
          <p className="text-body text-nuit/70">
            Importez le référentiel des équipements sportifs (DATA ES), utilisé pour enrichir les
            clubs et afficher les installations.
          </p>
        </div>

        <Card className="space-y-4 rounded-2xl p-6">
          <h3 className="font-sans text-lg font-black text-nuit">
            Importer les équipements DATA ES
          </h3>
          <p className="text-small text-nuit/70">
            Fichier CSV/TSV séparé par tabulations, avec en-têtes DATA ES.
          </p>
          <Input
            type="file"
            accept=".csv,.tsv,.txt,text/csv"
            multiple
            disabled={esRunning}
            onChange={(e) => setEsFiles(Array.from(e.target.files || []))}
          />
          {esFiles.length > 0 && (
            <p className="text-small text-nuit/70">{esFiles.length} fichier(s) sélectionné(s)</p>
          )}
          <Button onClick={runEquipementsImport} disabled={esRunning || !esFiles.length}>
            {esRunning ? "Import en cours…" : "Lancer l'import équipements"}
          </Button>
          {(esRunning || esProgress > 0) && (
            <div className="space-y-2">
              <Progress value={esProgress} />
              <p className="text-small text-nuit/70">{esStatus}</p>
            </div>
          )}
          {esResult && (
            <div className="space-y-1 rounded-md border p-4 text-small">
              <p><strong>Enregistrés :</strong> {esResult.upserted}</p>
              <p><strong>Erreurs :</strong> {esResult.errors}</p>
              {esResult.lastError && (
                <p className="text-destructive"><strong>Dernière erreur :</strong> {esResult.lastError}</p>
              )}
            </div>
          )}
        </Card>
      </section>

      <WaitlistAdmin />

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-sans text-2xl font-black text-nuit">
            Archives RNA (non affichées sur le site)
          </h2>
          <p className="text-body text-nuit/70">
            Outils d'enrichissement de l'ancienne base RNA (clubs_enriched). Cette base n'est plus
            affichée sur le site.
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          <AccordionItem value="rna-import" className="border-none">
            <AccordionTrigger className="rounded-2xl border bg-blanc px-6 py-4 text-left font-sans text-lg font-bold text-nuit hover:no-underline">
              Importer le RNA (archives)
            </AccordionTrigger>
            <AccordionContent className="pt-4">
              <div className="space-y-4">
                <p className="text-small text-nuit/70">
                  Fichier(s) CSV du Répertoire national des associations (séparateur
                  point-virgule). Seules les associations sportives actives sont importées.
                </p>
                <Input
                  type="file"
                  accept=".csv"
                  multiple
                  disabled={running}
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                />
                {files.length > 0 && (
                  <p className="text-small text-nuit/70">
                    {files.length} fichier(s) sélectionné(s)
                  </p>
                )}
                <Button onClick={runImport} disabled={running || !files.length}>
                  {running ? "Import en cours…" : "Lancer l'import"}
                </Button>
                {(running || progress > 0) && (
                  <div className="space-y-2">
                    <Progress value={progress} />
                    <p className="text-small text-nuit/70">{status}</p>
                  </div>
                )}
                {result && (
                  <div className="space-y-1 rounded-md border p-4 text-small">
                    <p><strong>Lignes filtrées (sport) :</strong> {result.filtered}</p>
                    <p><strong>Importées :</strong> {result.imported}</p>
                    <p><strong>Erreurs :</strong> {result.errors}</p>
                    {result.lastError && (
                      <p className="text-destructive"><strong>Dernière erreur :</strong> {result.lastError}</p>
                    )}
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="rna-enrich" className="border-none">
            <AccordionTrigger className="rounded-2xl border bg-blanc px-6 py-4 text-left font-sans text-lg font-bold text-nuit hover:no-underline">
              Enrichir les clubs RNA depuis DATA ES
            </AccordionTrigger>
            <AccordionContent className="pt-4">
              <div className="space-y-4">
                <p className="text-small text-nuit/70">
                  Complète les clubs RNA avec les coordonnées GPS, la discipline et les équipements
                  disponibles issus des équipements sportifs.
                </p>
                <Button onClick={runEnrichFromEs} disabled={enriching}>
                  {enriching ? "Enrichissement…" : "Enrichir depuis DATA ES"}
                </Button>
                {enrichResult && <p className="text-small">{enrichResult}</p>}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="rna-federations" className="border-none">
            <AccordionTrigger className="rounded-2xl border bg-blanc px-6 py-4 text-left font-sans text-lg font-bold text-nuit hover:no-underline">
              Suggérer les fédérations
            </AccordionTrigger>
            <AccordionContent className="pt-4">
              <div className="space-y-4">
                <p className="text-small text-nuit/70">
                  Analyse la description des clubs sans discipline et leur associe la fédération
                  correspondante.
                </p>
                <Button onClick={runSuggestFederation} disabled={suggesting}>
                  {suggesting ? "Analyse en cours…" : "Suggérer les fédérations"}
                </Button>
                {suggestResult && <p className="text-small">{suggestResult}</p>}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
        </div>
  );

  return <AdminShell lastRefresh={lastRefresh} stats={stats} dataSection={dataSection} />;
}

const NAV: { id: AdminSection; label: string; icon: typeof LayoutDashboard; soon?: boolean }[] = [
  { id: "overview", label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: "federations", label: "Fédérations", icon: Flag },
  { id: "fiches", label: "Fiches clubs", icon: ClipboardCheck },
  { id: "data", label: "Clubs et données", icon: Database },
  { id: "questions", label: "Questions par sport", icon: HelpCircle },
  { id: "events", label: "Événements", icon: CalendarDays, soon: true },
];
const TITLES: Record<AdminSection, { title: string; sub: string }> = {
  overview: { title: "Vue d'ensemble", sub: "Ce qui attend une action, et où en est Athlace." },
  federations: { title: "Fédérations", sub: "De « à tenter » à « publiée » : le pipeline des 93 fédérations agréées." },
  fiches: { title: "Fiches clubs", sub: "Les fiches envoyées par les clubs, comparées aux données des fédérations." },
  data: { title: "Clubs et données", sub: "Imports, géocodage, rendez-vous et archives." },
  questions: { title: "Questions par sport", sub: "Les questions propres à chaque sport dans la fiche club." },
  events: { title: "Événements", sub: "Calendrier public des événements (pas encore prioritaire)." },
};

/** Coquille de l'admin : menu latéral avec compteurs, en-tête de section et contenu. Section dans l'URL (?section=). */
function AdminShell({ lastRefresh, stats, dataSection }: {
  lastRefresh: Date;
  stats: { total: number; withoutCoords: number; federations: number } | undefined;
  dataSection: React.ReactNode;
}) {
  const [params, setParams] = useSearchParams();
  const raw = params.get("section") as AdminSection | null;
  const section: AdminSection = raw && raw in TITLES ? raw : "overview";
  const [menuOpen, setMenuOpen] = useState(false);
  const go = (s: AdminSection) => {
    setParams(s === "overview" ? {} : { section: s }, { replace: false });
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };
  const { rows } = useAdminFederations();
  const { data: pending = 0 } = useQuery({
    queryKey: ["admin-pending-count"],
    queryFn: async () => {
      const { count } = await supabase.from("club_submissions").select("id", { count: "exact", head: true }).eq("status", "submitted");
      return count ?? 0;
    },
  });
  const badges: Partial<Record<AdminSection, number>> = {
    fiches: pending,
    federations: rows.filter((r) => r.status === "blocked").length,
  };
  const [showTable, setShowTable] = useState(false);

  return (
    <div className="min-h-screen bg-creme font-sans text-nuit lg:flex">
      <div className="flex items-center justify-between bg-nuit px-4 py-3 lg:hidden">
        <img src="/logos/logotype-creme-lime.png" alt="Athlace" className="h-7 w-auto" />
        <button type="button" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Menu de l'administration"
          className="rounded-xl p-2 text-creme">{menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      <nav aria-label="Administration"
        className={cn("flex-col gap-1 bg-nuit px-4 pb-6 text-creme lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:pt-7",
          menuOpen ? "flex" : "hidden")}>
        <Link to="/" className="mb-1 hidden px-3 lg:block" aria-label="Retour au site Athlace">
          <img src="/logos/logotype-creme-lime.png" alt="Athlace" className="h-9 w-auto" />
        </Link>
        <p className="mb-5 hidden px-3 text-micro font-bold uppercase tracking-wider text-lime lg:block">Administration</p>
        {NAV.map(({ id, label, icon: Icon, soon }) => {
          const on = section === id;
          const n = badges[id] ?? 0;
          return (
            <button key={id} type="button" onClick={() => go(id)} aria-current={on ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-small transition-colors",
                on ? "bg-bleu-athlace font-bold text-blanc" : soon ? "text-creme/60 hover:bg-blanc/5" : "text-creme hover:bg-blanc/10")}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {n > 0 && <span className="rounded-pill bg-lime px-2 text-micro font-bold text-nuit">{n}</span>}
              {soon && <span className="text-micro">bientôt</span>}
            </button>
          );
        })}
        <div className="mt-auto space-y-3 px-3 pt-8">
          <div className="flex items-center gap-2 text-micro text-creme/70">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            {stats ? `${stats.total.toLocaleString("fr-FR")} clubs en base` : "…"}
          </div>
          <p className="flex items-center gap-2 text-micro text-creme/70">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-lime" aria-hidden="true" />
            En direct · {lastRefresh.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
          </p>
          <Link to="/" className="block text-micro text-creme/70 underline hover:text-creme">Retour au site</Link>
        </div>
      </nav>

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/logos/symbole-bleu-lime.png" alt="" aria-hidden="true" className="hidden h-12 w-12 object-contain sm:block" />
            <div>
              <h1 className="font-sans text-3xl font-black text-nuit sm:text-4xl">{TITLES[section].title}</h1>
              <p className="text-small text-nuit/70">{TITLES[section].sub}</p>
            </div>
          </div>
          {section === "federations" && (
            <div className="flex gap-1 rounded-pill bg-blanc p-1 shadow-sm ring-1 ring-black/5" role="group" aria-label="Affichage">
              {([[false, "Tableau Kanban"], [true, "Tableau détaillé"]] as const).map(([v, l]) => (
                <button key={l} type="button" aria-pressed={showTable === v} onClick={() => setShowTable(v)}
                  className={cn("rounded-pill px-4 py-1.5 text-small font-bold", showTable === v ? "bg-bleu-athlace text-blanc" : "text-bleu-athlace")}>{l}</button>
              ))}
            </div>
          )}
        </header>

        {section === "overview" && <AdminOverview onNavigate={go} />}
        {section === "federations" && (showTable ? <ScrapingAdmin /> : <FederationsBoard />)}
        {section === "fiches" && <ClubSubmissionsAdmin />}
        {section === "data" && dataSection}
        {section === "questions" && <SportQuestionsAdmin />}
        {section === "events" && <EventsAdmin />}
      </main>
    </div>
  );
}
