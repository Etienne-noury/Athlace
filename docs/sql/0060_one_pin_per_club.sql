-- Carte : un seul pin par club, à l'adresse référencée par la fédération.
-- Les autres lieux restent sur la fiche du club et servent encore à la recherche autour d'une ville.
DO $$
DECLARE cols text;
BEGIN
  SELECT string_agg(format('c.%I', column_name), ', ' ORDER BY ordinal_position) INTO cols
    FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'club_points_public' AND column_name <> 'is_extra_pin';
  EXECUTE format('CREATE OR REPLACE VIEW public.club_points_public AS SELECT %s, false AS is_extra_pin FROM public.clubs_public c', cols);
END $$;

-- Recherche autour d'un point : distance au lieu le plus proche du club, position renvoyée = celle du club.
-- Un lieu à plus de 50 km du club est ignoré (position souvent fausse).
CREATE OR REPLACE FUNCTION public.clubs_near(p_lat double precision, p_lng double precision, p_radius_km double precision DEFAULT 30, p_disciplines text[] DEFAULT NULL::text[], p_sub text DEFAULT NULL::text, p_region text DEFAULT NULL::text, p_limit integer DEFAULT 100, p_offset integer DEFAULT 0)
RETURNS TABLE(club jsonb, distance_km double precision, total bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  WITH b AS (
    SELECT r AS radius, r / 111.0 AS dlat, r / (111.0 * cos(radians(p_lat))) AS dlng
    FROM (SELECT LEAST(GREATEST(COALESCE(p_radius_km, 30), 0), 500) AS r) x
  ), pos AS (
    SELECT c.id, private.km(p_lat, p_lng, c.latitude, c.longitude) AS d FROM clubs_public c, b
    WHERE c.latitude BETWEEN p_lat - b.dlat AND p_lat + b.dlat AND c.longitude BETWEEN p_lng - b.dlng AND p_lng + b.dlng
    UNION ALL
    SELECT e.club_id, private.km(p_lat, p_lng, e.latitude, e.longitude) FROM club_extra_pins e JOIN clubs m ON m.id = e.club_id, b
    WHERE e.latitude BETWEEN p_lat - b.dlat AND p_lat + b.dlat AND e.longitude BETWEEN p_lng - b.dlng AND p_lng + b.dlng
      AND private.km(m.latitude, m.longitude, e.latitude, e.longitude) <= 50
  ), n AS (SELECT pos.id, min(pos.d) AS d FROM pos, b WHERE pos.d <= b.radius GROUP BY pos.id
  ), f AS (
    SELECT cp.id, n.d, count(*) OVER () AS total FROM n JOIN clubs_public cp ON cp.id = n.id
    WHERE (p_disciplines IS NULL OR cardinality(p_disciplines) = 0 OR cp.discipline = ANY(p_disciplines))
      AND (p_sub IS NULL OR p_sub = ANY(cp.sub_disciplines) OR p_sub = ANY(cp.dance_families))
      AND (p_region IS NULL OR p_region = '' OR p_region = 'all' OR cp.region ILIKE '%' || p_region || '%')
    ORDER BY n.d, cp.id
    LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 1000) OFFSET GREATEST(COALESCE(p_offset, 0), 0)
  )
  SELECT to_jsonb(cp), f.d, f.total FROM f JOIN club_points_public cp ON cp.id = f.id ORDER BY f.d, f.id;
$function$;
