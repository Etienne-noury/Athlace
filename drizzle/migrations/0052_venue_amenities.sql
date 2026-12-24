-- Équipements rattachés à chaque lieu de pratique : la validation d'une fiche les enregistre dans
-- club_venues.amenities (colonne existante). Seul l'INSERT des lieux change par rapport à 0024.
-- (0051 est réservée par la PR d'audit du 18/12.)

CREATE OR REPLACE FUNCTION public.approve_submission(submission_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  s public.club_submissions%ROWTYPE;
  p jsonb;
  v_club uuid;
  v_disc text;
  v_fed text;
  v_acc text[];
  vals jsonb;
  col text;
  newrow jsonb;
BEGIN
  IF NOT COALESCE(private.has_role(auth.uid(), 'admin'::text), false) THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO s FROM public.club_submissions WHERE id = submission_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Fiche introuvable'; END IF;
  IF s.status <> 'submitted' THEN RAISE EXCEPTION 'Seule une fiche envoyée peut être validée (statut actuel : %)', s.status; END IF;
  p := COALESCE(s.payload, '{}'::jsonb);
  v_club := s.club_id;

  -- Club absent de la base : création
  IF v_club IS NULL THEN
    v_disc := NULLIF(btrim(p #>> '{new_club,discipline}'), '');
    IF v_disc IS NULL OR NULLIF(btrim(p #>> '{new_club,name}'), '') IS NULL THEN
      RAISE EXCEPTION 'Nom ou discipline du nouveau club manquant';
    END IF;
    SELECT f.sigle INTO v_fed FROM public.federations_sportives f
      WHERE lower(f.nom) LIKE '%' || lower(v_disc) || '%' ORDER BY length(f.nom) LIMIT 1;
    IF v_fed IS NULL THEN
      SELECT c.federation_code INTO v_fed FROM public.clubs c WHERE c.discipline = v_disc
        GROUP BY c.federation_code ORDER BY count(*) DESC LIMIT 1;
    END IF;
    INSERT INTO public.clubs (federation_code, external_id, name, discipline, city, source_url)
    VALUES (COALESCE(v_fed, 'NC'), 'athlace-' || submission_id, btrim(p #>> '{new_club,name}'), v_disc,
            NULLIF(btrim(p #>> '{new_club,city}'), ''), 'athlace')
    ON CONFLICT (federation_code, external_id) DO UPDATE SET name = EXCLUDED.name
    RETURNING id INTO v_club;
  END IF;

  SELECT c.discipline, c.accessibility INTO v_disc, v_acc FROM public.clubs c WHERE c.id = v_club;
  vals := public.submission_payload_to_club(p, v_disc, v_acc);

  -- Valeur finale telle que la verra le trigger de verrouillage
  SELECT to_jsonb(jsonb_populate_record(c, vals)) INTO newrow FROM public.clubs c WHERE c.id = v_club;

  -- 1) verrouillage des champs, 2) mise à jour de clubs
  FOR col IN SELECT jsonb_object_keys(vals) LOOP
    INSERT INTO public.club_field_status (club_id, field, source, club_value, locked, conflict, verified_at)
    VALUES (v_club, col, 'club', public.club_value_as_text(newrow -> col), true, false, now())
    ON CONFLICT (club_id, field) DO UPDATE
      SET source = 'club', club_value = EXCLUDED.club_value, locked = true, conflict = false, verified_at = now();
  END LOOP;
  FOR col IN SELECT jsonb_object_keys(vals) LOOP
    EXECUTE format('UPDATE public.clubs SET %1$I = (jsonb_populate_record(NULL::public.clubs, $1)).%1$I WHERE id = $2', col)
      USING vals, v_club;
  END LOOP;

  -- Lieux, créneaux, tarifs : remplacés quand le brouillon en contient la liste
  IF jsonb_typeof(p -> 'venues') = 'array' THEN
    DELETE FROM public.club_venues WHERE club_id = v_club;
    INSERT INTO public.club_venues (club_id, name, address, is_main, amenities)
    SELECT v_club, NULLIF(btrim(x ->> 'name'), ''), NULLIF(btrim(x ->> 'address'), ''), COALESCE((x ->> 'is_main')::boolean, false),
      CASE WHEN jsonb_typeof(x -> 'amenities') = 'array' AND jsonb_array_length(x -> 'amenities') > 0
        THEN ARRAY(SELECT jsonb_array_elements_text(x -> 'amenities')) END
    FROM jsonb_array_elements(p -> 'venues') x
    WHERE NULLIF(btrim(x ->> 'name'), '') IS NOT NULL OR NULLIF(btrim(x ->> 'address'), '') IS NOT NULL;
  END IF;
  IF jsonb_typeof(p -> 'schedules') = 'array' THEN
    DELETE FROM public.club_schedules WHERE club_id = v_club;
    INSERT INTO public.club_schedules (club_id, day, start_time, end_time, category, level, venue_name)
    SELECT v_club, NULLIF(x ->> 'day', ''),
      CASE WHEN (x ->> 'start_time') ~ '^\d{1,2}:\d{2}' THEN (x ->> 'start_time')::time END,
      CASE WHEN (x ->> 'end_time') ~ '^\d{1,2}:\d{2}' THEN (x ->> 'end_time')::time END,
      NULLIF(btrim(x ->> 'category'), ''), NULLIF(btrim(x ->> 'level'), ''), NULLIF(btrim(x ->> 'venue'), '')
    FROM jsonb_array_elements(p -> 'schedules') x
    WHERE NULLIF(x ->> 'day', '') IS NOT NULL OR NULLIF(x ->> 'start_time', '') IS NOT NULL;
  END IF;
  IF jsonb_typeof(p -> 'prices') = 'array' THEN
    DELETE FROM public.club_prices WHERE club_id = v_club;
    INSERT INTO public.club_prices (club_id, label, amount, period, includes_license)
    SELECT v_club, btrim(x ->> 'label'), replace(x ->> 'amount', ',', '.')::numeric,
      CASE WHEN x ->> 'period' IN ('saison','mois','trimestre','séance') THEN x ->> 'period' ELSE 'saison' END,
      COALESCE((x ->> 'includes_license')::boolean, true)
    FROM jsonb_array_elements(p -> 'prices') x
    WHERE NULLIF(btrim(x ->> 'label'), '') IS NOT NULL
      AND replace(x ->> 'amount', ',', '.') ~ '^\s*\d+(\.\d+)?\s*$';
  END IF;

  -- Réponses spécifiques au sport
  IF jsonb_typeof(p -> 'sport_answers') = 'object' THEN
    INSERT INTO public.club_sport_answers (club_id, question_key, value)
    SELECT v_club, a.key, public.club_value_as_text(a.value)
    FROM jsonb_each(p -> 'sport_answers') a
    WHERE public.club_value_as_text(a.value) IS NOT NULL AND public.club_value_as_text(a.value) NOT IN ('', '[]')
    ON CONFLICT (club_id, question_key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
  END IF;

  UPDATE public.clubs SET claimed_by_club = true, club_verified_at = now() WHERE id = v_club;
  UPDATE public.club_submissions SET status = 'approved', club_id = v_club WHERE id = submission_id;
  RETURN v_club;
END;
$$;
REVOKE ALL ON FUNCTION public.approve_submission(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_submission(uuid) TO authenticated;
