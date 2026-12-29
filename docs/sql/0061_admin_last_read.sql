-- Page admin : la date d'une fédération est celle de la dernière lecture de ses clubs (ajout ou mise à jour), plus seulement l'ajout.
CREATE OR REPLACE FUNCTION public.admin_scraping_stats() RETURNS TABLE(federation_code text, discipline text, clubs bigint, gps bigint, last_import date)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  IF NOT COALESCE(private.has_role(auth.uid(), 'admin'::text), false) THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  RETURN QUERY
  SELECT c.federation_code, c.discipline, count(*)::bigint, count(c.latitude)::bigint,
    (max(GREATEST(c.created_at, c.scraped_at)) AT TIME ZONE 'Europe/Paris')::date
  FROM public.clubs c WHERE NOT COALESCE(c.is_hidden, false) AND c.federation_code IS NOT NULL GROUP BY c.federation_code, c.discipline;
END;
$function$;
