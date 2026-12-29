-- Copie légère des clubs visibles, pour la carte, la recherche et les compteurs (la table clubs a 90 colonnes).
-- Tenue à jour par trigger. Dans private : lue seulement par les fonctions ci-dessous, qui appliquent la règle de publication.
CREATE TABLE IF NOT EXISTS private.club_lite (
  id uuid PRIMARY KEY, federation_code text, discipline text, name text, city text, postal_code text, region text,
  latitude double precision, longitude double precision, sub_disciplines text[], dance_families text[], scraped_at timestamptz, department_code text);
ALTER TABLE private.club_lite ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.club_lite FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.club_lite_sync() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $f$
BEGIN
  IF TG_OP = 'DELETE' THEN DELETE FROM private.club_lite WHERE id = OLD.id; RETURN NULL; END IF;
  IF NEW.is_hidden THEN DELETE FROM private.club_lite WHERE id = NEW.id; RETURN NULL; END IF;
  INSERT INTO private.club_lite VALUES (NEW.id, NEW.federation_code, NEW.discipline, NEW.name, NEW.city, NEW.postal_code, NEW.region, NEW.latitude, NEW.longitude, NEW.sub_disciplines, NEW.dance_families, NEW.scraped_at, NEW.department_code)
  ON CONFLICT (id) DO UPDATE SET federation_code = EXCLUDED.federation_code, discipline = EXCLUDED.discipline, name = EXCLUDED.name, city = EXCLUDED.city, postal_code = EXCLUDED.postal_code, region = EXCLUDED.region,
    latitude = EXCLUDED.latitude, longitude = EXCLUDED.longitude, sub_disciplines = EXCLUDED.sub_disciplines, dance_families = EXCLUDED.dance_families, scraped_at = EXCLUDED.scraped_at, department_code = EXCLUDED.department_code;
  RETURN NULL;
END $f$;
REVOKE ALL ON FUNCTION private.club_lite_sync() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_club_lite ON public.clubs;
CREATE TRIGGER trg_club_lite AFTER INSERT OR DELETE OR UPDATE OF federation_code, discipline, name, city, postal_code, department_code, region, latitude, longitude, sub_disciplines, dance_families, scraped_at, is_hidden ON public.clubs
  FOR EACH ROW EXECUTE FUNCTION private.club_lite_sync();
INSERT INTO private.club_lite SELECT id, federation_code, discipline, name, city, postal_code, region, latitude, longitude, sub_disciplines, dance_families, scraped_at, department_code
  FROM public.clubs WHERE NOT is_hidden ORDER BY latitude, longitude ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS club_lite_geo ON private.club_lite (latitude, longitude);
CREATE INDEX IF NOT EXISTS club_lite_disc ON private.club_lite (discipline);

-- Bulles de la carte.
CREATE OR REPLACE FUNCTION public.map_club_clusters(p_lat_min double precision, p_lat_max double precision, p_lng_min double precision, p_lng_max double precision, p_precision double precision, p_disciplines text[] DEFAULT NULL::text[], p_postal_prefixes text[] DEFAULT NULL::text[], p_location text DEFAULT NULL::text, p_sub_discipline text DEFAULT NULL::text)
RETURNS TABLE(lat double precision, lng double precision, cnt bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  SELECT avg(c.latitude), avg(c.longitude), count(*)::bigint FROM private.club_lite c
  WHERE c.latitude BETWEEN p_lat_min AND p_lat_max AND c.longitude BETWEEN p_lng_min AND p_lng_max AND c.latitude <> 0 AND c.longitude <> 0
    AND ((SELECT private.is_admin()) OR c.federation_code IN (SELECT fp.federation_code FROM federation_publication fp WHERE fp.authorized))
    AND (p_disciplines IS NULL OR cardinality(p_disciplines) = 0 OR c.discipline = ANY (p_disciplines))
    AND (p_sub_discipline IS NULL OR btrim(p_sub_discipline) = '' OR (CASE WHEN c.discipline = 'Danse' THEN c.dance_families ELSE c.sub_disciplines END) @> ARRAY[p_sub_discipline])
    AND (p_postal_prefixes IS NULL OR cardinality(p_postal_prefixes) = 0 OR EXISTS (SELECT 1 FROM unnest(p_postal_prefixes) p WHERE starts_with(c.postal_code, p)))
    AND (p_location IS NULL OR btrim(p_location) = '' OR c.city ILIKE '%' || btrim(p_location) || '%' OR c.postal_code ILIKE btrim(p_location) || '%')
  GROUP BY floor(c.latitude / p_precision), floor(c.longitude / p_precision)
$function$;

-- Recherche autour d'un point : distance au lieu le plus proche du club, position renvoyée = celle du club.
CREATE OR REPLACE FUNCTION public.clubs_near(p_lat double precision, p_lng double precision, p_radius_km double precision DEFAULT 30, p_disciplines text[] DEFAULT NULL::text[], p_sub text DEFAULT NULL::text, p_region text DEFAULT NULL::text, p_limit integer DEFAULT 100, p_offset integer DEFAULT 0)
RETURNS TABLE(club jsonb, distance_km double precision, total bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  WITH b AS (
    SELECT r AS radius, r / 111.0 AS dlat, r / (111.0 * cos(radians(p_lat))) AS dlng FROM (SELECT LEAST(GREATEST(COALESCE(p_radius_km, 30), 0), 500) AS r) x
  ), pos AS (
    SELECT c.id, c.latitude AS la, c.longitude AS lo FROM private.club_lite c, b
    WHERE c.latitude BETWEEN p_lat - b.dlat AND p_lat + b.dlat AND c.longitude BETWEEN p_lng - b.dlng AND p_lng + b.dlng
    UNION ALL
    SELECT e.club_id, e.latitude, e.longitude FROM club_extra_pins e, b
    WHERE e.latitude BETWEEN p_lat - b.dlat AND p_lat + b.dlat AND e.longitude BETWEEN p_lng - b.dlng AND p_lng + b.dlng
  ), n AS (
    SELECT id, min(12742 * asin(sqrt(LEAST(1, power(sin(radians(la - p_lat) / 2), 2) + cos(radians(p_lat)) * cos(radians(la)) * power(sin(radians(lo - p_lng) / 2), 2))))) AS d FROM pos GROUP BY id
  ), f AS (
    SELECT c.id, n.d, count(*) OVER () AS total FROM n JOIN private.club_lite c ON c.id = n.id, b
    WHERE n.d <= b.radius
      AND ((SELECT private.is_admin()) OR c.federation_code IN (SELECT fp.federation_code FROM federation_publication fp WHERE fp.authorized))
      AND (p_disciplines IS NULL OR cardinality(p_disciplines) = 0 OR c.discipline = ANY(p_disciplines))
      AND (p_sub IS NULL OR p_sub = ANY(c.sub_disciplines) OR p_sub = ANY(c.dance_families))
      AND (p_region IS NULL OR p_region = '' OR p_region = 'all' OR c.region ILIKE '%' || p_region || '%')
    ORDER BY n.d, c.id LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 1000) OFFSET GREATEST(COALESCE(p_offset, 0), 0)
  )
  SELECT to_jsonb(cp), f.d, f.total FROM f JOIN club_points_public cp ON cp.id = f.id ORDER BY f.d, f.id;
$function$;

-- Liste liée à la carte.
CREATE OR REPLACE FUNCTION public.clubs_in_view(p_lat_min double precision, p_lat_max double precision, p_lng_min double precision, p_lng_max double precision, p_lat double precision, p_lng double precision, p_disciplines text[] DEFAULT NULL::text[], p_sub text DEFAULT NULL::text, p_q text DEFAULT NULL::text, p_limit integer DEFAULT 100, p_offset integer DEFAULT 0)
RETURNS TABLE(club jsonb, distance_km double precision, total bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  WITH f AS (
    SELECT c.id, 12742 * asin(sqrt(LEAST(1, power(sin(radians(c.latitude - p_lat) / 2), 2) + cos(radians(p_lat)) * cos(radians(c.latitude)) * power(sin(radians(c.longitude - p_lng) / 2), 2)))) AS d, count(*) OVER () AS total
    FROM private.club_lite c
    WHERE c.latitude BETWEEN p_lat_min AND p_lat_max AND c.longitude BETWEEN p_lng_min AND p_lng_max AND c.latitude <> 0
      AND ((SELECT private.is_admin()) OR c.federation_code IN (SELECT fp.federation_code FROM federation_publication fp WHERE fp.authorized))
      AND (p_disciplines IS NULL OR cardinality(p_disciplines) = 0 OR c.discipline = ANY(p_disciplines))
      AND (p_sub IS NULL OR p_sub = ANY(c.sub_disciplines) OR p_sub = ANY(c.dance_families))
      AND (p_q IS NULL OR btrim(p_q) = '' OR c.name ILIKE '%' || btrim(p_q) || '%' OR c.city ILIKE '%' || btrim(p_q) || '%' OR c.postal_code ILIKE '%' || btrim(p_q) || '%')
    ORDER BY d, c.id LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 1000) OFFSET GREATEST(COALESCE(p_offset, 0), 0)
  )
  SELECT to_jsonb(cp), f.d, f.total FROM f JOIN club_points_public cp ON cp.id = f.id ORDER BY f.d, f.id;
$function$;

-- Compteurs (sports, fédérations, accueil), calculés sur la table légère.
CREATE OR REPLACE FUNCTION private.available_disciplines_live() RETURNS TABLE(discipline text, clubs integer, subs jsonb) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  WITH base AS (
    SELECT c.id, c.discipline, c.sub_disciplines, c.dance_families FROM private.club_lite c
    WHERE btrim(c.discipline) <> '' AND ((SELECT private.is_admin()) OR c.federation_code IN (SELECT fp.federation_code FROM federation_publication fp WHERE fp.authorized))
  ), sub_vals AS (
    SELECT s.discipline, jsonb_object_agg(s.v, s.n) AS subs FROM (
      SELECT u.discipline, u.v, count(DISTINCT u.id)::int AS n FROM (
        SELECT b.id, b.discipline, unnest(b.sub_disciplines) AS v FROM base b UNION ALL SELECT b.id, b.discipline, unnest(b.dance_families) FROM base b) u
      WHERE btrim(u.v) <> '' GROUP BY 1, 2) s GROUP BY 1
  )
  SELECT c.discipline, c.n, COALESCE(sv.subs, '{}'::jsonb) FROM (SELECT b.discipline, count(*)::int AS n FROM base b GROUP BY 1) c LEFT JOIN sub_vals sv USING (discipline);
$function$;
CREATE OR REPLACE FUNCTION private.federation_club_stats_live() RETURNS TABLE(federation_code text, discipline text, clubs bigint, subs text[]) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  WITH base AS (
    SELECT c.federation_code, c.discipline, CASE WHEN c.discipline = 'Danse' THEN c.dance_families ELSE c.sub_disciplines END AS s FROM private.club_lite c
    WHERE (SELECT private.is_admin()) OR c.federation_code IN (SELECT fp.federation_code FROM federation_publication fp WHERE fp.authorized)
  ), sv AS (SELECT u.federation_code, u.discipline, array_agg(DISTINCT u.v ORDER BY u.v) AS subs FROM (SELECT b.federation_code, b.discipline, unnest(b.s) AS v FROM base b) u WHERE btrim(u.v) <> '' GROUP BY 1, 2)
  SELECT c.federation_code, c.discipline, c.n, COALESCE(sv.subs, '{}'::text[]) FROM (SELECT b.federation_code, b.discipline, count(*) AS n FROM base b GROUP BY 1, 2) c LEFT JOIN sv ON sv.federation_code = c.federation_code AND sv.discipline IS NOT DISTINCT FROM c.discipline;
$function$;
CREATE OR REPLACE FUNCTION private.home_stats_live() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  WITH c AS MATERIALIZED (SELECT l.id, l.federation_code, l.city, l.scraped_at FROM private.club_lite l WHERE (SELECT private.is_admin()) OR l.federation_code IN (SELECT fp.federation_code FROM federation_publication fp WHERE fp.authorized)
  ), s AS (SELECT count(*) AS n, count(DISTINCT s.club_id) AS k FROM club_schedules s WHERE s.club_id IN (SELECT id FROM c)
  ), a AS (SELECT count(*) AS n, count(DISTINCT federation_code) AS f, count(DISTINCT NULLIF(lower(btrim(city)), '')) AS v, max(scraped_at) AS m FROM c)
  SELECT jsonb_build_object('clubs', a.n, 'federations_covered', a.f, 'federations_total', (SELECT count(*) FROM federations_sportives), 'cities', a.v,
    'schedules', s.n, 'venues', (SELECT count(*) FROM club_venues v WHERE v.club_id IN (SELECT id FROM c)), 'clubs_with_schedules', s.k, 'last_update', a.m) FROM a, s;
$function$;
CREATE OR REPLACE FUNCTION public.admin_scraping_stats() RETURNS TABLE(federation_code text, discipline text, clubs bigint, gps bigint, last_import date) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  IF NOT COALESCE(private.has_role(auth.uid(), 'admin'::text), false) THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT c.federation_code, c.discipline, count(*)::bigint, count(c.latitude)::bigint, (max(c.scraped_at) AT TIME ZONE 'Europe/Paris')::date
  FROM private.club_lite c WHERE c.federation_code IS NOT NULL GROUP BY 1, 2;
END; $function$;

-- Admins : mêmes compteurs que le public mais sur tous les clubs, précalculés chaque heure par private.refresh_admin_cache()
-- dans private.admin_cache et private.admin_city_index (cron « refresh-admin-cache »). Lus par available_disciplines(),
-- federation_club_stats(), home_stats(), location_stats() et search_cities(). Recherche par texte : public.clubs_search().
