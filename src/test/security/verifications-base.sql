-- Vérifications de sécurité de la base (registre d'audit, tests T01 à T09, T13, T14 et T16), en lecture seule.
-- À lancer dans l'éditeur SQL de Lovable Cloud / Supabase. Chaque requête doit renvoyer le résultat indiqué.
-- Aucune ne lit de données personnelles : seulement la structure (catalogues) et des comptes.
BEGIN READ ONLY;

-- T09 : RLS active sur toutes les tables de public. Attendu : aucune ligne.
SELECT c.relname AS table_sans_rls
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p') AND NOT c.relrowsecurity;

-- T09 : aucune policy d'écriture ouverte à tous (USING true / WITH CHECK true). Attendu : aucune ligne.
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public' AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  AND (coalesce(qual, '') = 'true' OR coalesce(with_check, '') = 'true');

-- T01 / T16 : toutes les vues du schéma public sont en lecture seule pour anon et authenticated
-- (une vue modifiable appartenant à postgres laisse écrire dans la table qu'elle lit, RLS comprise). Attendu : aucune ligne.
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN (SELECT table_name FROM information_schema.views WHERE table_schema = 'public')
  AND grantee IN ('anon', 'authenticated') AND privilege_type <> 'SELECT';

-- T08 : toute fonction SECURITY DEFINER a un search_path fixé. Attendu : aucune ligne.
SELECT p.proname
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.prosecdef
  AND NOT EXISTS (SELECT 1 FROM unnest(coalesce(p.proconfig, '{}')) x WHERE x LIKE 'search_path=%');

-- T13 : personne ne peut écrire dans user_roles depuis l'API. Attendu : 0 policy d'écriture, et false partout.
SELECT count(*) AS policies_ecriture_user_roles
FROM pg_policies WHERE schemaname = 'public' AND tablename = 'user_roles' AND cmd <> 'SELECT';
SELECT r AS role,
  has_table_privilege(r, 'public.user_roles', 'INSERT') AS insert,
  has_table_privilege(r, 'public.user_roles', 'UPDATE') AS update,
  has_table_privilege(r, 'public.user_roles', 'DELETE') AS delete
FROM unnest(ARRAY['anon', 'authenticated']) r;

-- T13 : les fonctions admin appelables par un inscrit commencent par un contrôle has_role. Attendu : aucune ligne.
SELECT p.proname
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.prosecdef
  AND p.proname IN ('approve_submission', 'reject_submission', 'accept_federation_value', 'admin_scraping_stats',
                    'admin_set_club_verified', 'admin_federation_quality')
  AND pg_get_functiondef(p.oid) !~ 'has_role\(auth\.uid\(\)';

-- T02, T13 : les tables d'administration ne s'écrivent qu'avec le rôle admin. Attendu : chaque policy contient has_role.
SELECT tablename, policyname, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('club_field_status', 'federation_publication', 'federation_scraping_status', 'events')
  AND cmd <> 'SELECT';

-- T06 : un visiteur anonyme n'obtient aucun contact de club. Attendu : 0.
SET LOCAL ROLE anon;
SELECT count(*) FILTER (WHERE g.email IS NOT NULL OR g.phone IS NOT NULL) AS contacts_visibles_anon
FROM (SELECT id FROM public.clubs_public LIMIT 200) x, LATERAL public.get_club_contact(x.id) g;

-- T14 : un visiteur ne lit que les fichiers club-media des clubs publiés (même règle que clubs_public). Attendu : 0.
SELECT count(*) AS fichiers_lisibles_hors_clubs_publies
FROM storage.objects o
WHERE o.bucket_id = 'club-media'
  AND NOT EXISTS (SELECT 1 FROM public.clubs_public cp WHERE cp.logo_url = o.name OR o.name = ANY (cp.photo_urls));

-- T18 : téléversements plafonnés par compte (20 fichiers club-media, 3 avatars). Attendu : aucune ligne.
SELECT policyname FROM pg_policies
WHERE schemaname = 'storage' AND tablename = 'objects' AND cmd = 'INSERT' AND coalesce(with_check, '') !~ 'count';

ROLLBACK;
