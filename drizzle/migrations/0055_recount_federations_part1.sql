-- 24/12/2026 : recomptage des fédés contre leurs annuaires officiels (en cours) : clubs manquants ajoutés et contrôle daté.

-- FFST : 5 clubs absents de l'import (annuaire ffstmushing.org/clubs, 56 structures dont 1 comité).
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, source_url, scraped_at)
SELECT v.*, 'https://ffstmushing.org/clubs/', now() FROM (VALUES
  ('FFST', 'viking-hounds-84400', 'Viking Hounds', 'Sports canins et traîneau', '84400', 'Saignon', '84', 'Provence-Alpes-Côte d''Azur', NULL, 'vikinghounds@yahoo.com'),
  ('FFST', 'les-sym-pattes-04160', 'Les Sym''pattes', 'Sports canins et traîneau', '04160', 'Château-Arnoux-Saint-Auban', '04', 'Provence-Alpes-Côte d''Azur', '06 88 91 48 17', 'contact@lessympattes.fr'),
  ('FFST', 'mushing-club-des-flandres-59', 'Mushing Club des Flandres', 'Sports canins et traîneau', NULL, NULL, '59', 'Hauts-de-France', NULL, 'mushingclubdesflandres@gmail.com'),
  ('FFST', 'cani-cavald-os', 'Cani Cavald''Os', 'Sports canins et traîneau', NULL, NULL, NULL, 'Normandie', NULL, NULL),
  ('FFST', 'les-meutes-du-grand-nord-76440', 'Les Meutes du Grand Nord', 'Sports canins et traîneau', '76440', 'Grumesnil', '76', 'Normandie', NULL, NULL)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND c.external_id = v.external_id);
-- FFBAP : code postal de Villers-Bretonneux (80380, pas 80800).
UPDATE public.clubs SET postal_code = '80380' WHERE federation_code = 'FFBAP' AND city = 'Villers-Bretonneux' AND postal_code = '80800';
-- FFPM : 13 clubs affiliés 2026-2027 absents (annuaire ffpentathlon.fr/clubs : 68 clubs, 55 en base). Adresse de rue non reprise (souvent un domicile), géocodage sur la commune.
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now()
FROM (VALUES
  ('FFPM', 'asac-laser-run-mont-de-marsan', 'ASAC Laser Run Mont-de-Marsan', 'Pentathlon moderne', '40000', 'Mont-de-Marsan', '40', '0672289888', NULL, NULL, 'https://ffpentathlon.fr/clubs/asac-laser-run-mont-de-marsan/'),
  ('FFPM', 'asm-pentathlon-moderne', 'ASM Pentathlon Moderne', 'Pentathlon moderne', '98000', 'Monaco', '980', '+33 7 61 14 90 03', NULL, NULL, 'https://ffpentathlon.fr/clubs/asm-pentathlon-moderne/'),
  ('FFPM', 'csa-cnsd-pentathlon-moderne', 'CSA CNSD Pentathlon moderne', 'Pentathlon moderne', '77300', 'Fontainebleau', '77', '0179916219', 'amsdpenta@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/csa-cnsd-pentathlon-moderne/'),
  ('FFPM', 'district-44-sport', 'District 44 Sport', 'Pentathlon moderne', '44300', 'Nantes', '44', '0650334011', 'districtsport44@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/district-44-sport/'),
  ('FFPM', 'kollab-n', 'KOLLAB-N', 'Pentathlon moderne', '95870', 'Bezons', '95', '0650636914', 'kollabn@outlook.fr', NULL, 'https://ffpentathlon.fr/clubs/kollab-n/'),
  ('FFPM', 'kraken-ocr', 'Kraken OCR', 'Pentathlon moderne', '86000', 'Poitiers', '86', NULL, 'kraken.ocr.team@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/kraken-ocr/'),
  ('FFPM', 'mussidan-perigord-pentathlon-moderne', 'Mussidan Périgord Pentathlon Moderne', 'Pentathlon moderne', '24400', 'Mussidan', '24', '0685530329', '24mppm2022@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/mussidan-perigord-pentathlon-moderne/'),
  ('FFPM', 'nogent-sur-oise-pentathlon-moderne', 'Nogent sur Oise Pentathlon moderne', 'Pentathlon moderne', '60180', 'Nogent-sur-Oise', '60', '0669696555', 'contact.nop60@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/nogent-sur-oise-pentathlon-moderne/'),
  ('FFPM', 'obstacles-academie', 'Obstacles Académie', 'Pentathlon moderne', '81150', 'Florentin', '81', '0686209014', 'obstaclesacademie@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/obstacles-academie/'),
  ('FFPM', 'ocr-run-or-die', 'OCR Run or Die', 'Pentathlon moderne', '17770', 'Nantillé', '17', '0764208130', 'ocrrunordie@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/ocr-run-or-die/'),
  ('FFPM', 'olympique-cabries-calas', 'Olympique Cabriès Calas', 'Pentathlon moderne', '13480', 'Cabriès', '13', '0442611028', 'contact@occ-omnisports.com', NULL, 'https://ffpentathlon.fr/clubs/olympique-cabries-calas/'),
  ('FFPM', 'reves-de-ninjas', 'Rêves de Ninjas', 'Pentathlon moderne', '14860', 'Bavent', '14', '0650397797', 'revesdeninjas14@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/reves-de-ninjas/'),
  ('FFPM', 'somaskia', 'Sômaskia', 'Pentathlon moderne', '83500', 'La Seyne-sur-Mer', '83', '0671668906', 'club.somaskia@gmail.com', NULL, 'https://ffpentathlon.fr/clubs/somaskia/')
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND (c.external_id = v.external_id OR lower(c.name) = lower(v.name)));

INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFST', 56, DATE '2026-12-24', '56 sur ffstmushing.org/clubs ; 5 clubs ajoutés (Viking Hounds, Les Sym''pattes, Mushing Club des Flandres, Cani Cavald''Os, Les Meutes du Grand Nord) ; le Comité du Mont-Blanc n''est pas un club.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFBAP', 29, DATE '2026-12-24', '29 clubs sur ballonaupoing.com (liste 2018-2019, la seule publiée) ; 29 en base. Code postal de Villers-Bretonneux corrigé (80380).', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFP', 31, DATE '2026-12-24', '31 clubs sur francepolo.com ; 31 en base.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFPM', 68, DATE '2026-12-24', '68 clubs affiliés 2026-2027 sur ffpentathlon.fr ; 13 ajoutés (sans adresse de rue).', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFVV', 162, NULL, 'La page ffvp.fr annonce 162 clubs ; 152 en base. Liste à comparer (recomptage en cours).', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
