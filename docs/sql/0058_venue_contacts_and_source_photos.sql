-- Reprise complète des annuaires : photos des fédés (non affichées sans accord) et contacts par lieu.
-- Les données elles-mêmes (emails, téléphones) sont lancées à part dans l'éditeur SQL, jamais dans le repo.
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS source_photo_urls text[];
ALTER TABLE public.club_venues ADD COLUMN IF NOT EXISTS source_external_id text, ADD COLUMN IF NOT EXISTS source_url text;
-- Contacts propres à un lieu : table à part, lisible par les admins seulement (club_venues est lisible par tous).
CREATE TABLE IF NOT EXISTS public.club_venue_contacts (
  venue_id uuid PRIMARY KEY REFERENCES public.club_venues(id) ON DELETE CASCADE,
  phone text, email text, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.club_venue_contacts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.club_venue_contacts FROM anon, authenticated;
GRANT SELECT ON public.club_venue_contacts TO authenticated;
GRANT ALL ON public.club_venue_contacts TO service_role;
DROP POLICY IF EXISTS "Admins read club_venue_contacts" ON public.club_venue_contacts;
CREATE POLICY "Admins read club_venue_contacts" ON public.club_venue_contacts FOR SELECT TO authenticated USING ((SELECT private.is_admin()));
