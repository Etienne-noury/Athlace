-- Recomptage des fédérations contre leurs annuaires officiels, partie 2 (24 et 29/12/2026).
-- Ajout des clubs manquants (code postal + ville + GPS public, sans adresse de rue ni email nominatif ni portable),
-- masquage des fiches absentes de l'annuaire (sauvegarde dans clubs_cleanup_backup), statut daté par fédération.

-- FFVV (codes FFVP en base) : 154 clubs sur ffvp.fr (156 fiches dont la fédération et le comité Océan Indien) ; 3 clubs ajoutés, la fiche de la fédération masquée.
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at, latitude, longitude)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now(), v.lat, v.lng
FROM (VALUES
  ('FFVP', 'association-club-eplaneur', 'Association Club ePlaneur', 'Vol en planeur', '97400', 'Saint-Denis', '974', NULL, NULL, 'https://club.eplaneur.fr/', 'https://www.ffvp.fr/trouver-un-club/association-club-eplaneur', -20.8785::float8, 55.4485::float8),
  ('FFVP', 'ecole-essonienne-de-pilotage-de-planeurs-les-aiglons-91', 'École essonnienne de pilotage de planeurs (Les Aiglons 91)', 'Vol en planeur', '91540', 'Mennecy', '91', NULL, NULL, NULL, 'https://www.ffvp.fr/trouver-un-club/ecole-essonienne-de-pilotage-de-planeurs-les-aiglons-91', 48.5668::float8, 2.4344::float8),
  ('FFVP', 'les-ailes-montrougiennes', 'Les Ailes Montrougiennes', 'Vol en planeur', '92120', 'Montrouge', '92', NULL, NULL, NULL, 'https://www.ffvp.fr/trouver-un-club/les-ailes-montrougiennes', 48.8158::float8, 2.316::float8)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url, lat, lng)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND (c.external_id = v.external_id OR lower(c.name) = lower(v.name)));
UPDATE public.clubs SET is_hidden = true WHERE federation_code = 'FFVP' AND source_url LIKE '%federation-francaise-de-vol-en-planeur-ffvp%';
-- FFSG : 159 clubs sur ffsportsdeglace.fr, tous en base ; « Petit Caux Sports de Glace » n'y figure plus : masqué.
WITH t AS (SELECT id FROM public.clubs WHERE federation_code = 'FFSG' AND source_url LIKE '%/club/petit-caux-sports-de-glace%' AND NOT is_hidden),
b AS (INSERT INTO public.clubs_cleanup_backup (club_id, reason, before) SELECT id, 'absent_annuaire', jsonb_build_object('is_hidden', false) FROM t)
UPDATE public.clubs c SET is_hidden = true FROM t WHERE c.id = t.id;
-- FFR13 : 193 fiches sur ffr13.fr (sitemap des structures), dont environ 20 comités et ligues ; 12 clubs absents ajoutés (Carcassonne XIII figurait déjà sous une autre fiche).
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at, latitude, longitude)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now(), v.lat, v.lng
FROM (VALUES
  ('FFR13', 'toulouse-olympique-xiii-elite', 'Toulouse Olympique XIII Elite', 'Rugby à XIII', '31400', 'Toulouse', '31', NULL, NULL, NULL, 'https://www.ffr13.fr/store/toulouse-olympique-xiii-elite/', NULL::float8, NULL::float8),
  ('FFR13', 'toulouse-ovalie', 'Toulouse Ovalie', 'Rugby à XIII', '31400', 'Toulouse', '31', NULL, NULL, NULL, 'https://www.ffr13.fr/store/toulouse-ovalie/', NULL::float8, NULL::float8),
  ('FFR13', 'les-loups-de-pamiers-vernajoul-xiii', 'Les Loups de Pamiers Vernajoul XIII', 'Rugby à XIII', '09100', 'Pamiers', '09', NULL, NULL, NULL, 'https://www.ffr13.fr/store/les-loups-de-pamiers-vernajoul-xiii/', NULL::float8, NULL::float8),
  ('FFR13', 'villeneuve-xiii-rl', 'Villeneuve XIII RL', 'Rugby à XIII', '47300', 'Villeneuve-sur-Lot', '47', NULL, NULL, NULL, 'https://www.ffr13.fr/store/villeneuve-xiii-rl/', NULL::float8, NULL::float8),
  ('FFR13', 'dahus-d-arbent', 'Dahus d''Arbent', 'Rugby à XIII', '01100', 'Arbent', '01', NULL, NULL, NULL, 'https://www.ffr13.fr/store/dahus-d-arbent/', NULL::float8, NULL::float8),
  ('FFR13', 'us-entraigues-xiii', 'US Entraigues XIII', 'Rugby à XIII', '84320', 'Entraigues-sur-la-Sorgue', '84', NULL, NULL, NULL, 'https://www.ffr13.fr/store/us-entraigues-xiii/', NULL::float8, NULL::float8),
  ('FFR13', 'les-baroudeuses-de-pia', 'Les Baroudeuses de Pia', 'Rugby à XIII', '66380', 'Pia', '66', NULL, NULL, NULL, 'https://www.ffr13.fr/store/les-baroudeuses-de-pia/', NULL::float8, NULL::float8),
  ('FFR13', 'st-esteve-xiii-catalan', 'St Estève XIII Catalan', 'Rugby à XIII', '66000', 'Perpignan', '66', NULL, NULL, NULL, 'https://www.ffr13.fr/store/st-esteve-xiii-catalan/', NULL::float8, NULL::float8),
  ('FFR13', 'cahors-lot-xiii', 'Cahors Lot XIII', 'Rugby à XIII', '46000', 'Cahors', '46', NULL, NULL, NULL, 'https://www.ffr13.fr/store/cahors-lot-xiii/', NULL::float8, NULL::float8),
  ('FFR13', 'les-grizzgirls', 'Les Grizzgirls', 'Rugby à XIII', '11300', 'Limoux', '11', NULL, NULL, NULL, 'https://www.ffr13.fr/store/les-grizzgirls/', NULL::float8, NULL::float8),
  ('FFR13', 'xiii-limouxin', 'XIII Limouxin', 'Rugby à XIII', '11300', 'Limoux', '11', NULL, NULL, NULL, 'https://www.ffr13.fr/store/xiii-limouxin/', NULL::float8, NULL::float8),
  ('FFR13', 'academy-sportive-carcassonne-xiii', 'Academy Sportive Carcassonne XIII', 'Rugby à XIII', '11000', 'Carcassonne', '11', NULL, NULL, NULL, 'https://www.ffr13.fr/store/academy-sportive-carcassonne-xiii/', NULL::float8, NULL::float8)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url, lat, lng)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND (c.external_id = v.external_id OR lower(c.name) = lower(v.name)));
-- Toutes fédés : ville contenant un code postal ou une adresse (« VIERZON 18100 Vierzon », « Code postal 79300 Ville BRESSUIRE », « MORMOIRON (84570) ») : nom de commune seul.
WITH t AS (
  SELECT id, city, regexp_replace(city, '\s*\(\d{5}\)', '') AS c2 FROM public.clubs WHERE city ~ '\d{5}'
), n AS (
  SELECT id, city, NULLIF(trim(BOTH ' ,-' FROM CASE WHEN c2 !~ '\d' THEN c2 ELSE COALESCE(
    NULLIF(trim(BOTH ' ,-)' FROM regexp_replace(regexp_replace(c2, '^.*\d{5}\s*', ''), '^(Ville|ville)\s+', '')), ''),
    regexp_replace(regexp_replace(c2, '\s*\d{5}.*$', ''), '^Code postal\s*', '')) END), '') AS new_city
  FROM t
), b AS (
  INSERT INTO public.clubs_cleanup_backup (club_id, reason, before) SELECT id, 'ville_avec_cp', jsonb_build_object('city', city) FROM n
)
UPDATE public.clubs c SET city = n.new_city FROM n WHERE c.id = n.id;
-- FFH : 119 clubs distincts sur trouver-un-club.ffhockey.org (179 lieux de pratique), 113 visibles en base ; 6 manquants ajoutés (5 à La Réunion, 1 en Seine-Maritime).
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at, latitude, longitude)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now(), v.lat, v.lng
FROM (VALUES
  ('FFH', '1340-amicale-sportive-de-blainville-crevon', 'AMICALE SPORTIVE DE BLAINVILLE-CREVON', 'Hockey sur gazon', '76116', 'Blainville-Crevon', '76', NULL, NULL, NULL, 'https://trouver-un-club.ffhockey.org/trouver-un-club-fiche-club/1340-amicale-sportive-de-blainville-crevon', 49.4596::float8, 1.3052::float8),
  ('FFH', '2396-saint-denis-hockey-club', 'SAINT-DENIS HOCKEY CLUB', 'Hockey sur gazon', '97490', 'Saint-Denis', '974', '0692484640', NULL, NULL, 'https://trouver-un-club.ffhockey.org/trouver-un-club-fiche-club/2396-saint-denis-hockey-club', -20.9119::float8, 55.5028::float8),
  ('FFH', '1847-hockey-club-de-la-possession', 'HOCKEY CLUB DE LA POSSESSION', 'Hockey sur gazon', '97419', 'La Possession', '974', NULL, NULL, NULL, 'https://trouver-un-club.ffhockey.org/trouver-un-club-fiche-club/1847-hockey-club-de-la-possession', -20.9615::float8, 55.3257::float8),
  ('FFH', '1418-union-sportive-pointe-des-galets-le-port', 'UNION SPORTIVE POINTE DES GALETS LE PORT', 'Hockey sur gazon', '97420', 'Le Port', '974', NULL, 'uspg.hockey@gmail.com', NULL, 'https://trouver-un-club.ffhockey.org/trouver-un-club-fiche-club/1418-union-sportive-pointe-des-galets-le-port', -20.9441::float8, 55.2914::float8),
  ('FFH', '321-hockey-club-de-louest', 'HOCKEY CLUB DE L''OUEST', 'Hockey sur gazon', '97460', 'Saint-Paul', '974', '0693110586', NULL, NULL, 'https://trouver-un-club.ffhockey.org/trouver-un-club-fiche-club/321-hockey-club-de-louest', -21.0398::float8, 55.2937::float8),
  ('FFH', '2718-hockey-horizon-sud', 'HOCKEY HORIZON SUD', 'Hockey sur gazon', '97430', 'Le Tampon', '974', '0693993185', NULL, NULL, 'https://trouver-un-club.ffhockey.org/trouver-un-club-fiche-club/2718-hockey-horizon-sud', -21.2759::float8, 55.5058::float8)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url, lat, lng)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND (c.external_id = v.external_id OR lower(c.name) = lower(v.name)));
-- FFBS : au moins 184 clubs sur ou-pratiquer.ffbs.fr ; 1 manquant ajouté (Lisieux). Les 2 « en trop » (Clamart, Mont-Dore) existent bien sur le site.
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at, latitude, longitude)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now(), v.lat, v.lng
FROM (VALUES
  ('FFBS', '014005', 'BLACK BEARS CLUB DE BASEBALL ET SOFTBALL LEXOVIEN', 'Baseball, softball', '14100', 'Lisieux', '14', '0231636084', NULL, NULL, 'https://ou-pratiquer.ffbs.fr/fiche-club-baseball-softball/014005-black-bears-club-de-baseball-et-softball-lexovien', 49.1631::float8, 0.2209::float8)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url, lat, lng)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND (c.external_id = v.external_id OR lower(c.name) = lower(v.name)));
-- FFHM : 291 fiches sur ffhaltero.fr (comité régional L16 compris) ; 25 clubs manquants ajoutés (mobiles non repris), « Suong Invest SAS » (société) ignorée, comité L16 masqué.
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at, latitude, longitude)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now(), v.lat, v.lng
FROM (VALUES
  ('FFHM', '08600002', 'CHM MONTATAIRIEN', 'Haltérophilie, musculation', '60160', 'Montataire', '60', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/08600002-chm-montatairien', 49.2550::float8, 2.4310::float8),
  ('FFHM', '21910191', 'ES MASSY', 'Haltérophilie, musculation', '91300', 'Massy', '91', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/21910191-es-massy', 48.7204::float8, 2.2900::float8),
  ('FFHM', '21771209', 'NANDY MUSCULATION', 'Haltérophilie, musculation', '77176', 'Nandy', '77', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/21771209-nandy-musculation', 48.5884::float8, 2.5683::float8),
  ('FFHM', '339860105', 'ZEBRA TRAINING', 'Haltérophilie, musculation', '75015', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860105-zebra-training', 48.8444::float8, 2.2985::float8),
  ('FFHM', '339860106', 'LA FORGE MOSELLANE', 'Haltérophilie, musculation', '57525', 'Talange', '57', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860106-la-forge-mosellane', 49.2399::float8, 6.1773::float8),
  ('FFHM', '01670601', 'SA KOENIGSHOFFEN HM', 'Haltérophilie, musculation', '67200', 'Strasbourg', '67', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/01670601-sa-koenigshoffen-hm', 48.5930::float8, 7.7015::float8),
  ('FFHM', '02250001', 'CHATILLON BARBELL CLUB', 'Haltérophilie, musculation', '25870', 'Châtillon-le-Duc', '25', '0967443740', NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/02250001-chatillon-barbell-club', 47.2878::float8, 5.9966::float8),
  ('FFHM', '14860002', 'EXOFITNESS CLUB', 'Haltérophilie, musculation', '86360', 'Chasseneuil-du-Poitou', '86', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/14860002-exofitness-club', 46.6535::float8, 0.3625::float8),
  ('FFHM', '01690003', 'CALADE HALTEROPHILIE MUSCULATION', 'Haltérophilie, musculation', '69400', 'Arnas', '69', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/01690003-calade-halterophilie-musculation', 45.9974::float8, 4.7388::float8),
  ('FFHM', '22690297', 'HC CHATILLON D AZERGUES', 'Haltérophilie, musculation', '69380', 'Châtillon', '69', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/22690297-hc-chatillon-azergues', 45.8740::float8, 4.6409::float8),
  ('FFHM', '339860107', 'CLUB DE MUSCULATION JEAN EDOUARD', 'Haltérophilie, musculation', '24160', 'Excideuil', '24', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860107-club-de-musculation-jean-edouard', 45.3383::float8, 1.0487::float8),
  ('FFHM', '02331249', 'ASCPA PESSAC', 'Haltérophilie, musculation', '33600', 'Pessac', '33', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/02331249-ascpa-pessac', 44.7970::float8, -0.6752::float8),
  ('FFHM', '339860070', 'FORMA BORDEAUX', 'Haltérophilie, musculation', '33300', 'Bordeaux', '33', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860070-forma-bordeaux', 44.8613::float8, -0.5880::float8),
  ('FFHM', '339860029', 'ASSOCIATION SPORTIVE DE BEAUREGARD', 'Haltérophilie, musculation', '12200', 'Villefranche-de-Rouergue', '12', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860029-association-sportive-de-beauregard', 44.3522::float8, 2.0178::float8),
  ('FFHM', '339860028', 'CASTRES HALTERO CLUB', 'Haltérophilie, musculation', '81100', 'Castres', '81', '0983915781', NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860028-castres-haltero-club', 43.5884::float8, 2.2146::float8),
  ('FFHM', '339860108', 'SONNAC OCCITAN SPORT', 'Haltérophilie, musculation', '12700', 'Asprières', '12', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860108-sonnac-occitan-sport', 44.5386::float8, 2.1131::float8),
  ('FFHM', '339860078', 'MONTPELLIER TITANIUM WEIGHTLIFTING', 'Haltérophilie, musculation', '34000', 'Montpellier', '34', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860078-montpellier-titanium-weightlifting', 43.5847::float8, 3.8716::float8),
  ('FFHM', '339860012', 'LIONS BARBELL CLUB', 'Haltérophilie, musculation', '13800', 'Istres', '13', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860012-lions-barbell-club', 43.5137::float8, 4.9626::float8),
  ('FFHM', '20131266', 'MASSILIA BARBELL CLUB', 'Haltérophilie, musculation', '13009', 'Marseille', '13', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/20131266-massilia-barbell-club', 43.2419::float8, 5.3982::float8),
  ('FFHM', '20131270', 'SERVAL BARBELL CLUB', 'Haltérophilie, musculation', '13127', 'Vitrolles', '13', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/20131270-serval-barbell-club', 43.4292::float8, 5.2383::float8),
  ('FFHM', '339860082', 'JUNGLE CLUB VIOLENCE ET DÉMOLITION', 'Haltérophilie, musculation', '13790', 'Châteauneuf-le-Rouge', '13', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860082-jungle-club-violence-et-demolition', 43.4651::float8, 5.6089::float8),
  ('FFHM', '339860038', 'BODY FITNESS CLUB ST MIHIEL', 'Haltérophilie, musculation', '55300', 'Saint-Mihiel', '55', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860038-body-fitness-club-st-mihiel', 48.8933::float8, 5.5331::float8),
  ('FFHM', '05550002', 'CLUB HALTEROPHILIE ANCERVILLE', 'Haltérophilie, musculation', '55170', 'Ancerville', '55', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/05550002-club-halterophilie-ancerville', 48.6282::float8, 5.0120::float8),
  ('FFHM', '339860042', 'PHYSIQUE CLUB LEDONIEN', 'Haltérophilie, musculation', '39000', 'Lons-le-Saunier', '39', '0384474523', NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/339860042-physique-club-ledonien', 46.6701::float8, 5.5628::float8),
  ('FFHM', '18600383', 'AMERICAN GYM BEAUVAIS', 'Haltérophilie, musculation', '60000', 'Beauvais', '60', NULL, NULL, NULL, 'https://www.ffhaltero.fr/pratiquer/ou-pratiquer/ou-pratiquer-fiche-club/18600383-american-gym-beauvais', 49.4375::float8, 2.0867::float8)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url, lat, lng)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND (c.external_id = v.external_id OR lower(c.name) = lower(v.name)));
UPDATE public.clubs SET is_hidden = true WHERE federation_code = 'FFHM' AND external_id = 'L16'; -- comité régional, pas un club
-- FFSQUASH : 242 clubs sur ffsquash.com (102 pages départements) ; 5 ajoutés, 6 plus dans l'annuaire masqués.
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at, latitude, longitude)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now(), v.lat, v.lng
FROM (VALUES
  ('FFSQUASH', '013031', 'AILES SPORTIVES AIRBUS HELICOPTERS', 'Squash', '13700', 'Marignane', '13', NULL, NULL, NULL, 'https://www.ffsquash.com/fr/jouer-au-squash/comment-jouer-au-squash/trouver-un-club-de-squash-ou-pratiquer-squash/d/013031-ailes-sportives-airbus-helicopters.html', NULL::float8, NULL::float8),
  ('FFSQUASH', '031005', 'MOVIDA Castanet', 'Squash', '31320', 'Castanet-Tolosan', '31', '0561543199', NULL, NULL, 'https://www.ffsquash.com/fr/jouer-au-squash/comment-jouer-au-squash/trouver-un-club-de-squash-ou-pratiquer-squash/d/031005-movida-castanet.html', NULL::float8, NULL::float8),
  ('FFSQUASH', '033017', 'MY PADEL 33', 'Squash', '33640', 'Ayguemorte-les-Graves', '33', NULL, NULL, NULL, 'https://www.ffsquash.com/fr/jouer-au-squash/comment-jouer-au-squash/trouver-un-club-de-squash-ou-pratiquer-squash/d/033017-my-padel-33.html', NULL::float8, NULL::float8),
  ('FFSQUASH', '037005', 'BØ - Sports Social Club', 'Squash', '37210', 'Rochecorbon', '37', '0247543283', NULL, NULL, 'https://www.ffsquash.com/fr/jouer-au-squash/comment-jouer-au-squash/trouver-un-club-de-squash-ou-pratiquer-squash/d/037005-bo-sports-social-club.html', NULL::float8, NULL::float8),
  ('FFSQUASH', '062002', 'TENNIS CLUB BOULONNAIS', 'Squash', '62200', 'Boulogne-sur-Mer', '62', '0321801145', NULL, NULL, 'https://www.ffsquash.com/fr/jouer-au-squash/comment-jouer-au-squash/trouver-un-club-de-squash-ou-pratiquer-squash/d/062002-tennis-club-boulonnais.html', NULL::float8, NULL::float8)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url, lat, lng)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND (c.external_id = v.external_id OR lower(c.name) = lower(v.name)));
WITH x AS (SELECT id, to_jsonb(c) AS j FROM public.clubs c WHERE federation_code = 'FFSQUASH' AND NOT is_hidden AND external_id IN ('074003','092003','073002','038006','017006','035001')),
b AS (INSERT INTO public.clubs_cleanup_backup (club_id, reason, before) SELECT id, 'absent_annuaire', j FROM x)
UPDATE public.clubs SET is_hidden = true WHERE id IN (SELECT id FROM x);
-- FFSURF : 227 clubs sur surfingfrance.com ; 2 ajoutés, 1 renommé (Labenne → LOSC Surf).
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at, latitude, longitude)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now(), v.lat, v.lng
FROM (VALUES
  ('FFSURF', 'bigouden-surf-club', 'BIGOUDEN SURF CLUB', 'Surf', '29120', 'Plomeur', '29', NULL, 'contact@bigoudensurfclub.fr', NULL, 'https://www.surfingfrance.com/les-surf-clubs/les-clubs/carte-des-clubs/bigouden-surf-club.html', NULL::float8, NULL::float8),
  ('FFSURF', 'association-le-foil-a-serre-poncon', 'ASSOCIATION LE FOIL À SERRE-PONÇON', 'Surf', '05200', 'Embrun', '05', NULL, 'lefoilaserreponcon@gmail.com', NULL, 'https://www.surfingfrance.com/les-surf-clubs/les-clubs/carte-des-clubs/association-le-foil-a-serre-poncon.html', NULL::float8, NULL::float8)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url, lat, lng)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND (c.external_id = v.external_id OR lower(c.name) = lower(v.name)));
-- FFSURF : « Labenne Ocean Surf Club » s'appelle désormais « LOSC Surf » (même email), fiche mise à jour.
WITH x AS (SELECT id, to_jsonb(c) AS j FROM public.clubs c WHERE federation_code = 'FFSURF' AND source_url LIKE '%/labenne-ocean-surf-club.html'),
b AS (INSERT INTO public.clubs_cleanup_backup (club_id, reason, before) SELECT id, 'renomme_annuaire', j FROM x)
UPDATE public.clubs SET name = 'LOSC SURF', postal_code = '40230', city = 'Bénesse-Maremne', department_code = '40', latitude = NULL, longitude = NULL, geocode_failed = false,
  source_url = 'https://www.surfingfrance.com/les-surf-clubs/les-clubs/carte-des-clubs/losc-surf.html' WHERE id IN (SELECT id FROM x);
UPDATE public.clubs SET external_id = '30853', source_url = 'https://www.ffsavate.com/club-infos/le-ring-luconnais/' WHERE federation_code = 'FFSBFDA' AND external_id = '5282';
-- FFSBFDA : 718 clubs sur la carte ffsavate.com/clubs/trouver-un-club ; 132 nouveaux clubs (saison 2026-2027) ajoutés ; Le Ring Luçonnais a changé de fiche.
INSERT INTO public.clubs (federation_code, external_id, name, discipline, postal_code, city, department_code, region, phone, email, website, source_url, scraped_at, latitude, longitude)
SELECT v.federation_code, v.external_id, v.name, v.discipline, v.postal_code, v.city, v.department_code,
  (SELECT mode() WITHIN GROUP (ORDER BY c.region) FROM public.clubs c WHERE c.department_code = v.department_code AND c.region IS NOT NULL),
  v.phone, v.email, v.website, v.source_url, now(), v.lat, v.lng
FROM (VALUES
  ('FFSBFDA', '30253', 'SBF TRAMOYES', 'Savate boxe française', '01390', 'Tramoyes', '01', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/sbf-tramoyes/', 45.8741::float8, 4.9566::float8),
  ('FFSBFDA', '30185', 'PUNCH SAVATE GANNAT', 'Savate boxe française', '03800', 'Gannat', '03', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/punch-savate-gannat/', 46.0768::float8, 3.1786::float8),
  ('FFSBFDA', '30450', 'SAVATE BOXING CLUB LAURENTIN', 'Savate boxe française', '06700', 'Saint-Laurent-du-Var', '06', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-boxing-club-laurentin/', 43.6780::float8, 7.1883::float8),
  ('FFSBFDA', '30556', 'Savate Passion Boxe Française', 'Savate boxe française', '06110', 'Le Cannet', '06', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-passion-boxe-francaise/', 43.5692::float8, 7.0156::float8),
  ('FFSBFDA', '30281', 'LYNX 07', 'Savate boxe française', '07190', 'Saint-Sauveur-de-Montagut', '07', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/lynx-07/', 44.8214::float8, 4.5794::float8),
  ('FFSBFDA', '29995', 'SBC St Paul de Jarrat', 'Savate boxe française', '09120', 'Saint-Paul-de-Jarrat', '09', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/sbc-st-paul-de-jarrat/', 42.9129::float8, 1.6559::float8),
  ('FFSBFDA', '30901', 'BOXING CLUB SAVATE', 'Savate boxe française', '09100', 'Pamiers', '09', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/boxing-club-savate/', 43.1132::float8, 1.6064::float8),
  ('FFSBFDA', '30141', 'Les Cassés Savate Boxe Française', 'Savate boxe française', '11320', 'Les Cassés', '11', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/les-casses-savate-boxe-francaise/', 43.4250::float8, 1.8653::float8),
  ('FFSBFDA', '30390', 'Segala Boxing Club', 'Savate boxe française', '12800', 'Naucelle', '12', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/segala-boxing-club/', 44.1822::float8, 2.3399::float8),
  ('FFSBFDA', '30131', 'TEAM BORG', 'Savate boxe française', '13012', 'Marseille', '13', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/team-borg/', 43.3000::float8, 5.4130::float8),
  ('FFSBFDA', '30212', 'BOXING CLUB POING CHAUD', 'Savate boxe française', '13005', 'Marseille', '13', '0491428670', NULL, NULL, 'https://www.ffsavate.com/club-infos/boxing-club-poing-chaud/', 43.2930::float8, 5.4087::float8),
  ('FFSBFDA', '30165', 'HEROUVILLE INTER BOXES', 'Savate boxe française', '14200', 'HEROUVILLE ST CLAIR', '14', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/herouville-inter-boxes/', 49.2100::float8, -0.3354::float8),
  ('FFSBFDA', '30772', 'MJC BOXE FRANCAISE', 'Savate boxe française', '16300', 'BARBEZIEUX', '16', '0545782186', NULL, NULL, 'https://www.ffsavate.com/club-infos/mjc-boxe-francaise/', 45.4718::float8, -0.1597::float8),
  ('FFSBFDA', '30132', 'DIJON UNIVERSITE CLUB', 'Savate boxe française', '21000', 'Dijon', '21', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/dijon-universite-club/', 47.3326::float8, 5.0568::float8),
  ('FFSBFDA', '30533', 'Savate Club de Pleslin', 'Savate boxe française', '22490', 'Pleslin-Trigavou', '22', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-club-de-pleslin/', 48.5339::float8, -2.0550::float8),
  ('FFSBFDA', '30554', 'WALLABY BOXING', 'Savate boxe française', '23230', 'Gouzon', '23', '0555809277', NULL, NULL, 'https://www.ffsavate.com/club-infos/wallaby-boxing/', 46.1916::float8, 2.2368::float8),
  ('FFSBFDA', '30009', 'SAVATE CASTEL MONTOISE', 'Savate boxe française', '25660', 'Montrond-le-Château', '25', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-castel-montoise/', 47.1430::float8, 6.0445::float8),
  ('FFSBFDA', '30559', 'Body Bouge Savate des Collines', 'Savate boxe française', '26330', 'Châteauneuf-de-Galaure', '26', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/body-bouge-savate-des-collines/', 45.2305::float8, 4.9581::float8),
  ('FFSBFDA', '30389', 'BF SC NIMOIS ET MILHAUDOIS', 'Savate boxe française', '30260', 'Vic-le-Fesq', '30', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bf-sc-nimois-et-milhaudois/', 43.8660::float8, 4.0836::float8),
  ('FFSBFDA', '30075', 'Union Sportive Aviation Latécoère', 'Savate boxe française', '31500', 'Balma', '31', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/union-sportive-aviation-latecoere/', 43.6098::float8, 1.5034::float8),
  ('FFSBFDA', '30092', 'Savate Boxe Française Plaisantine', 'Savate boxe française', '31830', 'Plaisance-du-Touch', '31', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-boxe-francaise-plaisantine/', 43.5727::float8, 1.2950::float8),
  ('FFSBFDA', '30274', 'TUC CANNE DE COMBAT', 'Savate boxe française', '31400', 'Toulouse', '31', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/tuc-canne-de-combat/', 43.5800::float8, 1.4352::float8),
  ('FFSBFDA', '30305', 'Les Cann''Ailles de l''Ouest Toulousain', 'Savate boxe française', '31100', 'Léguevin', '31', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/les-cannailles-de-louest-toulousain/', 43.5892::float8, 1.2263::float8),
  ('FFSBFDA', '30401', 'TNT FIGHTERS', 'Savate boxe française', '31150', 'Bruguières', '31', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/tnt-fighters/', 43.7255::float8, 1.4111::float8),
  ('FFSBFDA', '30735', 'Le Ring Nailloux', 'Savate boxe française', '31560', 'Nailloux', '31', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/le-ring-nailloux/', 43.3560::float8, 1.6221::float8),
  ('FFSBFDA', '30000', 'CHANTECLER BOXE FRANCAISE', 'Savate boxe française', '33000', 'Bordeaux', '33', '0557870257', NULL, NULL, 'https://www.ffsavate.com/club-infos/chantecler-boxe-francaise/', 44.8544::float8, -0.5766::float8),
  ('FFSBFDA', '30043', 'Cardinal Boxing Club', 'Savate boxe française', '33141', 'Saillans', '33', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/cardinal-boxing-club/', 44.9594::float8, -0.2894::float8),
  ('FFSBFDA', '30213', 'SPUC-PESSAC', 'Savate boxe française', '33600', 'Pessac', '33', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/spuc-pessac/', 44.8113::float8, -0.6309::float8),
  ('FFSBFDA', '30388', 'DOJO BORDEAUX SAVATE ABEILLE', 'Savate boxe française', '33000', 'Bordeaux', '33', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/dojo-bordeaux-savate-abeille/', 44.8200::float8, -0.5700::float8),
  ('FFSBFDA', '30447', 'CLUB CANNE ET BATON D AQUITAINE', 'Savate boxe française', '33800', 'Bordeaux', '33', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/club-canne-et-baton-d-aquitaine/', 44.8263::float8, -0.5768::float8),
  ('FFSBFDA', '30578', 'CRD CLUB DE SAVATE', 'Savate boxe française', '33113', 'Saint-Symphorien', '33', '0556256805', NULL, NULL, 'https://www.ffsavate.com/club-infos/crd-club-de-savate/', 44.4333::float8, -0.4955::float8),
  ('FFSBFDA', '30616', 'Club de Boxes du Bassin d''Arcachon', 'Savate boxe française', '33260', 'La Teste-de-Buch', '33', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/club-de-boxes-du-bassin-darcachon/', 44.6336::float8, -1.1529::float8),
  ('FFSBFDA', '30627', 'SAVATE MULTI-BOXES PAYS FOYEN', 'Savate boxe française', '33220', 'Port-Sainte-Foy-et-Ponchapt', '33', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-multi-boxes-pays-foyen/', 44.8431::float8, 0.2106::float8),
  ('FFSBFDA', '30032', 'BF Beaulieu', 'Savate boxe française', '34740', 'Beaulieu', '34', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bf-beaulieu/', 43.7284::float8, 4.0206::float8),
  ('FFSBFDA', '30419', 'JUVIGNAC SAVATE BOXE FRANCAISE', 'Savate boxe française', '34990', 'Juvignac', '34', '0467108679', NULL, NULL, 'https://www.ffsavate.com/club-infos/juvignac-savate-boxe-francaise/', 43.6164::float8, 3.8077::float8),
  ('FFSBFDA', '30010', 'SAINT DOMINEUC BOXE FRANCAISE', 'Savate boxe française', '35190', 'Saint-Domineuc', '35', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/saint-domineuc-boxe-francaise/', 48.3685::float8, -1.8768::float8),
  ('FFSBFDA', '30087', 'SAVATE BOXE RENNAISE', 'Savate boxe française', '35630', 'Rennes', '35', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-boxe-rennaise/', 48.1109::float8, -1.6837::float8),
  ('FFSBFDA', '30219', 'USP SAVATE FORME', 'Savate boxe française', '36330', 'Le Poinçonnet', '36', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/usp-savate-forme/', 46.7645::float8, 1.7186::float8),
  ('FFSBFDA', '30316', 'Canne de Combat Tours', 'Savate boxe française', '37000', 'Tours', '37', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/canne-de-combat-tours/', 47.3922::float8, 0.7007::float8),
  ('FFSBFDA', '30112', 'ASVF SBC 38', 'Savate boxe française', '38090', 'Villefontaine', '38', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/asvf-sbc-38/', 45.6052::float8, 5.1723::float8),
  ('FFSBFDA', '30214', 'ALV SAVATE BOXE FRANCAISE', 'Savate boxe française', '38500', 'Voiron', '38', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/alv-savate-boxe-francaise/', 45.3766::float8, 5.5811::float8),
  ('FFSBFDA', '30486', 'TREILLIERES BOXING CLUB', 'Savate boxe française', '44880', 'Treillières', '44', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/treillieres-boxing-club/', 47.3096::float8, -1.6317::float8),
  ('FFSBFDA', '30626', 'SMOC BOXE''S', 'Savate boxe française', '45800', 'ST JEAN DE BRAYE', '45', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/smoc-boxes/', 47.9065::float8, 1.9549::float8),
  ('FFSBFDA', '30657', 'BF GATINAIS', 'Savate boxe française', '45320', 'Château-Renard', '45', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bf-gatinais/', 47.9229::float8, 2.9288::float8),
  ('FFSBFDA', '30011', 'SAVATE Boxe Française 51', 'Savate boxe française', '51130', 'Sézanne', '51', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-boxe-francaise-51/', 48.8114::float8, 3.7904::float8),
  ('FFSBFDA', '30555', 'COS VILLERS SEC SAVATE BF CANNE', 'Savate boxe française', '54600', 'VILLERS LES NANCY', '54', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/cos-villers-sec-savate-bf-canne/', 48.6761::float8, 6.1496::float8),
  ('FFSBFDA', '30813', 'PUNCH', 'Savate boxe française', '54000', 'Nancy', '54', '0383274490', NULL, NULL, 'https://www.ffsavate.com/club-infos/punch/', 48.6836::float8, 6.1815::float8),
  ('FFSBFDA', '30108', 'Savate Boxe Française Semécourt', 'Savate boxe française', '57280', 'Semécourt', '57', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-boxe-francaise-semecourt/', 49.1936::float8, 6.1343::float8),
  ('FFSBFDA', '30485', 'KLIMAX CLUB', 'Savate boxe française', '57050', 'Metz', '57', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/klimax-club/', 49.1283::float8, 6.1681::float8),
  ('FFSBFDA', '30001', 'BFCRECQUIGNIES', 'Savate boxe française', '59245', 'Recquignies', '59', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bfcrecquignies/', 50.2856::float8, 4.0429::float8),
  ('FFSBFDA', '30028', 'SAVATE FORME BODY BOXING', 'Savate boxe française', '59212', 'Wignehies', '59', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-forme-body-boxing/', 50.0179::float8, 4.0123::float8),
  ('FFSBFDA', '30407', 'FFIVE S SAVATE BF 62', 'Savate boxe française', '62200', 'Équihen-Plage', '62', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/ffive-s-savate-bf-62/', 50.6766::float8, 1.5707::float8),
  ('FFSBFDA', '30807', 'L''Egide', 'Savate boxe française', '62190', 'Thérouanne', '62', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/legide/', 50.6335::float8, 2.2569::float8),
  ('FFSBFDA', '30385', 'US GERVAISIENNE', 'Savate boxe française', '63390', 'Saint-Gervais-d''Auvergne', '63', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/us-gervaisienne/', 46.0254::float8, 2.8223::float8),
  ('FFSBFDA', '29993', 'Fight School Biarritz', 'Savate boxe française', '64200', 'Biarritz', '64', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/fight-school-biarritz/', 43.4706::float8, -1.5603::float8),
  ('FFSBFDA', '30104', 'SICSBT BOXE FRANCAISE', 'Savate boxe française', '64340', 'Bayonne', '64', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/sicsbt-boxe-francaise/', 43.4824::float8, -1.4666::float8),
  ('FFSBFDA', '30105', 'B.F.S Boxe Française Savate Strasbourg', 'Savate boxe française', '67200', 'Strasbourg', '67', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/b-f-s-boxe-francaise-savate-strasbourg/', 48.5644::float8, 7.7223::float8),
  ('FFSBFDA', '30172', 'Cardiozone', 'Savate boxe française', '67450', 'Lampertheim', '67', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/cardiozone/', 48.6515::float8, 7.7219::float8),
  ('FFSBFDA', '30467', 'LA POPULAIRE', 'Savate boxe française', '67100', 'Strasbourg', '67', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/la-populaire/', 48.5286::float8, 7.7753::float8),
  ('FFSBFDA', '30254', 'A.N.G', 'Savate boxe française', '68170', 'Rixheim', '68', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/a-n-g/', 47.7643::float8, 7.3914::float8),
  ('FFSBFDA', '29985', 'ASC LE LYON D ARGENT', 'Savate boxe française', '69003', 'Lyon', '69', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/asc-le-lyon-d-argent/', 45.7607::float8, 4.8713::float8),
  ('FFSBFDA', '30135', 'BRON BOXING ACADEMY', 'Savate boxe française', '69500', 'Bron', '69', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bron-boxing-academy/', 45.7424::float8, 4.9078::float8),
  ('FFSBFDA', '30471', 'Lyon Nord Combats', 'Savate boxe française', '69650', 'Saint-Germain-au-Mont-d''Or', '69', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/lyon-nord-combats/', 45.8831::float8, 4.8128::float8),
  ('FFSBFDA', '30734', 'Centre Laïque de Loisirs Educatifs de Francheville', 'Savate boxe française', '69340', 'Francheville', '69', '0478591418', NULL, NULL, 'https://www.ffsavate.com/club-infos/centre-laique-de-loisirs-educatifs-de-francheville/', 45.7363::float8, 4.7645::float8),
  ('FFSBFDA', '30171', 'La Savate Velfalienne', 'Savate boxe française', '70000', 'Vellefaux', '70', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/la-savate-velfalienne/', 47.5573::float8, 6.1379::float8),
  ('FFSBFDA', '30744', 'ecole éduenne de sports de combat et défense', 'Savate boxe française', '71400', 'Autun', '71', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/ecole-eduenne-de-sports-de-combat-et-defense/', 46.9503::float8, 4.2967::float8),
  ('FFSBFDA', '30310', 'SAVATE BOXING CLUB', 'Savate boxe française', '72160', 'Tuffé', '72', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-boxing-club-2/', 48.0852::float8, 0.5502::float8),
  ('FFSBFDA', '30109', 'SAVATE ET ARNIS DES ALPES', 'Savate boxe française', '73230', 'Saint-Alban-Leysse', '73', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-et-arnis-des-alpes/', 45.5769::float8, 5.9575::float8),
  ('FFSBFDA', '30497', 'Boxing Spirit', 'Savate boxe française', '74370', 'Agornay', '74', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/boxing-spirit/', 45.9421::float8, 6.1328::float8),
  ('FFSBFDA', '30579', 'THE PHOENIX CLUB', 'Savate boxe française', '74300', 'Thyez', '74', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/the-phoenix-club/', 46.0839::float8, 6.5413::float8),
  ('FFSBFDA', '30806', 'LEDA BETCHE', 'Savate boxe française', '74110', 'Morzine', '74', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/leda-betche/', 46.1864::float8, 6.6961::float8),
  ('FFSBFDA', '29986', 'K.A.J.Y.N.', 'Savate boxe française', '75011', 'Paris', '75', '0951100919', NULL, NULL, 'https://www.ffsavate.com/club-infos/k-a-j-y-n/', 48.8517::float8, 2.3836::float8),
  ('FFSBFDA', '30033', 'Savate Montmartre Boxe Française', 'Savate boxe française', '75018', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-montmartre-boxe-francaise/', 48.8848::float8, 2.3356::float8),
  ('FFSBFDA', '30066', 'AS BANQUE DE FRANCE', 'Savate boxe française', '75002', 'Paris', '75', '0142922179', NULL, NULL, 'https://www.ffsavate.com/club-infos/as-banque-de-france/', 48.8657::float8, 2.3392::float8),
  ('FFSBFDA', '30228', 'ARECAM', 'Savate boxe française', '75013', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/arecam/', 48.8223::float8, 2.3619::float8),
  ('FFSBFDA', '30276', 'PHOENIX 13', 'Savate boxe française', '75018', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/phoenix-13/', 48.8259::float8, 2.3762::float8),
  ('FFSBFDA', '30277', 'Montpar Boxing Club', 'Savate boxe française', '75014', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/montpar-boxing-club/', 48.8321::float8, 2.3219::float8),
  ('FFSBFDA', '30311', 'BF MASSERAN', 'Savate boxe française', '75007', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bf-masseran/', 48.8510::float8, 2.3097::float8),
  ('FFSBFDA', '30340', 'Association APOLLO', 'Savate boxe française', '75019', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/association-apollo/', 48.8993::float8, 2.3813::float8),
  ('FFSBFDA', '30468', 'Manin Paris 19', 'Savate boxe française', '75019', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/manin-paris-19/', 48.8896::float8, 2.3988::float8),
  ('FFSBFDA', '30487', 'Amicale sportive Postel', 'Savate boxe française', '75019', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/amicale-sportive-postel/', 48.8844::float8, 2.3934::float8),
  ('FFSBFDA', '30682', 'ADPPS', 'Savate boxe française', NULL, 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/adpps/', NULL::float8, NULL::float8),
  ('FFSBFDA', '30695', 'ASC BNP PARIBAS', 'Savate boxe française', '75010', 'Paris', '75', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/asc-bnp-paribas/', 48.8818::float8, 2.3498::float8),
  ('FFSBFDA', '30004', 'BFS ANCOEUR GRANDPUITS', 'Savate boxe française', '77720', 'Bombon', '77', '0164387103', NULL, NULL, 'https://www.ffsavate.com/club-infos/bfs-ancoeur-grandpuits/', 48.5716::float8, 2.8565::float8),
  ('FFSBFDA', '30027', 'BOX IN LAGNY', 'Savate boxe française', '77400', 'LAGNY SUR MARNE', '77', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/box-in-lagny/', 48.8770::float8, 2.6916::float8),
  ('FFSBFDA', '30074', 'AMA Academy', 'Savate boxe française', '77600', 'Serris', '77', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/ama-academy/', 48.8532::float8, 2.7894::float8),
  ('FFSBFDA', '30106', 'UPPERCUT', 'Savate boxe française', '77166', 'EVRY GREGY SUR YERRE', '77', '0164066400', NULL, NULL, 'https://www.ffsavate.com/club-infos/uppercut/', 48.6706::float8, 2.6359::float8),
  ('FFSBFDA', '30215', 'ASBFP', 'Savate boxe française', '77220', 'Presles-en-Brie', '77', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/asbfp/', 48.7098::float8, 2.7401::float8),
  ('FFSBFDA', '30603', 'CRECY BOXE FRANCAISE', 'Savate boxe française', '77580', 'CRECY LA CHAPELLE', '77', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/crecy-boxe-francaise/', 48.8555::float8, 2.9115::float8),
  ('FFSBFDA', '30733', 'Boxe Française Canne de Combat AVON', 'Savate boxe française', '77210', 'Avon', '77', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/boxe-francaise-canne-de-combat-avon/', 48.4169::float8, 2.7299::float8),
  ('FFSBFDA', '30067', 'BFSA', 'Savate boxe française', '78770', 'AUTEUIL LE ROI', '78', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bfsa/', 48.8407::float8, 1.8188::float8),
  ('FFSBFDA', '30339', 'C.A.M.V BOXE FRANCAISE', 'Savate boxe française', '78200', 'MANTES LA VILLE', '78', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/c-a-m-v-boxe-francaise/', 48.9948::float8, 1.6997::float8),
  ('FFSBFDA', '30557', 'ASSOCIATION SPORTIVE DE FONTENAY LE FLEURY', 'Savate boxe française', '78330', 'Fontenay-le-Fleury', '78', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/association-sportive-de-fontenay-le-fleury/', 48.8110::float8, 2.0451::float8),
  ('FFSBFDA', '30560', 'Buc Boxe Team', 'Savate boxe française', '78530', 'Buc', '78', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/buc-boxe-team/', 48.7768::float8, 2.1281::float8),
  ('FFSBFDA', '30114', 'Open Boxe', 'Savate boxe française', '83140', 'Six-Fours-les-Plages', '83', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/open-boxe/', 43.0852::float8, 5.8503::float8),
  ('FFSBFDA', '30168', 'CSA MEDITERRANNEE', 'Savate boxe française', '83800', 'TOULON ARMEES', '83', '0494249000', NULL, NULL, 'https://www.ffsavate.com/club-infos/csa-mediterrannee/', 43.1367::float8, 5.9338::float8),
  ('FFSBFDA', '30282', 'BOXING SAVATE CANNETOISE', 'Savate boxe française', '83340', 'Le Cannet-des-Maures', '83', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/boxing-savate-cannetoise/', 43.3917::float8, 6.3391::float8),
  ('FFSBFDA', '30604', 'CSA DU QUARTIER BONAPARTE', 'Savate boxe française', '83007', 'Draguignan', '83', '0483081229', NULL, NULL, 'https://www.ffsavate.com/club-infos/csa-du-quartier-bonaparte/', 43.5323::float8, 6.4603::float8),
  ('FFSBFDA', '30493', 'NO AGE BOXING CLUB COURTHEZON', 'Savate boxe française', '84350', 'Courthézon', '84', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/no-age-boxing-club-courthezon/', 44.0878::float8, 4.8851::float8),
  ('FFSBFDA', '29987', 'BOXE FRANCAISE VENDEENNE', 'Savate boxe française', '85470', 'Brem-sur-Mer', '85', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/boxe-francaise-vendeenne/', 46.6126::float8, -1.8153::float8),
  ('FFSBFDA', '30658', 'Talmont Boxe Française', 'Savate boxe française', '85440', 'Talmont-Saint-Hilaire', '85', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/talmont-boxe-francaise/', 46.4728::float8, -1.6122::float8),
  ('FFSBFDA', '30169', 'SENS ARTS MARTIAUX', 'Savate boxe française', '89108', 'Sens', '89', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/sens-arts-martiaux/', 48.1987::float8, 3.2827::float8),
  ('FFSBFDA', '30312', 'ETIOLLES SBF', 'Savate boxe française', '91450', 'Étiolles', '91', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/etiolles-sbf/', 48.6407::float8, 2.4616::float8),
  ('FFSBFDA', '30545', 'Savate Training System', 'Savate boxe française', '91170', 'Viry-Châtillon', '91', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/savate-training-system/', 48.6619::float8, 2.3646::float8),
  ('FFSBFDA', '30608', 'Espace Loisirs Sports Biévrois', 'Savate boxe française', '91570', 'Bièvres', '91', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/espace-loisirs-sports-bievrois/', 48.7558::float8, 2.2126::float8),
  ('FFSBFDA', '30042', 'LA ROSE COUVERTE DE PANAME', 'Savate boxe française', '92160', 'Antony', '92', '0142374061', NULL, NULL, 'https://www.ffsavate.com/club-infos/la-rose-couverte-de-paname/', 48.7486::float8, 2.3108::float8),
  ('FFSBFDA', '30068', 'C O M B BAGNEUX', 'Savate boxe française', '92220', 'Bagneux', '92', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/c-o-m-b-bagneux/', 48.7942::float8, 2.3106::float8),
  ('FFSBFDA', '30256', 'AC BOULOGNE BILLANCOURT', 'Savate boxe française', '92100', 'BOULOGNE BILLANCOURT', '92', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/ac-boulogne-billancourt/', 48.8306::float8, 2.2508::float8),
  ('FFSBFDA', '29989', 'CSME - Boxe Française', 'Savate boxe française', '93800', 'EPINAY SUR SEINE', '93', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/csme-boxe-francaise/', 48.9595::float8, 2.2920::float8),
  ('FFSBFDA', '30542', 'Dessine moi Pleyel', 'Savate boxe française', '93200', 'Saint-Denis', '93', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/dessine-moi-pleyel/', 48.9224::float8, 2.3412::float8),
  ('FFSBFDA', '29990', 'PUNCHING BOXE DE NOGENT PERREUX', 'Savate boxe française', '94130', 'NOGENT SUR MARNE', '94', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/punching-boxe-de-nogent-perreux/', 48.8383::float8, 2.4838::float8),
  ('FFSBFDA', '30107', 'METHODE R et J LAFOND', 'Savate boxe française', '94170', 'LE PERREUX SUR MARNE', '94', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/methode-r-et-j-lafond/', 48.8552::float8, 2.5014::float8),
  ('FFSBFDA', '30436', 'USA BFS', 'Savate boxe française', '94140', 'Alfortville', '94', '0143539156', NULL, NULL, 'https://www.ffsavate.com/club-infos/usa-bfs/', 48.7800::float8, 2.4248::float8),
  ('FFSBFDA', '30605', 'ACADEMIE BOXE CHOISY', 'Savate boxe française', '94600', 'Choisy-le-Roi', '94', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/academie-boxe-choisy/', 48.7700::float8, 2.4086::float8),
  ('FFSBFDA', '29991', 'BC DE FRANCONVILLE', 'Savate boxe française', '95130', 'FRANCONVILLE', '95', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bc-de-franconville/', 48.9971::float8, 2.2257::float8),
  ('FFSBFDA', '30070', 'CERGY BOXE FRANCAISE', 'Savate boxe française', '95800', 'CERGY ST CHRISTOPHE', '95', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/cergy-boxe-francaise/', 49.0450::float8, 2.0413::float8),
  ('FFSBFDA', '30071', 'CLUB ADAMOIS DE BF', 'Savate boxe française', '95290', 'Beaumont-sur-Oise', '95', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/club-adamois-de-bf/', 49.1406::float8, 2.2883::float8),
  ('FFSBFDA', '30089', 'K-Boxing Club', 'Savate boxe française', '95490', 'Vauréal', '95', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/k-boxing-club/', 49.0262::float8, 2.0140::float8),
  ('FFSBFDA', '30216', 'KARUKERA FIGHTING SYSTEM', 'Savate boxe française', '97190', 'Les Abymes', '971', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/karukera-fighting-system/', 16.2629::float8, -61.4574::float8),
  ('FFSBFDA', '30257', 'BOXING CLUB DE GOYAVE', 'Savate boxe française', '97128', 'Goyave', '971', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/boxing-club-de-goyave/', 16.1319::float8, -61.5847::float8),
  ('FFSBFDA', '30449', 'Union Sportive des Caps', 'Savate boxe française', '97227', 'Sainte-Anne', '972', '0596766936', NULL, NULL, 'https://www.ffsavate.com/club-infos/union-sportive-des-caps/', 14.4604::float8, -60.8488::float8),
  ('FFSBFDA', '30073', 'Couserans multi-boxes guyane', 'Savate boxe française', '97354', 'Matoury', '973', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/couserans-multi-boxes-guyane/', 4.8262::float8, -52.3374::float8),
  ('FFSBFDA', '30539', 'CERCLE KOUROUCIEN SAVATE', 'Savate boxe française', '97310', 'Kourou', '973', '0594322876', NULL, NULL, 'https://www.ffsavate.com/club-infos/cercle-kouroucien-savate/', 5.1755::float8, -52.6478::float8),
  ('FFSBFDA', '30854', 'YANAMAZONE BOXING CLUB', 'Savate boxe française', '97300', 'Montjoly', '973', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/yanamazone-boxing-club/', 4.9142::float8, -52.2678::float8),
  ('FFSBFDA', '30170', 'JPPDA-TRP', 'Savate boxe française', '97420', 'Le Port', '974', '0262436849', NULL, NULL, 'https://www.ffsavate.com/club-infos/jppda-trp/', -20.9609::float8, 55.3143::float8),
  ('FFSBFDA', '30217', 'Association Sportive Culturelle de Bois de Nèfles', 'Savate boxe française', '97411', 'Saint-Paul', '974', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/association-sportive-culturelle-de-bois-de-nefles/', -21.0006::float8, 55.3310::float8),
  ('FFSBFDA', '30258', 'BFSR', 'Savate boxe française', '97439', 'Sainte-Rose', '974', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/bfsr/', -21.1293::float8, 55.7874::float8),
  ('FFSBFDA', '30313', 'KANN KOMBA SAVAT''', 'Savate boxe française', '97432', 'RAVINE DES CABRIS', '974', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/kann-komba-savat/', -21.2917::float8, 55.4515::float8),
  ('FFSBFDA', '30314', 'NOUT TOUTE ENSEMB''', 'Savate boxe française', '97419', 'Saint-Paul', '974', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/nout-toute-ensemb/', -21.0320::float8, 55.2830::float8),
  ('FFSBFDA', '30400', 'ACADEMIE SAVATE DIONYSIEN', 'Savate boxe française', '97400', 'Saint-Denis', '974', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/academie-savate-dionysien/', -20.9001::float8, 55.4479::float8),
  ('FFSBFDA', '30583', 'Elite Boxing Club', 'Savate boxe française', '97419', 'La Possession', '974', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/elite-boxing-club/', -20.9345::float8, 55.3357::float8),
  ('FFSBFDA', '30821', 'CLUB DE B F DE SALAZIE', 'Savate boxe française', '97433', 'Salazie', '974', NULL, NULL, NULL, 'https://www.ffsavate.com/club-infos/club-de-b-f-de-salazie/', -21.0349::float8, 55.5279::float8)
) AS v(federation_code, external_id, name, discipline, postal_code, city, department_code, phone, email, website, source_url, lat, lng)
WHERE NOT EXISTS (SELECT 1 FROM public.clubs c WHERE c.federation_code = v.federation_code AND c.external_id = v.external_id);

-- Statut du recomptage (partie 2)
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFVV', 154, DATE '2026-12-24', '154 clubs sur ffvp.fr (hors fédération et comité Océan Indien) ; 3 clubs ajoutés (ePlaneur, Les Aiglons 91, Ailes Montrougiennes) ; la fiche « Fédération Française de Vol en Planeur » masquée (ce n''est pas un club).', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFSG', 159, DATE '2026-12-24', '159 clubs sur ffsportsdeglace.fr, tous en base ; Petit Caux Sports de Glace absent de l annuaire, masqué.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFR13', 173, DATE '2026-12-24', 'Environ 173 clubs sur ffr13.fr (193 fiches moins comités et ligues) ; 12 clubs ajoutés. Base à 173 après ajout.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFDF', NULL, NULL, 'Aucun annuaire public des clubs sur ff-flyingdisc.fr (dernier chiffre publié : 158 clubs en 2022-2023) ; 169 en base, recomptage impossible.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFH', 119, DATE '2026-12-29', '119 clubs (179 lieux) ; 6 ajoutés (Réunion + Blainville-Crevon) ; aucun club en trop.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFBS', 184, DATE '2026-12-29', '184 clubs (recherche par rayon) ; 1 ajouté (Black Bears Lisieux) ; aucun en trop.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFHM', 290, DATE '2026-12-29', '290 fiches (hors comité L16, masqué) ; 25 ajoutés ; société Suong Invest ignorée.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFSQUASH', 242, DATE '2026-12-29', '242 clubs (liste par département, exhaustive) ; 5 ajoutés ; 6 absents masqués.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFSURF', 227, DATE '2026-12-29', '227 clubs (carte exhaustive) ; 2 ajoutés ; Labenne Ocean SC renommé LOSC Surf.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFL', 355, DATE '2026-12-29', '355 clubs sur la carte fflutte.com = 355 en base ; 40 fiches de plus dans le sitemap mais sans adresse ni carte, non ajoutées.', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
INSERT INTO public.federation_scraping_status (sigle, source_total, source_checked_on, check_note, updated_at) VALUES ('FFSBFDA', 718, DATE '2026-12-29', '718 clubs (carte) ; 132 nouveaux ajoutés ; 1 fiche mise à jour (Luçon).', now())
  ON CONFLICT (sigle) DO UPDATE SET source_total = EXCLUDED.source_total, source_checked_on = EXCLUDED.source_checked_on, check_note = EXCLUDED.check_note, updated_at = now();
