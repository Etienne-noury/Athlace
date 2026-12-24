-- 24/12/2026 : audit détaillé des 72 codes fédération en base (à lancer APRÈS 0053).
-- Corrige les erreurs sûres, masque (sans supprimer) ce qui ne doit pas être public, remet en file de géocodage
-- les clubs dont la localisation a été réparée. Chaque club modifié est d'abord copié dans clubs_cleanup_backup.

-- Outils
CREATE OR REPLACE FUNCTION private.dept_from_cp(cp text) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN cp IS NULL OR cp !~ '^\d{5}$' THEN NULL
    WHEN cp ~ '^9[78]' THEN left(cp, 3)
    WHEN cp ~ '^20' THEN CASE WHEN cp::int < 20200 THEN '2A' ELSE '2B' END
    ELSE left(cp, 2)
  END
$$;
-- Territoire d'après la position GPS (outre-mer, métropole ou ailleurs).
CREATE OR REPLACE FUNCTION private.zone_from_gps(lat double precision, lng double precision) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN lat IS NULL OR lat = 0 THEN NULL
    WHEN lat BETWEEN 41 AND 51.6 AND lng BETWEEN -5.6 AND 10 THEN 'METRO'
    WHEN lat BETWEEN 15.8 AND 16.6 AND lng BETWEEN -61.9 AND -60.9 THEN '971'
    WHEN lat BETWEEN 17.8 AND 18.2 AND lng BETWEEN -63.2 AND -62.7 THEN '971'
    WHEN lat BETWEEN 14.3 AND 14.95 AND lng BETWEEN -61.3 AND -60.7 THEN '972'
    WHEN lat BETWEEN 2 AND 6 AND lng BETWEEN -55 AND -51 THEN '973'
    WHEN lat BETWEEN -21.5 AND -20.8 AND lng BETWEEN 55.1 AND 55.9 THEN '974'
    WHEN lat BETWEEN 46.7 AND 47.2 AND lng BETWEEN -56.5 AND -56 THEN '975'
    WHEN lat BETWEEN -13.1 AND -12.6 AND lng BETWEEN 44.9 AND 45.4 THEN '976'
    WHEN lat BETWEEN -14.4 AND -13.1 AND lng BETWEEN -178.3 AND -176 THEN '986'
    WHEN lat BETWEEN -28 AND -7 AND lng BETWEEN -155 AND -134 THEN '987'
    WHEN lat BETWEEN -23 AND -19.5 AND lng BETWEEN 163 AND 168.9 THEN '988'
    ELSE 'AILLEURS'
  END
$$;

-- 1. Clubs à l'étranger encore visibles (Maroc, Malte…) : masqués.
WITH t AS (
  SELECT id FROM public.clubs WHERE NOT is_hidden AND name <> 'Polo Club Courchevel'
    AND (department_code = '99' OR postal_code ~ '^99' OR upper(city) IN ('MAROC', 'SAINT PAUL''S BAY'))
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'etranger', jsonb_build_object('is_hidden', false) FROM t
)
UPDATE public.clubs c SET is_hidden = true FROM t WHERE c.id = t.id;

-- 2. Fiches qui ne sont pas des clubs (« A DETERMINER », « CLUB NON ENREGISTRE AU FICHIER FEDERAL ») : masquées.
WITH t AS (
  SELECT id FROM public.clubs WHERE NOT is_hidden
    AND upper(trim(name)) IN ('A DETERMINER', 'CLUB NON ENREGISTRE AU FICHIER FEDERAL')
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'pas_un_club', jsonb_build_object('is_hidden', false) FROM t
)
UPDATE public.clubs c SET is_hidden = true FROM t WHERE c.id = t.id;

-- 3. Doublons stricts (même fédé, même nom, même code postal, même adresse ; ex. 130 fois « GJ Convergence
--    Féminine » en foot) : on garde la fiche la plus complète (ou celle remplie par le club), les autres sont masquées.
--    Les clubs au même nom mais à des adresses différentes (une fiche par piscine en natation) sont gardés.
WITH g AS (
  SELECT id, row_number() OVER (
    PARTITION BY federation_code, lower(trim(name)), COALESCE(postal_code, ''), lower(COALESCE(address, ''))
    ORDER BY claimed_by_club DESC, num_nonnulls(phone, email, website, logo_url, latitude, description, facebook_url) DESC, created_at
  ) AS rn
  FROM public.clubs WHERE NOT is_hidden
), t AS (SELECT id FROM g WHERE rn > 1),
b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'doublon', jsonb_build_object('is_hidden', false) FROM t
)
UPDATE public.clubs c SET is_hidden = true FROM t WHERE c.id = t.id;

-- 4. Villes et codes postaux factices ou inversés.
WITH t AS (
  SELECT id, city, postal_code FROM public.clubs
  WHERE upper(trim(city)) IN ('X', '*', '-', '.', '(A RENSEIGNER)', 'A RENSEIGNER', '[OBJECT OBJECT]')
     OR city ~* '^email ' OR postal_code IN ('-', 'Q', 'Ville', '0', '00', '45', '79', '300000')
     OR (postal_code !~ '^\d{5}$' AND city ~ '^\d{5}$')
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'ville_cp_factice', jsonb_build_object('city', city, 'postal_code', postal_code) FROM t
)
UPDATE public.clubs c SET
  city = CASE
    WHEN t.postal_code !~ '^\d{5}$' AND t.city ~ '^\d{5}$' AND t.postal_code ~ '[A-Za-z]{3}' THEN t.postal_code
    WHEN upper(trim(t.city)) IN ('X', '*', '-', '.', '(A RENSEIGNER)', 'A RENSEIGNER', '[OBJECT OBJECT]') OR t.city ~* '^email ' THEN NULL
    ELSE c.city END,
  postal_code = CASE
    WHEN t.postal_code !~ '^\d{5}$' AND t.city ~ '^\d{5}$' THEN t.city
    WHEN t.postal_code = '300000' THEN '30000'
    WHEN t.postal_code = '0' AND upper(t.city) = 'POINTE NOIRE' THEN '97116'
    WHEN t.postal_code IN ('-', 'Q', 'Ville', '0', '00', '45', '79') THEN NULL
    ELSE c.postal_code END
FROM t WHERE c.id = t.id;

-- 5. Département incohérent avec le code postal (codes CEDEX / BP mal lus) : recalculé depuis le code postal.
WITH t AS (
  SELECT id, department_code FROM public.clubs
  WHERE private.dept_from_cp(postal_code) IS NOT NULL
    AND COALESCE(department_code, '') NOT IN ('99')
    AND COALESCE(department_code, '') <> private.dept_from_cp(postal_code)
    AND NOT (department_code = '971' AND postal_code ~ '^977')
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'departement', jsonb_build_object('department_code', department_code) FROM t
)
UPDATE public.clubs c SET department_code = private.dept_from_cp(c.postal_code) FROM t WHERE c.id = t.id;

-- 6. Positions GPS incohérentes avec le territoire.
--    a) Outre-mer sans département (ou avec le mauvais, sans code postal pour trancher) : département pris du GPS.
WITH t AS (
  SELECT id, department_code, private.zone_from_gps(latitude, longitude) AS zone FROM public.clubs
  WHERE private.zone_from_gps(latitude, longitude) ~ '^9'
    AND private.dept_from_cp(postal_code) IS NULL
    AND COALESCE(department_code, '') <> private.zone_from_gps(latitude, longitude)
    AND COALESCE(department_code, '') !~ '^[0-9]{2}$|^2[AB]$'
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'departement_gps', jsonb_build_object('department_code', department_code) FROM t
)
UPDATE public.clubs c SET department_code = t.zone FROM t WHERE c.id = t.id;
--    b) Club de métropole placé outre-mer ou à l'étranger, club d'outre-mer placé en métropole : position refaite.
WITH t AS (
  SELECT id, latitude, longitude, position_checked_at FROM public.clubs
  WHERE latitude IS NOT NULL AND latitude <> 0 AND (
    (department_code ~ '^([0-9]{2}|2[AB])$' AND private.zone_from_gps(latitude, longitude) <> 'METRO')
    OR (department_code ~ '^97[0-6]$' AND private.zone_from_gps(latitude, longitude) = 'METRO')
    OR (private.dept_from_cp(postal_code) ~ '^97[0-6]$' AND private.zone_from_gps(latitude, longitude) NOT IN ('971', '972', '973', '974', '975', '976'))
  )
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'gps_territoire', jsonb_build_object('latitude', latitude, 'longitude', longitude, 'position_checked_at', position_checked_at) FROM t
)
UPDATE public.clubs c SET latitude = NULL, longitude = NULL, position_checked_at = NULL, geocode_failed = false FROM t WHERE c.id = t.id;
--    c) Coordonnées à 0 : vidées.
UPDATE public.clubs SET latitude = NULL, longitude = NULL WHERE latitude = 0 OR longitude = 0;

-- 7. Région vide alors que le département est connu : région la plus fréquente pour ce département.
WITH m AS (
  SELECT department_code, mode() WITHIN GROUP (ORDER BY region) AS region
  FROM public.clubs WHERE region IS NOT NULL AND department_code IS NOT NULL GROUP BY department_code
)
UPDATE public.clubs c SET region = m.region FROM m
WHERE c.department_code = m.department_code AND c.region IS DISTINCT FROM m.region
  AND (c.region IS NULL OR c.id IN (SELECT club_id FROM public.clubs_cleanup_backup WHERE reason IN ('departement', 'departement_gps')));

-- 8. Contacts mal formés.
WITH t AS (
  SELECT id, phone, email, website FROM public.clubs
  WHERE (phone IS NOT NULL AND (phone ~ '@' OR length(regexp_replace(phone, '\D', '', 'g')) NOT BETWEEN 9 AND 13))
     OR (email IS NOT NULL AND email !~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$')
     OR (website IS NOT NULL AND website !~* '^(https?://)?([^\s/]+\.[a-z]{2,}|\d{1,3}(\.\d{1,3}){3})')
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'contacts', jsonb_build_object('phone', phone, 'email', email, 'website', website) FROM t
), p AS (
  SELECT id,
    -- Téléphone : un email saisi à sa place devient l'email ; sinon le premier numéro bien formé, ou vidé.
    CASE WHEN phone ~ '@' THEN NULL
         WHEN length(regexp_replace(phone, '\D', '', 'g')) BETWEEN 9 AND 13 THEN phone
         -- Plusieurs numéros ou du texte autour : le premier numéro français bien formé.
         ELSE substring(phone FROM '(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}') END AS phone1,
    CASE WHEN phone ~ '@' AND email IS NULL THEN substring(phone FROM '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}') ELSE email END AS email0,
    website
  FROM t
)
UPDATE public.clubs c SET
  phone = CASE WHEN length(regexp_replace(p.phone1, '\D', '', 'g')) BETWEEN 9 AND 13 THEN p.phone1 ELSE NULL END,
  -- Email : virgule au lieu du point corrigée, puis la première adresse valide (« a ou b », « a; b »), sinon vidé.
  email = substring(regexp_replace(p.email0, '@([^@\s,]+),([a-z]{2,})$', '@\1.\2') FROM '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}'),
  -- Site : préfixes en double (« http://http:// », « https://www:// ») retirés ; vidé s'il reste invalide.
  website = CASE
    WHEN p.website IS NULL OR p.website ~* '^(https?://)?([^\s/]+\.[a-z]{2,}|\d{1,3}(\.\d{1,3}){3})' THEN p.website
    WHEN regexp_replace(regexp_replace(p.website, '^((h+t+p+s?|htpps?)[:/.]*\s*|www[:/]+)+', '', 'i'), '^([./\s]+|www\.?/+)+', '') ~* '^[^\s/]+\.[a-z]{2,}'
      THEN 'https://' || regexp_replace(regexp_replace(p.website, '^((h+t+p+s?|htpps?)[:/.]*\s*|www[:/]+)+', '', 'i'), '^([./\s]+|www\.?/+)+', '')
    ELSE NULL END
FROM p WHERE c.id = p.id;

-- 9. Noms avec espaces en trop.
UPDATE public.clubs SET name = regexp_replace(trim(name), '\s{2,}', ' ', 'g')
WHERE name <> trim(name) OR name ~ '\s{2,}';

-- 10. Clubs à replacer : la localisation a été réparée, le géocodage peut réessayer.
UPDATE public.clubs SET geocode_failed = false
WHERE latitude IS NULL AND geocode_failed AND NOT is_hidden
  AND (postal_code ~ '^\d{5}$' OR COALESCE(city, '') <> '');

-- 11. Contrôle qualité enrichi pour le tableau de bord admin (Suivi data).
DROP FUNCTION IF EXISTS public.admin_federation_quality();
CREATE FUNCTION public.admin_federation_quality()
RETURNS TABLE(federation_code text, discipline text, clubs bigint, hidden bigint, no_gps bigint, no_city bigint,
  no_postal_code bigint, html_entities bigint, personal_address bigint, no_contact bigint, duplicates bigint,
  verified bigint, last_scraped date, no_location bigint, bad_contact bigint, dept_mismatch bigint, gps_territory bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT COALESCE(private.has_role(auth.uid(), 'admin'::text), false) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT c.federation_code, c.discipline,
    count(*) FILTER (WHERE NOT c.is_hidden)::bigint,
    count(*) FILTER (WHERE c.is_hidden)::bigint,
    count(*) FILTER (WHERE NOT c.is_hidden AND (c.latitude IS NULL OR c.latitude = 0))::bigint,
    count(*) FILTER (WHERE NOT c.is_hidden AND COALESCE(c.city, '') = '')::bigint,
    count(*) FILTER (WHERE NOT c.is_hidden AND COALESCE(c.postal_code, '') = '')::bigint,
    count(*) FILTER (WHERE concat_ws(' ', c.name, c.address, c.acronym) ~ '&(#[0-9]+|[a-z]+);')::bigint,
    count(*) FILTER (WHERE concat_ws(' ', c.address, c.address_complement) ~* '(^|\s)(chez|c/o)\s')::bigint,
    count(*) FILTER (WHERE NOT c.is_hidden AND c.phone IS NULL AND c.email IS NULL AND c.website IS NULL)::bigint,
    (count(*) FILTER (WHERE NOT c.is_hidden)
      - count(DISTINCT lower(c.name) || COALESCE(c.postal_code, '') || lower(COALESCE(c.address, ''))) FILTER (WHERE NOT c.is_hidden))::bigint,
    count(*) FILTER (WHERE c.claimed_by_club)::bigint,
    (max(c.scraped_at) AT TIME ZONE 'Europe/Paris')::date,
    count(*) FILTER (WHERE NOT c.is_hidden AND COALESCE(c.address, '') = '' AND COALESCE(c.postal_code, '') = '' AND COALESCE(c.city, '') = '')::bigint,
    count(*) FILTER (WHERE (c.phone IS NOT NULL AND length(regexp_replace(c.phone, '\D', '', 'g')) NOT BETWEEN 9 AND 13)
      OR (c.email IS NOT NULL AND c.email !~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$')
      OR (c.website IS NOT NULL AND c.website !~* '^(https?://)?([^\s/]+\.[a-z]{2,}|\d{1,3}(\.\d{1,3}){3})'))::bigint,
    count(*) FILTER (WHERE private.dept_from_cp(c.postal_code) IS NOT NULL AND c.department_code IS NOT NULL
      AND c.department_code <> '99' AND c.department_code <> private.dept_from_cp(c.postal_code)
      AND NOT (c.department_code = '971' AND c.postal_code ~ '^977'))::bigint,
    count(*) FILTER (WHERE c.latitude IS NOT NULL AND (
      (c.department_code ~ '^([0-9]{2}|2[AB])$' AND private.zone_from_gps(c.latitude, c.longitude) <> 'METRO')
      OR (c.department_code ~ '^97[0-6]$' AND private.zone_from_gps(c.latitude, c.longitude) = 'METRO')))::bigint
  FROM public.clubs c
  WHERE c.federation_code IS NOT NULL
  GROUP BY c.federation_code, c.discipline;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_federation_quality() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_federation_quality() TO authenticated, service_role;
-- 12. Note d'audit par fédé (visible dans Admin > Suivi data).
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFF', 'Audit 24/12/2026. Corrigé (0053-0054) : 378 adresses perso vidées; 669 doublons masqués; 12 fiches qui ne sont pas des clubs masquées; 147 villes ou codes postaux factices corrigés; 2 positions vérifiées (outre-mer / hors territoire); 49 contacts mal formés corrigés ou vidés. Reste : 1564 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFE-EQ', 'Audit 24/12/2026. Corrigé (0053-0054) : 179 adresses perso vidées; 4 doublons masqués; 7 contacts mal formés corrigés ou vidés. Reste : 19 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFT', 'Audit 24/12/2026. Corrigé (0053-0054) : 4 adresses perso vidées; 11 contacts mal formés corrigés ou vidés. Reste : 294 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFBB', 'Audit 24/12/2026. Corrigé (0053-0054) : 26 adresses perso vidées; 6 doublons masqués; 6 fiches qui ne sont pas des clubs masquées; 5 positions vérifiées (outre-mer / hors territoire); 28 contacts mal formés corrigés ou vidés. Reste : 26 clubs sans aucune localisation (à rescraper); 365 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFKDA', 'Audit 24/12/2026. Corrigé (0053-0054) : 16 contacts mal formés corrigés ou vidés. Reste : 1057 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFJDA', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 adresses perso vidées; 1 villes ou codes postaux factices corrigés; 20 contacts mal formés corrigés ou vidés. Reste : 7 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFTT', 'Audit 24/12/2026. Corrigé (0053-0054) : 3 contacts mal formés corrigés ou vidés. Reste : 91 clubs sans aucune localisation (à rescraper); 8 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFRP', 'Audit 24/12/2026. Corrigé (0053-0054) : 26 adresses perso vidées; 3 villes ou codes postaux factices corrigés; 8 contacts mal formés corrigés ou vidés. Reste : 31 clubs sans aucune localisation (à rescraper); 76 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSA-AD', 'Audit 24/12/2026. Corrigé (0053-0054) : 53 adresses perso vidées; 4 doublons masqués; 18 départements recalculés; 1 positions vérifiées (outre-mer / hors territoire); 26 contacts mal formés corrigés ou vidés. Reste : 822 clubs sans aucune localisation (à rescraper); 182 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFVELO', 'Audit 24/12/2026. Corrigé (0053-0054) : 5 adresses perso vidées; 11 contacts mal formés corrigés ou vidés. Reste : 10 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFESSM', 'Audit 24/12/2026. Corrigé (0053-0054) : 9 adresses perso vidées; 1 clubs à l''étranger masqués; 22 villes ou codes postaux factices corrigés; 1 positions vérifiées (outre-mer / hors territoire); 16 contacts mal formés corrigés ou vidés. Reste : 23 clubs sans aucune localisation (à rescraper); 456 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFC', 'Audit 24/12/2026. Corrigé (0053-0054) : 73 adresses perso vidées; 22 contacts mal formés corrigés ou vidés. Reste : 2 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFHB', 'Audit 24/12/2026. Corrigé (0053-0054) : 7 adresses perso vidées; 1 villes ou codes postaux factices corrigés; 64 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFR', 'Audit 24/12/2026. Corrigé (0053-0054) : 3 adresses perso vidées; 4 villes ou codes postaux factices corrigés; 1 positions vérifiées (outre-mer / hors territoire); 21 contacts mal formés corrigés ou vidés. Reste : 230 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFBAD', 'Audit 24/12/2026. Corrigé (0053-0054) : 4 contacts mal formés corrigés ou vidés. Reste : 1 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFN', 'Audit 24/12/2026. Corrigé (0053-0054) : 5 textes avec codes HTML corrigés; 11 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFTIR', 'Audit 24/12/2026. Corrigé (0053-0054) : 69 adresses perso vidées. Reste : 116 clubs sans aucune localisation (à rescraper); 1623 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFTA', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 adresses perso vidées; 3 contacts mal formés corrigés ou vidés. Reste : 5 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFKMDA', 'Audit 24/12/2026. Corrigé (0053-0054) : 17 adresses perso vidées; 15 positions vérifiées (outre-mer / hors territoire); 3 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFGYM', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 doublons masqués. Reste : 389 clubs sans aucune localisation (à rescraper); 1365 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFVB', 'Audit 24/12/2026. Aucune erreur détectée. Reste : 1327 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFVOILE', 'Audit 24/12/2026. Corrigé (0053-0054) : 46 adresses perso vidées; 79 doublons masqués; 2 contacts mal formés corrigés ou vidés. Reste : 1 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFM', 'Audit 24/12/2026. Corrigé (0053-0054) : 6 adresses perso vidées. Reste : 1185 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFDANSE', 'Audit 24/12/2026. Corrigé (0053-0054) : 9 adresses perso vidées; 4 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFB', 'Audit 24/12/2026. Corrigé (0053-0054) : 7 contacts mal formés corrigés ou vidés. Reste : 410 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFME', 'Audit 24/12/2026. Corrigé (0053-0054) : 2 adresses perso vidées. Reste : 56 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFE-ECH', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 adresses perso vidées; 18 positions vérifiées (outre-mer / hors territoire); 1 contacts mal formés corrigés ou vidés. Reste : 367 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFTRI', 'Audit 24/12/2026. Corrigé (0053-0054) : 3 adresses perso vidées; 12 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFAAA', 'Audit 24/12/2026. Corrigé (0053-0054) : 5 adresses perso vidées; 1 textes avec codes HTML corrigés; 4 doublons masqués; 18 positions vérifiées (outre-mer / hors territoire). Reste : 3 clubs sans aucune localisation (à rescraper); 262 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FAEMC', 'Audit 24/12/2026. Corrigé (0053-0054) : 2 villes ou codes postaux factices corrigés; 4 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFAM', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 départements recalculés; 2 contacts mal formés corrigés ou vidés. Reste : 2 clubs sans aucune localisation (à rescraper); 332 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFCK', 'Audit 24/12/2026. Corrigé (0053-0054) : 5 adresses perso vidées; 7 doublons masqués; 2 départements recalculés; 2 positions vérifiées (outre-mer / hors territoire); 5 contacts mal formés corrigés ou vidés. Reste : 1 clubs sans aucune localisation (à rescraper); 45 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFS-SKI', 'Audit 24/12/2026. Corrigé (0053-0054) : 22 adresses perso vidées; 7 textes avec codes HTML corrigés. Reste : 12 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFGOLF', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 départements recalculés; 3 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFRS', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 adresses perso vidées; 1 villes ou codes postaux factices corrigés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFE', 'Audit 24/12/2026. Corrigé (0053-0054) : 12 adresses perso vidées; 41 contacts mal formés corrigés ou vidés. Reste : 1 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFPS', 'Audit 24/12/2026. Corrigé (0053-0054) : 2 adresses perso vidées; 8 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFB-BIL', 'Audit 24/12/2026. Corrigé (0053-0054) : 5 adresses perso vidées; 14 textes avec codes HTML corrigés; 2 villes ou codes postaux factices corrigés; 1 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSBFDA', 'Audit 24/12/2026. Corrigé (0053-0054) : 3 textes avec codes HTML corrigés; 1 positions vérifiées (outre-mer / hors territoire); 1 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFPLUM', 'Audit 24/12/2026. Corrigé (0053-0054) : 21 adresses perso vidées; 1 villes ou codes postaux factices corrigés; 1 positions vérifiées (outre-mer / hors territoire). Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFDTB', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 contacts mal formés corrigés ou vidés. Reste : 506 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFVL', 'Audit 24/12/2026. Corrigé (0053-0054) : 149 adresses perso vidées; 2 contacts mal formés corrigés ou vidés. Reste : 63 clubs sans aucune localisation (à rescraper); 46 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFH-HDSP', 'Audit 24/12/2026. Corrigé (0053-0054) : 4 adresses perso vidées; 2 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFTDA', 'Audit 24/12/2026. Corrigé (0053-0054) : 4 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFCAM', 'Audit 24/12/2026. Corrigé (0053-0054) : 57 adresses perso vidées; 2 clubs à l''étranger masqués; 8 contacts mal formés corrigés ou vidés. Reste : 5 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFAVIRON', 'Audit 24/12/2026. Corrigé (0053-0054) : 2 adresses perso vidées; 1 doublons masqués; 2 contacts mal formés corrigés ou vidés. Reste : 3 clubs sans aucune localisation (à rescraper); 1 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFS', 'Audit 24/12/2026. Corrigé (0053-0054) : 75 adresses perso vidées. Reste : 25 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFA-AERO', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 adresses perso vidées. Reste : 1 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFL', 'Audit 24/12/2026. Corrigé (0053-0054) : 14 adresses perso vidées; 1 textes avec codes HTML corrigés. Reste : 1 clubs sans aucune localisation (à rescraper). Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSA', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 contacts mal formés corrigés ou vidés. Reste : 1 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSS', 'Audit 24/12/2026. Corrigé (0053-0054) : 4 adresses perso vidées; 4 contacts mal formés corrigés ou vidés. Reste : 1 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFFA', 'Audit 24/12/2026. Corrigé (0053-0054) : 4 positions vérifiées (outre-mer / hors territoire). Reste : 2 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFHM', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 adresses perso vidées; 3 positions vérifiées (outre-mer / hors territoire); 3 contacts mal formés corrigés ou vidés. Reste : 1 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSQUASH', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 adresses perso vidées; 1 doublons masqués; 5 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSURF', 'Audit 24/12/2026. Corrigé (0053-0054) : 12 textes avec codes HTML corrigés. Reste : 225 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSLC', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 positions vérifiées (outre-mer / hors territoire). Reste : 22 clubs sans aucune localisation (à rescraper); 222 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFCO', 'Audit 24/12/2026. Corrigé (0053-0054) : 4 adresses perso vidées; 2 positions vérifiées (outre-mer / hors territoire). Reste : 3 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFBS', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFH', 'Audit 24/12/2026. Corrigé (0053-0054) : 58 doublons masqués. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFDF', 'Audit 24/12/2026. Corrigé (0053-0054) : 11 adresses perso vidées. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFR13', 'Audit 24/12/2026. Corrigé (0053-0054) : 4 adresses perso vidées. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSG', 'Audit 24/12/2026. Aucune erreur détectée. Reste : 5 clubs sans aucune localisation (à rescraper); 18 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFVV', 'Audit 24/12/2026. Corrigé (0053-0054) : 5 départements recalculés; 1 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFP-PARA', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFVRC', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 adresses perso vidées. Reste : 24 clubs sans aucune localisation (à rescraper); 119 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFSNW', 'Audit 24/12/2026. Corrigé (0053-0054) : 3 contacts mal formés corrigés ou vidés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFHG', 'Audit 24/12/2026. Aucune erreur détectée. Reste : 4 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFPM', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 départements recalculés. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFST', 'Audit 24/12/2026. Aucune erreur détectée. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFP', 'Audit 24/12/2026. Corrigé (0053-0054) : 1 villes ou codes postaux factices corrigés; 2 contacts mal formés corrigés ou vidés. Reste : 1 clubs sans aucune localisation (à rescraper). Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, check_note, updated_at) VALUES ('FFBAP', 'Audit 24/12/2026. Aucune erreur détectée. Reste : 29 clubs sans aucun contact. Nombre de clubs pas encore recompté sur l''annuaire officiel.', now())
  ON CONFLICT (sigle) DO UPDATE SET check_note = EXCLUDED.check_note, updated_at = now();
