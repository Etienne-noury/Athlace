-- Les admins peuvent supprimer une fiche club (brouillons de test, doublons) depuis /admin > Fiches clubs.
-- La suppression est définitive et vaut aussi pour le club : son brouillon disparaît de son questionnaire.
DROP POLICY IF EXISTS "Admins delete submissions" ON public.club_submissions;
CREATE POLICY "Admins delete submissions" ON public.club_submissions
  FOR DELETE TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::text));
