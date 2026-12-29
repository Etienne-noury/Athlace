-- Audit du 18/12/2026 (faille moyenne) : les fichiers du bucket club-media (logos, photos) étaient lisibles
-- par tout visiteur dès que le club n'était pas masqué, même si sa fédération n'a pas donné son accord.
-- La lecture publique suit désormais exactement la règle de publication de la vue clubs_public
-- (fédération autorisée, ou admin). Le club propriétaire garde l'accès à ses fichiers via la policy
-- « Users read own club media » (dossier = son identifiant), qui ne change pas.
CREATE OR REPLACE FUNCTION public.is_published_club_media(p_name text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.clubs_public cp
    WHERE cp.logo_url = p_name OR p_name = ANY (cp.photo_urls)
  );
$$;
REVOKE ALL ON FUNCTION public.is_published_club_media(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_published_club_media(text) TO anon, authenticated;
