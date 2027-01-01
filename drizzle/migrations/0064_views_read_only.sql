-- Audit du 01/01/2027 (faille critique) : la vue club_points_public (carte, créée le 29/12 par
-- docs/sql/0059) avait reçu, par les droits par défaut du schéma public, INSERT, UPDATE et DELETE
-- pour anon et authenticated. Comme elle est modifiable automatiquement et appartient à postgres
-- (sans security_invoker), n'importe quel visiteur pouvait, via l'API, créer des clubs dans la table
-- clubs et modifier ou supprimer les clubs publiés, en passant outre la RLS. Même faille que celle du
-- 06/11 sur clubs_public. Les vues publiques redeviennent en lecture seule.
REVOKE ALL ON public.club_points_public FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.club_points_public TO anon, authenticated;

