-- Carte et recherche : un pin par lieu de pratique.
-- Lieux d'un même club regroupés en un seul pin s'ils sont à moins de 2 km, ou à moins de 5 km dans la même ville.
-- Le pin principal reste la position du club ; club_extra_pins ne garde que les pins supplémentaires.
CREATE TABLE IF NOT EXISTS public.club_extra_pins (
  venue_id uuid PRIMARY KEY REFERENCES public.club_venues(id) ON DELETE CASCADE,
  club_id uuid NOT NULL REFERENCES public.clubs(id) ON DELETE CASCADE,
  latitude double precision NOT NULL, longitude double precision NOT NULL,
  address text, postal_code text, city text);
CREATE INDEX IF NOT EXISTS club_extra_pins_club ON public.club_extra_pins (club_id);
CREATE INDEX IF NOT EXISTS club_extra_pins_geo ON public.club_extra_pins (latitude, longitude);
ALTER TABLE public.club_extra_pins ENABLE ROW LEVEL SECURITY; -- aucune policy : lue seulement par la vue ci-dessous
REVOKE ALL ON public.club_extra_pins FROM anon, authenticated;
GRANT ALL ON public.club_extra_pins TO service_role;

CREATE OR REPLACE FUNCTION private.km(a_lat double precision, a_lng double precision, b_lat double precision, b_lng double precision)
RETURNS double precision LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT 12742 * asin(sqrt(LEAST(1, power(sin(radians(b_lat - a_lat) / 2), 2) + cos(radians(a_lat)) * cos(radians(b_lat)) * power(sin(radians(b_lng - a_lng) / 2), 2)))) $$;

-- Recalcule les pins supplémentaires d'un club (un lieu à plus de 100 km est ignoré : position presque toujours fausse).
CREATE OR REPLACE FUNCTION private.refresh_club_pins(p_club uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE c record; v record; d double precision; near boolean; k record;
BEGIN
  DELETE FROM public.club_extra_pins WHERE club_id = p_club;
  SELECT latitude, longitude, city INTO c FROM public.clubs WHERE id = p_club;
  IF c.latitude IS NULL THEN RETURN; END IF;
  FOR v IN SELECT id, latitude, longitude, address, postal_code, city FROM public.club_venues
           WHERE club_id = p_club AND latitude IS NOT NULL AND longitude IS NOT NULL AND latitude <> 0 ORDER BY is_main DESC NULLS LAST, name, id LOOP
    d := private.km(c.latitude, c.longitude, v.latitude, v.longitude);
    IF d > 100 THEN CONTINUE; END IF;
    near := d < 2 OR (d < 5 AND lower(btrim(v.city)) = lower(btrim(c.city)));
    IF NOT near THEN
      FOR k IN SELECT latitude, longitude, city FROM public.club_extra_pins WHERE club_id = p_club LOOP
        d := private.km(k.latitude, k.longitude, v.latitude, v.longitude);
        IF d < 2 OR (d < 5 AND lower(btrim(v.city)) = lower(btrim(k.city))) THEN near := true; EXIT; END IF;
      END LOOP;
    END IF;
    IF NOT near THEN
      INSERT INTO public.club_extra_pins VALUES (v.id, p_club, v.latitude, v.longitude, v.address, v.postal_code, v.city);
    END IF;
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION private.refresh_club_pins(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.club_pins_trigger() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_TABLE_NAME = 'clubs' THEN PERFORM private.refresh_club_pins(NEW.id);
  ELSIF TG_OP = 'DELETE' THEN PERFORM private.refresh_club_pins(OLD.club_id);
  ELSE PERFORM private.refresh_club_pins(NEW.club_id); END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION private.club_pins_trigger() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_club_pins_venue ON public.club_venues;
CREATE TRIGGER trg_club_pins_venue AFTER INSERT OR UPDATE OF latitude, longitude, city OR DELETE ON public.club_venues
  FOR EACH ROW EXECUTE FUNCTION private.club_pins_trigger();
DROP TRIGGER IF EXISTS trg_club_pins_club ON public.clubs;
CREATE TRIGGER trg_club_pins_club AFTER UPDATE OF latitude, longitude ON public.clubs
  FOR EACH ROW WHEN (OLD.latitude IS DISTINCT FROM NEW.latitude OR OLD.longitude IS DISTINCT FROM NEW.longitude)
  EXECUTE FUNCTION private.club_pins_trigger();

-- Vue lue par la carte : clubs_public (mêmes règles de publication), une ligne par pin.
DO $$
DECLARE main_cols text; pin_cols text;
BEGIN
  SELECT string_agg(format('c.%I', column_name), ', ' ORDER BY ordinal_position),
         string_agg(CASE WHEN column_name IN ('latitude', 'longitude', 'address', 'postal_code', 'city') THEN format('p.%I', column_name)
                         WHEN column_name = 'address_complement' THEN 'NULL::text AS address_complement'
                         ELSE format('c.%I', column_name) END, ', ' ORDER BY ordinal_position)
    INTO main_cols, pin_cols FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'clubs_public';
  EXECUTE 'DROP VIEW IF EXISTS public.club_points_public';
  EXECUTE format('CREATE VIEW public.club_points_public AS SELECT %s, false AS is_extra_pin FROM public.clubs_public c UNION ALL SELECT %s, true FROM public.clubs_public c JOIN public.club_extra_pins p ON p.club_id = c.id', main_cols, pin_cols);
END $$;
GRANT SELECT ON public.club_points_public TO anon, authenticated, service_role;

-- Bulles de la carte : comptent les pins.
CREATE OR REPLACE FUNCTION public.map_club_clusters(p_lat_min double precision, p_lat_max double precision, p_lng_min double precision, p_lng_max double precision, p_precision double precision, p_disciplines text[] DEFAULT NULL::text[], p_postal_prefixes text[] DEFAULT NULL::text[], p_location text DEFAULT NULL::text, p_sub_discipline text DEFAULT NULL::text)
RETURNS TABLE(lat double precision, lng double precision, cnt bigint) LANGUAGE sql STABLE SET search_path TO 'public' AS $function$
  SELECT avg(c.latitude)::double precision, avg(c.longitude)::double precision, count(*)::bigint
  FROM public.club_points_public c
  WHERE c.latitude IS NOT NULL AND c.longitude IS NOT NULL AND c.latitude <> 0 AND c.longitude <> 0
    AND c.latitude BETWEEN p_lat_min AND p_lat_max AND c.longitude BETWEEN p_lng_min AND p_lng_max
    AND (p_disciplines IS NULL OR array_length(p_disciplines, 1) IS NULL OR c.discipline = ANY (p_disciplines))
    AND (p_sub_discipline IS NULL OR btrim(p_sub_discipline) = ''
      OR (CASE WHEN c.discipline = 'Danse' THEN c.dance_families ELSE c.sub_disciplines END) @> ARRAY[p_sub_discipline])
    AND (p_postal_prefixes IS NULL OR array_length(p_postal_prefixes, 1) IS NULL
      OR EXISTS (SELECT 1 FROM unnest(p_postal_prefixes) p WHERE c.postal_code ILIKE p || '%'))
    AND (p_location IS NULL OR btrim(p_location) = '' OR c.city ILIKE '%' || btrim(p_location) || '%' OR c.postal_code ILIKE btrim(p_location) || '%')
  GROUP BY floor(c.latitude / p_precision), floor(c.longitude / p_precision)
$function$;

-- Recherche autour d'un point : chaque club une seule fois, à son lieu le plus proche (ville et position de ce lieu).
CREATE OR REPLACE FUNCTION public.clubs_near(p_lat double precision, p_lng double precision, p_radius_km double precision DEFAULT 30, p_disciplines text[] DEFAULT NULL::text[], p_sub text DEFAULT NULL::text, p_region text DEFAULT NULL::text, p_limit integer DEFAULT 100, p_offset integer DEFAULT 0)
RETURNS TABLE(club jsonb, distance_km double precision, total bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  WITH bounds AS (SELECT LEAST(GREATEST(COALESCE(p_radius_km, 30), 0), 500) AS radius
  ), c AS (
    SELECT cp.*, private.km(p_lat, p_lng, cp.latitude, cp.longitude) AS d
    FROM club_points_public cp, bounds b
    WHERE cp.latitude BETWEEN p_lat - b.radius / 111.0 AND p_lat + b.radius / 111.0
      AND cp.longitude BETWEEN p_lng - b.radius / (111.0 * cos(radians(p_lat))) AND p_lng + b.radius / (111.0 * cos(radians(p_lat)))
      AND (p_disciplines IS NULL OR cardinality(p_disciplines) = 0 OR cp.discipline = ANY(p_disciplines))
      AND (p_sub IS NULL OR p_sub = ANY(cp.sub_disciplines) OR p_sub = ANY(cp.dance_families))
      AND (p_region IS NULL OR p_region = '' OR p_region = 'all' OR cp.region ILIKE '%' || p_region || '%')
  ), f AS (SELECT DISTINCT ON (c.id) c.* FROM c, bounds b WHERE c.d <= b.radius ORDER BY c.id, c.d)
  SELECT to_jsonb(f) - 'd', f.d, count(*) OVER () FROM f ORDER BY f.d, f.id
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 1000) OFFSET GREATEST(COALESCE(p_offset, 0), 0);
$function$;

-- Liste liée à la carte : les clubs dont au moins un pin est visible, chacun une fois.
CREATE OR REPLACE FUNCTION public.clubs_in_view(p_lat_min double precision, p_lat_max double precision, p_lng_min double precision, p_lng_max double precision, p_lat double precision, p_lng double precision, p_disciplines text[] DEFAULT NULL::text[], p_sub text DEFAULT NULL::text, p_q text DEFAULT NULL::text, p_limit integer DEFAULT 100, p_offset integer DEFAULT 0)
RETURNS TABLE(club jsonb, distance_km double precision, total bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  WITH c AS (
    SELECT cp.*, private.km(p_lat, p_lng, cp.latitude, cp.longitude) AS d FROM club_points_public cp
    WHERE cp.latitude BETWEEN p_lat_min AND p_lat_max AND cp.longitude BETWEEN p_lng_min AND p_lng_max AND cp.latitude <> 0
      AND (p_disciplines IS NULL OR cardinality(p_disciplines) = 0 OR cp.discipline = ANY(p_disciplines))
      AND (p_sub IS NULL OR p_sub = ANY(cp.sub_disciplines) OR p_sub = ANY(cp.dance_families))
      AND (p_q IS NULL OR btrim(p_q) = '' OR cp.name ILIKE '%' || btrim(p_q) || '%' OR cp.city ILIKE '%' || btrim(p_q) || '%' OR cp.postal_code ILIKE '%' || btrim(p_q) || '%')
  ), f AS (SELECT DISTINCT ON (c.id) c.* FROM c ORDER BY c.id, c.d)
  SELECT to_jsonb(f) - 'd', f.d, count(*) OVER () FROM f ORDER BY f.d, f.id
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 100), 1), 1000) OFFSET GREATEST(COALESCE(p_offset, 0), 0);
$function$;
REVOKE ALL ON FUNCTION public.clubs_in_view(double precision, double precision, double precision, double precision, double precision, double precision, text[], text, text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.clubs_in_view(double precision, double precision, double precision, double precision, double precision, double precision, text[], text, text, integer, integer) TO anon, authenticated, service_role;
