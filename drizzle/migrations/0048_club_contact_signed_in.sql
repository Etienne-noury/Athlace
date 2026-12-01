-- Contacts des clubs (e-mail, téléphone) réservés aux comptes inscrits.
-- Avant : n'importe quel visiteur pouvait appeler get_club_contact en boucle et récupérer
-- les contacts de tous les clubs publiés (spam). Maintenant :
--   - compte inscrit (connecté, non anonyme) : e-mail et téléphone, comme avant ;
--   - visiteur non connecté ou session anonyme (/fiche-club/) : une ligne vide (email et phone à null)
--     si le club a un contact, pour que la fiche affiche « Inscris-toi pour voir le contact ».
-- Même signature et même type de retour : aucun changement côté types générés.
CREATE OR REPLACE FUNCTION public.get_club_contact(p_club_id uuid)
RETURNS TABLE(email text, phone text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT
    CASE WHEN signed_in THEN c.email END,
    CASE WHEN signed_in THEN c.phone END
  FROM public.clubs c
  CROSS JOIN LATERAL (
    SELECT auth.uid() IS NOT NULL
       AND NOT COALESCE((auth.jwt() ->> 'is_anonymous')::boolean, false) AS signed_in
  ) s
  WHERE c.id = p_club_id
    AND EXISTS (SELECT 1 FROM public.clubs_public p WHERE p.id = c.id)
    AND (NULLIF(btrim(c.email), '') IS NOT NULL OR NULLIF(btrim(c.phone), '') IS NOT NULL)
  LIMIT 1;
$function$;

REVOKE ALL ON FUNCTION public.get_club_contact(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_club_contact(uuid) TO anon, authenticated;
