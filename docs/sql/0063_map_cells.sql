-- Bulles de la carte sans filtre : grille de 0,05° précalculée (une version pour les admins, une pour le public).
CREATE TABLE IF NOT EXISTS private.map_cells (scope text, lat double precision, lng double precision, n integer);
CREATE INDEX IF NOT EXISTS map_cells_i ON private.map_cells (scope, lat, lng);
ALTER TABLE private.map_cells ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.map_cells FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION private.refresh_map_cells() RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $f$
  DELETE FROM private.map_cells;
  INSERT INTO private.map_cells SELECT 'admin', avg(latitude), avg(longitude), count(*) FROM private.club_lite WHERE latitude <> 0 AND longitude <> 0 GROUP BY floor(latitude / 0.05), floor(longitude / 0.05);
  INSERT INTO private.map_cells SELECT 'public', avg(c.latitude), avg(c.longitude), count(*) FROM private.club_lite c JOIN public.federation_publication fp ON fp.federation_code = c.federation_code AND fp.authorized WHERE c.latitude <> 0 AND c.longitude <> 0 GROUP BY floor(c.latitude / 0.05), floor(c.longitude / 0.05);
$f$;
REVOKE ALL ON FUNCTION private.refresh_map_cells() FROM PUBLIC, anon, authenticated;
-- Une fédé publiée ou retirée : la carte suit tout de suite.
CREATE OR REPLACE FUNCTION private.map_cells_on_publication() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $f$ BEGIN PERFORM private.refresh_map_cells(); RETURN NULL; END $f$;
REVOKE ALL ON FUNCTION private.map_cells_on_publication() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_map_cells ON public.federation_publication;
CREATE TRIGGER trg_map_cells AFTER INSERT OR UPDATE OR DELETE ON public.federation_publication FOR EACH STATEMENT EXECUTE FUNCTION private.map_cells_on_publication();

CREATE OR REPLACE FUNCTION public.map_club_clusters(p_lat_min double precision, p_lat_max double precision, p_lng_min double precision, p_lng_max double precision, p_precision double precision, p_disciplines text[] DEFAULT NULL::text[], p_postal_prefixes text[] DEFAULT NULL::text[], p_location text DEFAULT NULL::text, p_sub_discipline text DEFAULT NULL::text)
RETURNS TABLE(lat double precision, lng double precision, cnt bigint) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_admin boolean := private.is_admin();
BEGIN
  IF p_precision >= 0.2 AND COALESCE(cardinality(p_disciplines), 0) = 0 AND COALESCE(cardinality(p_postal_prefixes), 0) = 0 AND COALESCE(btrim(p_location), '') = '' AND COALESCE(btrim(p_sub_discipline), '') = '' THEN
    RETURN QUERY SELECT sum(m.lat * m.n) / sum(m.n), sum(m.lng * m.n) / sum(m.n), sum(m.n)::bigint FROM private.map_cells m
      WHERE m.scope = CASE WHEN v_admin THEN 'admin' ELSE 'public' END AND m.lat BETWEEN p_lat_min AND p_lat_max AND m.lng BETWEEN p_lng_min AND p_lng_max
      GROUP BY floor(m.lat / p_precision), floor(m.lng / p_precision);
    RETURN;
  END IF;
  RETURN QUERY SELECT avg(c.latitude), avg(c.longitude), count(*)::bigint FROM private.club_lite c
  WHERE c.latitude BETWEEN p_lat_min AND p_lat_max AND c.longitude BETWEEN p_lng_min AND p_lng_max AND c.latitude <> 0 AND c.longitude <> 0
    AND (v_admin OR c.federation_code IN (SELECT fp.federation_code FROM federation_publication fp WHERE fp.authorized))
    AND (p_disciplines IS NULL OR cardinality(p_disciplines) = 0 OR c.discipline = ANY (p_disciplines))
    AND (p_sub_discipline IS NULL OR btrim(p_sub_discipline) = '' OR (CASE WHEN c.discipline = 'Danse' THEN c.dance_families ELSE c.sub_disciplines END) @> ARRAY[p_sub_discipline])
    AND (p_postal_prefixes IS NULL OR cardinality(p_postal_prefixes) = 0 OR EXISTS (SELECT 1 FROM unnest(p_postal_prefixes) p WHERE starts_with(c.postal_code, p)))
    AND (p_location IS NULL OR btrim(p_location) = '' OR c.city ILIKE '%' || btrim(p_location) || '%' OR c.postal_code ILIKE btrim(p_location) || '%')
  GROUP BY floor(c.latitude / p_precision), floor(c.longitude / p_precision);
END $function$;
