// Page /admin : outils d'import et de maintenance des données (section « Clubs et données »), affichés dans la coquille AdminShell.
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
import { AdminShell } from "./admin/AdminShell";
import { isSport, mapRow, BATCH_SIZE, parseFile, parseTabFile, mapEquipementRow } from "./admin/import-parsers";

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
