-- Audit du 01/01/2027 (faille moyenne, campagne « faire payer Athlace ») : tout compte connecté, y compris
-- une session anonyme du questionnaire /fiche-club/, pouvait téléverser un nombre illimité de fichiers
-- (5 Mo chacun dans club-media, 2 Mo dans avatars) et faire grossir la facture de stockage sans limite.
-- Chaque dossier (un par compte) est désormais plafonné : 20 fichiers dans club-media (un logo et jusqu'à
-- 6 photos, avec de la marge pour les remplacements), 3 dans avatars. Le reste des règles ne change pas.
DROP POLICY IF EXISTS "Users upload own club media" ON storage.objects;
CREATE POLICY "Users upload own club media" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'club-media'
  AND (storage.foldername(name))[1] = (auth.uid())::text
  AND (SELECT count(*) FROM storage.objects o
       WHERE o.bucket_id = 'club-media' AND (storage.foldername(o.name))[1] = (auth.uid())::text) < 20
);

DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
CREATE POLICY "Users can upload own avatar" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = (auth.uid())::text
  AND (SELECT count(*) FROM storage.objects o
       WHERE o.bucket_id = 'avatars' AND (storage.foldername(o.name))[1] = (auth.uid())::text) < 3
);
