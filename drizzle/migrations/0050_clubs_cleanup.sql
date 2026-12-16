-- Nettoyage de la base clubs (16/12/2026) : clubs étrangers, adresses bidon, codes postaux mal formés,
-- coordonnées GPS fausses. Chaque club modifié est d'abord copié dans clubs_cleanup_backup (retour arrière possible).

CREATE TABLE IF NOT EXISTS public.clubs_cleanup_backup (
  club_id uuid NOT NULL,
  reason text NOT NULL,
  before jsonb NOT NULL,
  cleaned_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.clubs_cleanup_backup ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.clubs_cleanup_backup FROM anon, authenticated;

-- 1. Clubs étrangers (Andorre, Belgique, Espagne, Italie, Luxembourg, Suisse, Québec, Madagascar, Maldives,
--    Togo, Djibouti) : masqués, jamais supprimés. Monaco n'est pas concerné.
WITH t AS (
  SELECT id FROM public.clubs WHERE NOT is_hidden AND name <> 'Polo Club Courchevel' AND (
    postal_code ~* '^(L-?\d|CH[- ]?\d|AD\d|QC |B \d|E[- ]\d)' OR postal_code IN ('13BP222', '207', '100')
    OR upper(city) IN ('GENEVE', 'GENÈVE', 'LUXEMBOURG', 'CANILLO', 'HELL-VILLE', 'LOME', 'SALUZZO', 'DJIBOUTI', 'MALE',
      'DUDELANGE', 'KOPSTAL', 'ENCAMP', 'ANDORRE-LA-VIEILLE', 'LOUVEIGNE', 'SAINT JEAN SUR RICHELIEU', 'ROSES',
      'PORT DE LA SELVA', 'L ESTARTIT'))
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT c.id, 'etranger', jsonb_build_object('is_hidden', c.is_hidden) FROM public.clubs c JOIN t USING (id)
)
UPDATE public.clubs c SET is_hidden = true FROM t WHERE c.id = t.id;

-- 2. Adresses bidon (« x, x », « X, X », « *, * », « , », « . », « --- »…) : vidées.
WITH t AS (
  SELECT id, address FROM public.clubs
  WHERE address IS NOT NULL AND regexp_replace(lower(address), '[x*.,;:\s/_-]', '', 'g') = ''
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'adresse_bidon', jsonb_build_object('address', address) FROM t
)
UPDATE public.clubs c SET address = NULL FROM t WHERE c.id = t.id;

-- 3. Ville précédée du code postal (« 60207 COMPIEGNE ») : code postal et ville séparés, position à refaire.
WITH t AS (
  SELECT id, city, postal_code, latitude, longitude FROM public.clubs WHERE city ~ '^\s*\d{5}\s+\S'
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'ville_avec_cp', jsonb_build_object('city', city, 'postal_code', postal_code, 'latitude', latitude, 'longitude', longitude) FROM t
)
UPDATE public.clubs c
SET postal_code = substring(t.city FROM '^\s*(\d{5})'),
    city = btrim(regexp_replace(t.city, '^\s*\d{5}\s+', '')),
    latitude = NULL, longitude = NULL, geocode_failed = false, position_checked_at = NULL
FROM t WHERE c.id = t.id;

-- 4. Codes postaux mal formés (« 24 000 », « 05000 Gap », lettre O au lieu de 0) : corrigés, position à refaire.
WITH t AS (
  SELECT id, postal_code, latitude, longitude FROM public.clubs
  WHERE postal_code ~ '^\d{2}\s\d{3}$' OR postal_code ~ '^\d{5}\s+\S' OR (postal_code ~ '^[\dO]{5}$' AND postal_code ~ 'O')
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'code_postal', jsonb_build_object('postal_code', postal_code, 'latitude', latitude, 'longitude', longitude) FROM t
)
UPDATE public.clubs c
SET postal_code = left(replace(regexp_replace(t.postal_code, '\s', '', 'g'), 'O', '0'), 5),
    latitude = NULL, longitude = NULL, geocode_failed = false, position_checked_at = NULL
FROM t WHERE c.id = t.id;

-- 5. Coordonnées GPS : Nouméa saisi au mauvais signe (hémisphère nord), et toutes les positions remises
--    « à vérifier » pour repasser l'outil de contrôle (/admin > Clubs et données > Vérifier les positions),
--    qui efface celles à plus de 30 km de leur commune ; « Géocoder » les recalcule ensuite.
WITH t AS (
  SELECT id, latitude, longitude FROM public.clubs WHERE postal_code LIKE '988%' AND latitude > 0
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'gps_signe', jsonb_build_object('latitude', latitude, 'longitude', longitude) FROM t
)
UPDATE public.clubs c SET latitude = -abs(c.latitude) FROM t WHERE c.id = t.id;

UPDATE public.clubs SET position_checked_at = NULL WHERE latitude IS NOT NULL AND position_checked_at IS NOT NULL;
