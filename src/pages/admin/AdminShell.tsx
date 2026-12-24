// Coquille de l'administration : menu latéral, en-tête de section et aiguillage vers chaque outil admin.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { BadgeCheck, BarChart3, CalendarDays, ClipboardCheck, Database, Flag, Gauge, HelpCircle, LayoutDashboard, Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SportQuestionsAdmin } from "@/components/admin/SportQuestionsAdmin";
import { ClubSubmissionsAdmin } from "@/components/admin/ClubSubmissionsAdmin";
import { EventsAdmin } from "@/components/admin/EventsAdmin";
import { ScrapingAdmin } from "@/components/admin/ScrapingAdmin";
import { AdminOverview, type AdminSection } from "@/components/admin/AdminOverview";
import { FederationsBoard } from "@/components/admin/FederationsBoard";
import { DataQualityAdmin } from "@/components/admin/DataQualityAdmin";
import { VerifiedClubsAdmin } from "@/components/admin/VerifiedClubsAdmin";
import { useAdminFederations } from "@/hooks/useAdminFederations";
import { cn } from "@/lib/utils";

const NAV: { id: AdminSection; label: string; icon: typeof LayoutDashboard; soon?: boolean }[] = [
  { id: "overview", label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: "federations", label: "Fédérations", icon: Flag },
  { id: "quality", label: "Suivi data", icon: Gauge },
  { id: "fiches", label: "Fiches clubs", icon: ClipboardCheck },
  { id: "verified", label: "Fiches vérifiées", icon: BadgeCheck },
  { id: "data", label: "Clubs et données", icon: Database },
  { id: "questions", label: "Questions par sport", icon: HelpCircle },
  { id: "events", label: "Événements", icon: CalendarDays, soon: true },
];
const TITLES: Record<AdminSection, { title: string; sub: string }> = {
  overview: { title: "Vue d'ensemble", sub: "Ce qui attend une action, et où en est Athlace." },
  federations: { title: "Fédérations", sub: "De « à tenter » à « publiée » : le pipeline des 93 fédérations agréées." },
  quality: { title: "Suivi data", sub: "Avancement du scraping, contrôle de chaque fédé importée et fédés restant à scraper." },
  verified: { title: "Fiches vérifiées", sub: "Les clubs qui affichent le badge « Fiche vérifiée par le club » : retirer ou remettre le badge." },
  fiches: { title: "Fiches clubs", sub: "Les fiches envoyées par les clubs, comparées aux données des fédérations." },
  data: { title: "Clubs et données", sub: "Imports, géocodage, rendez-vous et archives." },
  questions: { title: "Questions par sport", sub: "Les questions propres à chaque sport dans la fiche club." },
  events: { title: "Événements", sub: "Calendrier public des événements (pas encore prioritaire)." },
};

/** Coquille de l'admin : menu latéral avec compteurs, en-tête de section et contenu. Section dans l'URL (?section=). */
export function AdminShell({ lastRefresh, stats, dataSection }: {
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
        <p className="mb-5 hidden px-3 text-sm font-bold text-lime lg:block">Administration</p>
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
        {section === "quality" && <DataQualityAdmin />}
        {section === "fiches" && <ClubSubmissionsAdmin />}
        {section === "verified" && <VerifiedClubsAdmin />}
        {section === "data" && dataSection}
        {section === "questions" && <SportQuestionsAdmin />}
        {section === "events" && <EventsAdmin />}
      </main>
    </div>
  );
}
