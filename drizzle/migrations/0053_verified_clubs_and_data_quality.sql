-- 24/12/2026 : contrôle des fiches vérifiées par les clubs, tableau de bord qualité des imports,
-- et premières corrections issues de la vérification fédé par fédé (Char à voile).
-- Chaque club corrigé est d'abord copié dans clubs_cleanup_backup (retour arrière possible).

-- 1. Badge « Fiche vérifiée par le club » : retirer ou remettre depuis l'admin.
CREATE OR REPLACE FUNCTION public.admin_set_club_verified(p_club uuid, p_verified boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT COALESCE(private.has_role(auth.uid(), 'admin'::text), false) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  UPDATE public.clubs
  SET claimed_by_club = p_verified,
      club_verified_at = CASE WHEN p_verified THEN COALESCE(club_verified_at, now()) ELSE NULL END
  WHERE id = p_club;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_set_club_verified(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_club_verified(uuid, boolean) TO authenticated, service_role;

-- 2. Qualité des imports, par code fédération et discipline (clubs masqués compris).
CREATE OR REPLACE FUNCTION public.admin_federation_quality()
RETURNS TABLE(federation_code text, discipline text, clubs bigint, hidden bigint, no_gps bigint, no_city bigint,
  no_postal_code bigint, html_entities bigint, personal_address bigint, no_contact bigint, duplicates bigint,
  verified bigint, last_scraped date)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT COALESCE(private.has_role(auth.uid(), 'admin'::text), false) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT c.federation_code, c.discipline,
    count(*)::bigint,
    count(*) FILTER (WHERE c.is_hidden)::bigint,
    count(*) FILTER (WHERE c.latitude IS NULL OR c.latitude = 0)::bigint,
    count(*) FILTER (WHERE COALESCE(c.city, '') = '')::bigint,
    count(*) FILTER (WHERE COALESCE(c.postal_code, '') = '')::bigint,
    count(*) FILTER (WHERE concat_ws(' ', c.name, c.address, c.acronym) ~ '&(#[0-9]+|[a-z]+);')::bigint,
    count(*) FILTER (WHERE concat_ws(' ', c.address, c.address_complement) ~* '(^|\s)(chez|c/o)\s')::bigint,
    count(*) FILTER (WHERE c.phone IS NULL AND c.email IS NULL AND c.website IS NULL)::bigint,
    (count(*) - count(DISTINCT lower(c.name) || COALESCE(c.postal_code, '')))::bigint,
    count(*) FILTER (WHERE c.claimed_by_club)::bigint,
    (max(c.scraped_at) AT TIME ZONE 'Europe/Paris')::date
  FROM public.clubs c
  WHERE c.federation_code IS NOT NULL
  GROUP BY c.federation_code, c.discipline;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_federation_quality() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_federation_quality() TO authenticated, service_role;

-- 3. Suivi de la vérification de chaque fédé contre son annuaire officiel.
ALTER TABLE public.federation_scraping_status
  ADD COLUMN IF NOT EXISTS source_checked_on date,
  ADD COLUMN IF NOT EXISTS check_note text;

-- 4. Adresses personnelles (« chez M. X », « C/O Mme Y ») : jamais publiées. Adresse vidée et position
--    remise à zéro (le géocodage la replacera sur la commune). « Chez le / la / les … » (lieux-dits) épargnés.
WITH t AS (
  SELECT id, address, address_complement, latitude, longitude, position_checked_at FROM public.clubs
  WHERE (address ~* '(^|\s)(chez|c/o)\s' AND address !~* 'chez (le |la |les |l'')')
     OR (address_complement ~* '(^|\s)(chez|c/o)\s' AND address_complement !~* 'chez (le |la |les |l'')')
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'adresse_perso', jsonb_build_object('address', address, 'address_complement', address_complement,
    'latitude', latitude, 'longitude', longitude, 'position_checked_at', position_checked_at) FROM t
)
UPDATE public.clubs c
SET address = CASE WHEN t.address ~* '(^|\s)(chez|c/o)\s' THEN NULL ELSE c.address END,
    address_complement = CASE WHEN t.address_complement ~* '(^|\s)(chez|c/o)\s' THEN NULL ELSE c.address_complement END,
    latitude = NULL, longitude = NULL, position_checked_at = NULL, geocode_failed = false
FROM t WHERE c.id = t.id;

-- 5. Codes HTML restés dans les textes importés (&#39; &amp; &nbsp; &rsquo;…) : remplacés par le vrai caractère.
CREATE OR REPLACE FUNCTION private.decode_html_entities(t text) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN t IS NULL OR t !~ '&(#[0-9]+|[a-z]+);' THEN t ELSE
    replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(t,
      '&nbsp;', ' '), '&rsquo;', '’'), '&#039;', ''''), '&#39;', ''''), '&#44;', ','), '&#8211;', '–'),
      '&eacute;', 'é'), '&lt;', '<'), '&gt;', '>'), '&quot;', '"'), '&apos;', ''''), '&amp;', '&')
  END
$$;
WITH t AS (
  SELECT id, name, address, acronym, address_complement, description FROM public.clubs
  WHERE concat_ws(' ', name, address, acronym, address_complement, description) ~ '&(#[0-9]+|[a-z]+);'
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before)
  SELECT id, 'entites_html', jsonb_build_object('name', name, 'address', address, 'acronym', acronym,
    'address_complement', address_complement, 'description', description) FROM t
)
UPDATE public.clubs c
SET name = private.decode_html_entities(c.name), address = private.decode_html_entities(c.address),
    acronym = private.decode_html_entities(c.acronym), address_complement = private.decode_html_entities(c.address_complement),
    description = private.decode_html_entities(c.description)
FROM t WHERE c.id = t.id;

-- 6. Char à voile (FFCV), vérifié le 24/12/2026 contre l'annuaire officiel (ffcv.org, 76 clubs) :
--    73 en base, 3 clubs ajoutés depuis l'import du 07/11 ; villes manquantes complétées.
INSERT INTO public.clubs (federation_code, external_id, name, discipline, address, postal_code, city, department_code,
  region, latitude, longitude, phone, email, website, source_url, scraped_at)
SELECT v.* FROM (VALUES
  ('FFCV', '281', 'Club Nautique de Trouville Hennequeville (CNTH)', 'Char à voile', 'Digue des Roches Noires', '14360',
   'Trouville-sur-Mer', '14', 'Normandie', 49.3764836, 0.0868760, '02 31 88 13 59', 'cnth@cnth.org', 'https://www.cnth.org',
   'https://ffcv.org/index.php/trouver-un-club/', now()),
  ('FFCV', '373', 'Club Nautique Stellien', 'Char à voile', '45 avenue de la Digue', '62780', 'Cucq', '62',
   'Hauts-de-France', 50.4792403, 1.5768284, '03 21 84 69 77', 'clubnautiquestella@gmail.com', 'https://www.cnstellien.fr/',
   'https://ffcv.org/index.php/trouver-un-club/', now()),
  ('FFCV', '372', 'Communauté de communes de la Côte d''Albâtre', 'Char à voile', '48 bis route de Veulettes', '76450',
   'Cany-Barville', '76', 'Normandie', 49.7929830, 0.6390350, '02 35 57 93 20', 'sports@cote-albatre.com', NULL,
   'https://ffcv.org/index.php/trouver-un-club/', now())
) AS v(federation_code, external_id, name, discipline, address, postal_code, city, department_code, region, latitude,
  longitude, phone, email, website, source_url, scraped_at)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND c.external_id = v.external_id);

UPDATE public.clubs c SET city = v.city
FROM (VALUES ('239', 'Vauville'), ('268', 'Leucate'), ('330', 'Sainte-Marie-du-Mont'), ('279', 'Saint-Hilaire-de-Riez'),
  ('293', 'Colleville-sur-Mer'), ('313', 'Le Grand-Village-Plage'), ('331', 'La Faute-sur-Mer'), ('248', 'Les Pieux'))
  AS v(external_id, city)
WHERE c.federation_code = 'FFCV' AND c.external_id = v.external_id AND COALESCE(c.city, '') = '';

INSERT INTO public.federation_scraping_status (sigle, status, source_total, source_checked_on, check_note, updated_at)
VALUES ('FFCV', 'done', 76, DATE '2026-12-24',
  '76 clubs sur ffcv.org, 76 en base après ajout de 3 clubs (CNTH, Club Nautique Stellien, CC Côte d''Albâtre) et correction de 8 villes.', now())
ON CONFLICT (sigle) DO UPDATE SET status = EXCLUDED.status, source_total = EXCLUDED.source_total,
  source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
