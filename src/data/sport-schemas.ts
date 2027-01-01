/**
 * Schémas des fiches sport (bibliothèque Athlace, décembre 2026).
 *
 * Un dessin SVG par sport dans src/assets/sport-schemas/<id du sport>.svg, au même style pour tous :
 * 960 × 640, fond nuit, lignes crème, repères numérotés en pastilles lime. On peut l'ouvrir et le modifier
 * dans n'importe quel éditeur (Figma, Illustrator, Inkscape, VS Code).
 * Ici : le titre et la légende. La légende suit l'ordre des pastilles numérotées du dessin, une entrée par pastille
 * (sport-media.test.ts le vérifie). Le champ « schema » de src/data/sport-guides.ts choisit le schéma d'une fiche.
 * Mode d'emploi complet : docs/PHOTOS-ET-SCHEMAS.md
 */
export interface SportSchemaText { cap: string; legend: string[] }

export const SPORT_SCHEMA_TEXTS: Record<string, SportSchemaText> = {
  "football": {
    cap: "Le terrain de football",
    legend: ["But", "Surface de réparation", "Point de penalty", "Rond central", "Ligne médiane"],
  },
  "football-americain": {
    cap: "Le terrain de football américain",
    legend: ["Poteaux", "Zone d'en-but", "Lignes de yards", "Milieu du terrain", "Ligne à atteindre"],
  },
  "rugby": {
    cap: "Le terrain de rugby",
    legend: ["Poteaux", "En-but", "Ligne de but", "Ligne des 22 m", "Ligne médiane"],
  },
  "rugby-a-xiii": {
    cap: "Le terrain de rugby à XIII",
    legend: ["Poteaux", "En-but", "Ligne de but", "Ligne des 20 m", "Ligne médiane"],
  },
  "basketball": {
    cap: "Le terrain de basket",
    legend: ["Panier", "Raquette", "Ligne à trois points", "Rond central", "Ligne médiane"],
  },
  "handball": {
    cap: "Le terrain de handball",
    legend: ["But", "Zone du gardien", "Ligne des 7 m", "Ligne des 9 m", "Ligne médiane"],
  },
  "volley": {
    cap: "Le terrain de volley",
    legend: ["Filet", "Ligne centrale", "Ligne d'attaque", "Zone arrière", "Ligne de fond"],
  },
  "hockey-sur-gazon": {
    cap: "Le terrain de hockey sur gazon",
    legend: ["But", "Cercle de tir", "Point de penalty", "Ligne des 23 m", "Ligne médiane"],
  },
  "hockey-sur-glace": {
    cap: "La patinoire de hockey",
    legend: ["But", "Zone du gardien", "Ligne bleue", "Point d'engagement central", "Ligne rouge"],
  },
  "baseball-softball": {
    cap: "Le terrain de baseball",
    legend: ["Marbre", "Première base", "Monticule du lanceur", "Champ intérieur", "Champ extérieur"],
  },
  "ultimate-et-disc": {
    cap: "Le terrain d'ultimate",
    legend: ["En-but de départ", "Aire de jeu", "En-but adverse", "Ligne de touche", "Passe du disque"],
  },
  "polo": {
    cap: "Le terrain de polo",
    legend: ["But", "Lignes de pénalité", "Milieu du terrain", "Joueur à cheval", "Balle et maillet"],
  },
  "tennis": {
    cap: "Le court de tennis",
    legend: ["Filet", "Ligne de service", "Carré de service", "Ligne latérale de double", "Couloir de double"],
  },
  "badminton": {
    cap: "Le terrain de badminton",
    legend: ["Filet", "Zone de service", "Demi-terrain", "Ligne de fond", "Ligne de côté"],
  },
  "tennis-de-table": {
    cap: "La table de tennis de table",
    legend: ["Filet", "Demi-table", "Demi-table adverse", "Ligne de fond", "Ligne de côté"],
  },
  "squash": {
    cap: "Le court de squash, vu de dessus",
    legend: ["Mur frontal", "Carré de service", "Ligne de séparation", "Ligne médiane", "Zone arrière"],
  },
  "natation": {
    cap: "Le bassin de natation",
    legend: ["Plots de départ", "Couloir", "Mur de virage", "Ligne au fond du bassin", "Ligne d'eau"],
  },
  "plongee-et-sports-sous-marins": {
    cap: "La plongée sous-marine",
    legend: ["Bouteille", "Masque et détendeur", "Palmes", "Bulles et surface", "Fond marin"],
  },
  "chasse-sous-marine": {
    cap: "Le milieu de la chasse sous-marine",
    legend: ["Apnéiste", "Masque et tuba", "Poisson", "Surface de l'eau", "Fond marin"],
  },
  "voile": {
    cap: "Un parcours de régate",
    legend: ["Ligne de départ", "Bouée au vent", "Bouée de parcours", "Bouée sous le vent", "Ligne d'arrivée"],
  },
  "aviron": {
    cap: "Le bassin d’aviron",
    legend: ["Départ", "Couloir", "Repère intermédiaire", "Repère de distance", "Arrivée"],
  },
  "canoe-kayak": {
    cap: "Un parcours de slalom",
    legend: ["Départ", "Porte de slalom", "Porte de slalom", "Trajectoire", "Arrivée"],
  },
  "surf": {
    cap: "Le spot de surf",
    legend: ["Plage", "Zone d'attente", "Déferlement", "Face de la vague", "Zone de sortie"],
  },
  "ski-nautique-et-wakeboard": {
    cap: "Le wakeboard tracté",
    legend: ["Bateau tracteur", "Corde de traction", "Pratiquant sur planche", "Direction du bateau", "Bouée de parcours"],
  },
  "motonautique": {
    cap: "Un circuit de motonautisme",
    legend: ["Embarcation motorisée", "Concurrent", "Bouée de virage", "Ligne de départ et d’arrivée", "Sens du parcours"],
  },
  "sauvetage-et-secourisme": {
    cap: "Le sauvetage sportif en mer",
    legend: ["Zone de plage", "Sauveteur", "Bouée tube de sauvetage", "Bouée de repère", "Trajet du sauveteur"],
  },
  "judo-jujitsu": {
    cap: "Le tatami",
    legend: ["Centre du tatami", "Zone de combat", "Zone de combat adverse", "Limite de combat", "Zone de sécurité"],
  },
  "karate": {
    cap: "L'aire de combat de karaté",
    legend: ["Karatéka en garde", "Technique de jambe", "Aire de combat", "Limite de l'aire", "Zone de sécurité"],
  },
  "taekwondo": {
    cap: "L'aire de combat de taekwondo",
    legend: ["Technique de jambe", "Adversaire en garde", "Aire de combat", "Limite octogonale", "Zone de sécurité"],
  },
  "aikido": {
    cap: "Le tatami d’aïkido",
    legend: ["Partenaire", "Partenaire", "Tatami", "Limite de pratique", "Espace de sécurité"],
  },
  "arts-martiaux-chinois": {
    cap: "L'aire de pratique",
    legend: ["Posture de taolu", "Posture de garde", "Aire de pratique", "Limite de l'aire", "Zone périphérique"],
  },
  "boxe-anglaise": {
    cap: "Le ring de boxe",
    legend: ["Boxeur", "Adversaire", "Coin du ring", "Cordes", "Bordure extérieure"],
  },
  "savate-boxe-francaise": {
    cap: "Le ring de savate",
    legend: ["Technique de pied", "Adversaire", "Coin du ring", "Cordes", "Bordure extérieure"],
  },
  "kick-boxing-muay-thai": {
    cap: "Le ring de kick-boxing",
    legend: ["Combattant", "Adversaire", "Coin du ring", "Cordes", "Bordure extérieure"],
  },
  "boxe-americaine": {
    cap: "Le ring de full-contact",
    legend: ["Combattant", "Adversaire", "Coin du ring", "Cordes", "Bordure extérieure"],
  },
  "lutte": {
    cap: "L'aire de lutte",
    legend: ["Lutteur", "Adversaire", "Cercle central", "Zone de passivité", "Zone de protection"],
  },
  "escrime": {
    cap: "La piste d’escrime",
    legend: ["Ligne médiane", "Ligne de mise en garde", "Limite arrière", "Escrimeur", "Adversaire"],
  },
  "athletisme": {
    cap: "La piste et le stade",
    legend: ["Ligne de départ et d’arrivée", "Couloirs", "Virage", "Aire centrale", "Aire de saute"],
  },
  "triathlon": {
    cap: "Les trois épreuves du triathlon",
    legend: ["Natation", "Transition 1", "Cyclisme", "Transition 2", "Course à pied"],
  },
  "pentathlon-moderne": {
    cap: "Les épreuves du pentathlon moderne",
    legend: ["Escrime", "Natation", "Parcours d'obstacles", "Tir laser", "Course à pied"],
  },
  "course-d-orientation": {
    cap: "Une course d’orientation",
    legend: ["Départ", "Balise de contrôle", "Choix d'itinéraire", "Balise de contrôle", "Arrivée"],
  },
  "randonnee-pedestre": {
    cap: "Une randonnée",
    legend: ["Départ", "Randonneur", "Sentier", "Relief", "Destination"],
  },
  "escalade": {
    cap: "Le mur d’escalade",
    legend: ["Mur", "Prises", "Grimpeur", "Corde", "Zone de réception"],
  },
  "alpinisme-et-montagne": {
    cap: "L'ascension d'un sommet",
    legend: ["Départ", "Alpiniste", "Itinéraire", "Sommet", "Versant"],
  },
  "speleologie": {
    cap: "Une grotte en coupe",
    legend: ["Entrée", "Spéléologue", "Puits", "Galerie", "Zone d'eau"],
  },
  "cyclisme": {
    cap: "Une course sur route",
    legend: ["Départ", "Route", "Cycliste", "Sens de course", "Arrivée"],
  },
  "cyclotourisme": {
    cap: "Une sortie à vélo",
    legend: ["Départ", "Vélo équipé", "Itinéraire", "Point d'étape", "Destination"],
  },
  "equitation": {
    cap: "Un parcours de saut d’obstacles",
    legend: ["Carrière", "Obstacle", "Cheval et selle", "Obstacle", "Trajectoire"],
  },
  "golf": {
    cap: "Un trou de golf",
    legend: ["Aire de départ", "Fairway", "Bunker", "Obstacle d'eau", "Green et trou"],
  },
  "sports-canins-et-traineau": {
    cap: "Une course de traîneau",
    legend: ["Traîneau", "Chien de traction", "Attelage", "Piste", "Arrivée"],
  },
  "peche-sportive": {
    cap: "La pêche au bord de l’eau",
    legend: ["Pêcheur", "Canne", "Flotteur", "Poisson", "Berge"],
  },
  "ski": {
    cap: "Un slalom",
    legend: ["Départ", "Porte de slalom", "Skieur", "Porte de slalom", "Arrivée"],
  },
  "sports-de-glace": {
    cap: "La patinoire",
    legend: ["Patineur", "Patins", "Sens de déplacement", "Piste", "Bord de piste"],
  },
  "roller-et-skateboard": {
    cap: "Le skatepark",
    legend: ["Rampe", "Plan incliné", "Skateur", "Rail", "Rampe opposée"],
  },
  "char-a-voile": {
    cap: "Le char à voile sur la plage",
    legend: ["Vent", "Voile", "Châssis", "Roue", "Déplacement"],
  },
  "gymnastique": {
    cap: "Les agrès",
    legend: ["Praticable au sol", "Gymnaste", "Poutre", "Tapis", "Barres"],
  },
  "danse": {
    cap: "L'espace de danse",
    legend: ["Posture", "Mouvement", "Repère spatial", "Déplacement", "Espace de danse"],
  },
  "halterophilie-musculation-et-force": {
    cap: "Le plateau d’haltérophilie",
    legend: ["Barre", "Disques", "Disques", "Athlète", "Plateau"],
  },
  "twirling-baton": {
    cap: "L'aire de twirling",
    legend: ["Athlète", "Bâton", "Trajectoire du bâton", "Appuis", "Aire de pratique"],
  },
  "double-dutch": {
    cap: "Le double dutch",
    legend: ["Tourneur", "Tourneur", "Sauteur", "Première corde", "Deuxième corde"],
  },
  "sport-automobile": {
    cap: "Un circuit automobile",
    legend: ["Ligne de départ", "Voiture", "Concurrent", "Virage", "Zone des stands"],
  },
  "motocyclisme": {
    cap: "Un circuit moto",
    legend: ["Ligne de départ", "Moto", "Concurrent", "Virage", "Sens de circulation"],
  },
  "voitures-radiocommandees": {
    cap: "Une piste de voitures radiocommandées",
    legend: ["Voiture RC", "Concurrent", "Virage", "Repère de départ", "Zone de pilotage"],
  },
  "aeromodelisme": {
    cap: "Le terrain d’aéromodélisme",
    legend: ["Aéromodèle", "Pilote", "Radiocommande", "Piste", "Trajectoire"],
  },
  "parachutisme": {
    cap: "Un saut en parachute",
    legend: ["Avion", "Sortie de l'avion", "Voile", "Parachutiste", "Zone d'atterrissage"],
  },
  "vol-en-planeur": {
    cap: "Le vol en planeur",
    legend: ["Planeur", "Ascendance", "Trajectoire", "Relief", "Zone de sol"],
  },
  "vol-libre": {
    cap: "Le parapente",
    legend: ["Voile de parapente", "Suspentes", "Pilote", "Déplacement", "Relief"],
  },
  "ulm": {
    cap: "L'ULM pendulaire",
    legend: ["Aile", "Extrémité de l'aile", "Habitacle", "Structure", "Train roulant"],
  },
  "aviation": {
    cap: "La piste d'aérodrome",
    legend: ["Avion", "Seuil de piste", "Seuil opposé", "Axe de piste", "Bord de piste"],
  },
  "helicoptere": {
    cap: "L'hélicoptère et l'hélisurface",
    legend: ["Rotor principal", "Pale", "Rotor de queue", "Hélisurface", "Cabine"],
  },
  "aerostation": {
    cap: "La montgolfière",
    legend: ["Enveloppe", "Fuseaux de l'enveloppe", "Brûleur", "Nacelle", "Sol"],
  },
  "tir-sportif": {
    cap: "Le stand de tir",
    legend: ["Poste de tir", "Ligne de séparation", "Couloir", "Cible", "Centre de cible"],
  },
  "tir-a-l-arc": {
    cap: "Le pas de tir à l’arc",
    legend: ["Arc", "Corde", "Ligne de séparation", "Cible", "Centre de cible"],
  },
  "ball-trap": {
    cap: "Le terrain de ball-trap",
    legend: ["Zone de pratique", "Lanceur de plateaux", "Plateau", "Plateau", "Limite de zone"],
  },
  "javelot-tir-sur-cible": {
    cap: "Le pas de tir au javelot",
    legend: ["Javelot", "Pointe", "Limite de zone", "Cible", "Centre"],
  },
  "billard": {
    cap: "La table de billard",
    legend: ["Queue", "Bille blanche", "Billes de jeu", "Poche", "Bande"],
  },
  "bowling-et-quilles": {
    cap: "La piste de bowling",
    legend: ["Boule", "Ligne de faute", "Piste", "Rigole", "Quilles"],
  },
  "petanque-et-jeu-provencal": {
    cap: "Le terrain de pétanque",
    legend: ["Cercle de lancer", "Trajectoire", "But (cochonnet)", "Boules", "Limite de terrain"],
  },
  "sport-boules": {
    cap: "Le terrain de sport boules",
    legend: ["Zone de lancement", "Ligne de jeu", "Trajectoire", "But", "Boule"],
  },
  "echecs": {
    cap: "L'échiquier",
    legend: ["Pièces noires", "Pions noirs", "Cases de l'échiquier", "Pions blancs", "Pièces blanches"],
  },
  "pelote-basque": {
    cap: "Le fronton",
    legend: ["Fronton", "Ligne de repère", "Joueur", "Pelote", "Limite du terrain"],
  },
  "longue-paume": {
    cap: "Le terrain de longue paume",
    legend: ["Joueur", "Ligne de repère", "Séparation des camps", "Balle", "Adversaire"],
  },
  "balle-au-tambourin": {
    cap: "Le terrain de balle au tambourin",
    legend: ["Joueur", "Tambourin", "Balle", "Ligne médiane", "Adversaire"],
  },
  "ballon-au-poing": {
    cap: "Le terrain de ballon au poing",
    legend: ["Joueur", "Ballon", "Repère de séparation", "Adversaire", "Ligne de jeu"],
  },
  "course-camarguaise": {
    cap: "L'arène de la course camarguaise",
    legend: ["Taureau", "Attributs à décrocher", "Raseteur", "Aire de course", "Barrière"],
  },
  "course-landaise": {
    cap: "L'arène de la course landaise",
    legend: ["Vache landaise", "Sauteur", "Trajectoire", "Accès à l'arène", "Limite de l'arène"],
  },
  "joute-et-sauvetage-nautique": {
    cap: "La joute nautique",
    legend: ["Barque", "Jouteur", "Jouteur adverse", "Barque adverse", "Zone de rencontre"],
  },
  "handisport": {
    cap: "Un exemple : le basket fauteuil",
    legend: ["Sportif en fauteuil", "Adversaire", "Ballon", "Aire de jeu", "Zone de jeu"],
  },
  "sport-adapte": {
    cap: "Des ateliers de sport adapté",
    legend: ["Atelier de déplacement", "Atelier de coordination", "Ballon", "Atelier d'équilibre", "Espace de pratique"],
  },
  "curling": {
    cap: "La piste de curling",
    legend: ["Bloc de départ", "Ligne de lâcher", "Balayage", "La maison", "Le bouton"],
  },
  "rugby--competition-a-xv": {
    cap: "Une mêlée au rugby à XV",
    legend: ["Mêlée : 8 avants de chaque côté", "Demi de mêlée", "Ligne des trois-quarts", "Arrière", "En-but : on y aplatit l'essai"],
  },
  "rugby--competition-a-x": {
    cap: "Le rugby à X : moins de joueurs, plus d'espace",
    legend: ["Mêlée à 5 joueurs", "Demi de mêlée", "Ligne d'attaque", "Grands espaces à exploiter", "En-but"],
  },
  "rugby--competition-a-7": {
    cap: "Le rugby à 7 : sept joueurs sur un grand terrain",
    legend: ["Mêlée à 3 joueurs", "Demi de mêlée", "Ailier lancé dans l'espace", "Essai dans l'en-but", "Transformation tentée en drop"],
  },
  "rugby--rugby-a-5-loisir-bien-etre": {
    cap: "Le rugby à 5 : on touche au lieu de plaquer",
    legend: ["En-but de 5 m", "Porteur du ballon", "Toucher à deux mains : l'action s'arrête", "Passe toujours vers l'arrière", "Défenseurs alignés"],
  },
  "rugby--rugby-loisir-avec-plaquage": {
    cap: "Du plaquage au ruck",
    legend: ["Plaquage à deux bras, de la taille aux pieds", "Ballon libéré au sol", "Ruck : les soutiens se lient au-dessus du ballon", "Ligne de hors-jeu de chaque camp", "Défense qui se replace"],
  },
  "rugby--rugby-sante": {
    cap: "Une séance de rugby santé",
    legend: ["Terrain réduit, adapté au groupe", "Échauffement en cercle", "Atelier de passes", "Plots de délimitation", "Petit jeu au toucher"],
  },
  "rugby--beach": {
    cap: "Le terrain de beach rugby",
    legend: ["Terrain de sable", "En-but", "Drapeaux de coin", "Un arbitre sur chaque ligne de touche", "Toucher à deux mains sur le maillot ou le short"],
  },
  "rugby--rugby-entreprises": {
    cap: "Deux terrains de rugby à 5 sur un terrain de rugby",
    legend: ["Terrain de rugby classique", "Terrain de rugby à 5 n° 1, tracé dans la largeur", "Terrain de rugby à 5 n° 2", "En-buts de 5 m", "Équipe d'entreprise, souvent mixte"],
  },
  "handball--handball-a-7": {
    cap: "Attaque placée au handball à 7",
    legend: ["Zone des 6 m : seul le gardien y entre", "Ligne des 9 m", "Défense alignée devant sa zone", "Attaque placée : 6 joueurs autour de la défense", "Point de jet de 7 m"],
  },
  "handball--hand-a-4": {
    cap: "Deux terrains de hand à 4 dans la largeur",
    legend: ["Terrain de handball classique", "Terrain de hand à 4, dans la largeur", "But mobile", "Gardien", "Trois joueurs de champ par équipe"],
  },
  "handball--handfit": {
    cap: "Une séance de Handfit en ateliers",
    legend: ["Hand Roll : échauffement en se massant avec une balle", "Hand Balance : ateliers en binôme", "Renforcement et cardio à son rythme", "Petits jeux avec ballon, sans contact", "Animateur Handfit"],
  },
  "handball--beach-handball": {
    cap: "Le terrain de beach handball",
    legend: ["Terrain de sable de 27 m sur 12 m", "Zone de but rectangulaire de 6 m", "Gardien", "Kung-fu : passe attrapée en l'air puis tir, 2 points", "Zone de changement"],
  },
  "judo-jujitsu--judo": {
    cap: "Saisie puis projection au judo",
    legend: ["Kimono (judogi) et ceinture de grade", "Saisie du revers et de la manche (kumikata)", "Projection : le partenaire est déséquilibré puis projeté", "Chute amortie (ukemi) : on frappe le tapis", "Tatami : il amortit les chutes"],
  },
  "judo-jujitsu--taiso": {
    cap: "Une séance de taïso",
    legend: ["Gainage", "Fente : renforcement des jambes", "Étirements et souplesse", "Exercices en duo pour la coordination", "Tatami : ni chute ni combat"],
  },
  "judo-jujitsu--jujitsu": {
    cap: "Les trois parties d'un combat de jujitsu",
    legend: ["Partie 1 : frappes de poing et de pied", "Partie 2 : saisies et projections", "Partie 3 : combat au sol", "Full ippon : marquer un ippon dans les trois parties", "Tatami"],
  },
  "judo-jujitsu--kendo": {
    cap: "Une frappe à la tête au kendo",
    legend: ["Shinai : sabre en bambou", "Frappe à la tête (men), avec un cri", "Cibles autorisées : tête, poignets, flanc, gorge", "Armure (bogu) et pantalon large (hakama)", "Aire de combat en parquet"],
  },
  "judo-jujitsu--self-defense": {
    cap: "Se dégager d'une saisie de poignet",
    legend: ["L'agresseur saisit le poignet", "Dégagement : on tourne le bras vers le pouce de l'agresseur", "On recule et on garde ses distances", "Garde haute, mains ouvertes", "Tatami"],
  },
  "judo-jujitsu--kata": {
    cap: "Tori et uke au salut avant un kata",
    legend: ["Tori exécute la technique", "Uke attaque dans un ordre précis", "Distance et rythme codifiés", "Juges qui notent la justesse et l'harmonie", "Tatami"],
  },
  "judo-jujitsu--iaido": {
    cap: "Les quatre temps d'une forme de iaido",
    legend: ["Nukitsuke : dégainer en coupant", "Kiritsuke : coupe de haut en bas", "Chiburi : on secoue la lame", "Noto : on rengaine lentement", "Iaito : sabre non affûté, pratiqué seul"],
  },
  "judo-jujitsu--ne-waza": {
    cap: "Le combat au sol (ne-waza)",
    legend: ["Départ à genoux, face à face", "Immobilisation : le dos du partenaire reste au sol", "Clé ou étranglement : on tape pour abandonner", "Tatami"],
  },
  "judo-jujitsu--kyudo": {
    cap: "Un tir de kyudo",
    legend: ["Yumi : arc asymétrique de plus de 2 m", "Kai : pleine allonge avant le lâcher", "Mato : cible de 36 cm", "Azuchi : butte de sable derrière les cibles", "28 m entre le pas de tir et la cible"],
  },
  "judo-jujitsu--sport-chanbara": {
    cap: "Un échange de sport chanbara",
    legend: ["Sabre en mousse (choken, le sabre long)", "Casque à visière grillagée", "Une touche valable suffit pour gagner l'échange", "Plusieurs armes : sabre court, double sabre, bâton…", "Aire de combat"],
  },
  "judo-jujitsu--jodo": {
    cap: "Jo contre sabre au jodo",
    legend: ["Jo : bâton de bois de 128 cm", "Bokken : sabre en bois", "Maai : la bonne distance entre les deux", "Formes codifiées réalisées à deux", "Parquet"],
  },
  "judo-jujitsu--jiu-jitsu-bresilien": {
    cap: "La garde fermée au jiu-jitsu brésilien",
    legend: ["Garde fermée : jambes croisées autour de l'adversaire", "Passer la garde rapporte des points", "Soumission : clé ou étranglement, on tape pour abandonner", "Kimono (gi) avec ceinture, ou sans (no-gi)", "Tatami"],
  },
  "judo-jujitsu--naginata": {
    cap: "Une frappe au tibia en naginata",
    legend: ["Naginata : arme longue à lame en bambou", "Frappe au tibia (sune)", "Protège-tibias (suneate) avec l'armure", "Autres cibles : tête, poignets, flanc, gorge", "Parquet"],
  },
  "ski--ski-alpin": {
    cap: "Le slalom et le géant",
    legend: ["Départ", "Slalom : piquets rapprochés, virages courts", "Géant : portes larges, virages plus amples", "Trajectoire du skieur", "Arrivée chronométrée"],
  },
  "ski--snowboard": {
    cap: "Un snowpark et un parcours de boardercross",
    legend: ["Tremplin (kicker) pour les sauts", "Rail et box pour glisser", "Halfpipe", "Parcours de boardercross", "Snowboarder, les deux pieds sur la même planche"],
  },
  "ski--ski-de-fond": {
    cap: "Le classique et le skating",
    legend: ["Traces creusées pour le style classique", "Pas alternatif : bras et jambe opposés", "Skating : poussée sur le côté, comme un patineur", "Bâtons longs pour pousser", "Piste damée et balisée"],
  },
  "ski--ski-de-randonnee": {
    cap: "Une sortie de ski de randonnée",
    legend: ["Montée avec des peaux de phoque sous les skis", "Conversions : virages en épingle dans la pente", "Au sommet, on retire les peaux", "Descente en neige naturelle", "Détecteur de victimes d'avalanche, pelle et sonde dans le sac"],
  },
  "ski--biathlon": {
    cap: "Le stade de biathlon",
    legend: ["Boucle de ski de fond, en skating", "Pas de tir", "Cinq cibles par tir, couché ou debout", "Anneau de pénalité pour chaque cible manquée", "Zone de départ et d'arrivée"],
  },
  "ski--biathlon-running": {
    cap: "Le stade de biathlon running",
    legend: ["Boucle de course à pied", "Pas de tir", "Carabine laser ou à air comprimé", "Cinq cibles par tir, couché ou debout", "Boucle de pénalité pour chaque cible manquée"],
  },
  "ski--rollerski": {
    cap: "Le rollerski sur route",
    legend: ["Rollerskis : skis courts montés sur roues", "Bâtons à pointe en carbure pour accrocher le bitume", "Casque obligatoire", "Route calme ou piste dédiée"],
  },
  "ski--ski-freestyle": {
    cap: "Une descente de bosses",
    legend: ["Départ", "Champ de bosses : virages rapides et serrés", "Premier saut", "Second saut", "Juges : virages, sauts et vitesse"],
  },
  "ski--telemark": {
    cap: "La position du télémark",
    legend: ["Talon libre : seule la pointe de la chaussure est fixée", "Genou arrière fléchi, presque au sol", "Le pied avant change à chaque virage", "En course : virage relevé et saut sur le parcours"],
  },
  "ski--randonnee-nordique": {
    cap: "Une sortie de randonnée nordique",
    legend: ["Skis plus larges, avec des écailles pour monter", "Itinéraire hors traces, en forêt ou sur les plateaux", "Sac à dos avec de quoi boire, manger et se couvrir", "Carte et balisage pour s'orienter"],
  },
  "ski--ski-sur-herbe": {
    cap: "Le ski sur herbe",
    legend: ["Pente herbeuse", "Skis courts à chenilles", "Portes de slalom ou de géant", "Casque et protections"],
  },
  "ski--saut-a-ski": {
    cap: "Le profil d'un tremplin de saut",
    legend: ["Élan : la piste où l'on prend de la vitesse", "Table : le point de décollage", "Vol : skis ouverts en V", "Point K : repère de la distance de référence", "Réception en position de télémark"],
  },
  "ski--combine-nordique": {
    cap: "Le saut puis la course en départ décalé",
    legend: ["D'abord le saut à ski", "Les points du saut deviennent des secondes d'écart", "Départ décalé de la course de ski de fond", "Le premier qui franchit la ligne gagne"],
  },
  "ski--ski-de-vitesse": {
    cap: "La piste de ski de vitesse",
    legend: ["Départ en haut d'une pente très raide", "Position en œuf pour fendre l'air", "Zone chronométrée : on y mesure la vitesse", "Zone de freinage, plus plate", "Combinaison et casque aérodynamiques"],
  },
  "ski--hors-piste-freeride": {
    cap: "Une descente hors piste en sécurité",
    legend: ["Face hors piste en neige naturelle", "On observe la pente avant de s'engager", "Détecteur de victimes d'avalanche, pelle et sonde", "On descend un par un", "Point de regroupement à l'abri"],
  },
  "ski--ski-forme": {
    cap: "Une séance de ski forme",
    legend: ["Moniteur ou moniteur fédéral du club", "Petit groupe de même niveau", "Exercices techniques sur la piste", "Pause pour récupérer et échanger"],
  },
  "ski--ski-sante": {
    cap: "Une séance de ski santé",
    legend: ["Piste facile ou piste de ski de fond", "Éducateur formé au sport santé", "Pauses régulières", "Chacun à son rythme"],
  },
  "danse--classique": {
    cap: "À la barre et au milieu",
    legend: ["La barre : on y commence chaque cours", "Retiré : le pied monte le long de la jambe d'appui", "Arabesque : une jambe tendue vers l'arrière", "Pointes : elles viennent après plusieurs années"],
  },
  "danse--modern-jazz": {
    cap: "Jeté, tour et isolation en modern jazz",
    legend: ["Grand jeté traversé en diagonale", "Tour : on garde un point fixe avec le regard", "Isolation : une partie du corps bouge seule", "Chorégraphie travaillée face au miroir"],
  },
  "danse--jazz": {
    cap: "Les isolations en danse jazz",
    legend: ["Isolation de la tête", "Isolation des épaules", "Isolation du bassin", "Accent sur le temps fort de la musique"],
  },
  "danse--danses-hip-hop": {
    cap: "Freestyle et battle",
    legend: ["Groove : le corps rebondit sur la musique", "Cercle de freestyle : chacun entre à son tour", "Danseur au centre du cercle", "Battle : deux danseurs face à face, des juges notent"],
  },
  "danse--breaking": {
    cap: "Les quatre familles du breaking",
    legend: ["Toprock : les pas debout", "Footwork : jeu de jambes au sol", "Freeze : on se fige en équilibre", "Power move : rotation acrobatique"],
  },
  "danse--contemporain": {
    cap: "Sol, contraction et porté en danse contemporaine",
    legend: ["Travail au sol : glisser, rouler, se relever", "Contraction : le dos s'arrondit sur l'expiration", "Jeu de poids entre deux danseurs", "Improvisation dans l'espace"],
  },
  "danse--ateliers-de-creation": {
    cap: "Un atelier de création",
    legend: ["Un thème de départ : une image, un mot, une musique", "Chacun cherche ses propres mouvements", "On compose ensemble : relations et trajectoires", "Présentation de la pièce au public"],
  },
  "danse--danses-standards": {
    cap: "La tenue fermée des danses standards",
    legend: ["Tenue fermée : les partenaires restent en contact", "Bras tenus hauts, lignes allongées", "Le couple tourne autour de la piste, dans le sens inverse des aiguilles d'une montre", "Pieds qui glissent au sol"],
  },
  "danse--danses-latines": {
    cap: "La position ouverte en danses latines",
    legend: ["Position ouverte : une seule main tenue", "Bras libre qui prolonge la ligne du corps", "Jambe tendue et action des hanches", "Cinq danses : samba, cha-cha-cha, rumba, paso doble, jive"],
  },
  "danse--danses-de-salon": {
    cap: "Un bal de danses de salon",
    legend: ["Le guide propose les pas", "Le partenaire suit le guidage", "Plusieurs danses dans la même soirée : valse, tango, paso, rock…", "Les couples partagent la piste du bal"],
  },
  "danse--salsa": {
    cap: "Un tour sous le bras en salsa",
    legend: ["Le guide lève la main pour lancer le tour", "Le partenaire tourne sous le bras", "Pas de base sur huit temps de musique", "Changement de partenaire pendant le cours"],
  },
  "danse--bachata": {
    cap: "Le pas de base de la bachata",
    legend: ["Tenue fermée, proche", "Pas de côté sur quatre temps", "Petit appui (tap) sur le quatrième temps", "Mouvement de hanches"],
  },
  "danse--kizomba": {
    cap: "La tenue serrée de la kizomba",
    legend: ["Couple serré, buste contre buste", "Le guidage passe par le buste", "Marches lentes, très au sol", "Musique lente venue d'Angola"],
  },
  "danse--danses-latino-caraibes": {
    cap: "Plusieurs danses latino-caraïbes",
    legend: ["Salsa", "Bachata", "Merengue", "On pratique en soirée latine"],
  },
  "danse--rock-n-roll": {
    cap: "Une passe en rock",
    legend: ["Le guide indique la passe avec la main", "Le partenaire passe et tourne", "Pas de base à 4 ou 6 temps", "Soirée dansante"],
  },
  "danse--rock-saute": {
    cap: "Le rebond du rock sauté",
    legend: ["Pas rebondis sur des musiques rapides", "Passes et figures en couple", "Jeu de jambes vif", "Le rebond se garde du début à la fin"],
  },
  "danse--boogie-woogie": {
    cap: "Kicks et passes en boogie-woogie",
    legend: ["Jeux de jambes : kicks et swivels", "Passes et tours guidés", "Improvisation : pas de chorégraphie imposée", "Musique rock'n'roll et boogie rapide"],
  },
  "danse--lindy-hop": {
    cap: "Le swing out et le charleston",
    legend: ["Swing out : le couple s'ouvre bras tendus", "Le guide pivote et ramène son partenaire", "Charleston : coups de pied en avant et en arrière", "Musique : jazz swing"],
  },
  "danse--west-coast-swing": {
    cap: "Le slot du West Coast Swing",
    legend: ["Le slot : la ligne sur laquelle on danse", "Le partenaire suiveur va et vient le long du slot", "Le guide reste près du centre et propose", "Improvisation sur la musique"],
  },
  "danse--tango-argentin": {
    cap: "L'abrazo et l'ocho du tango argentin",
    legend: ["L'abrazo : le couple enlacé", "Ocho : le partenaire dessine un huit avec les pieds", "Marche guidée, sans chorégraphie fixe", "Milonga : le bal de tango"],
  },
  "danse--country-line": {
    cap: "Une ligne de country",
    legend: ["Danseurs alignés, sans partenaire", "Tous font la même chorégraphie", "Pas typiques : talon devant, vine, shuffle…", "Quart de tour : on change de mur"],
  },
  "danse--danses-ethniques": {
    cap: "Danse et percussions",
    legend: ["Pas et rythmes propres à chaque culture", "Percussions, souvent jouées en direct", "Costumes traditionnels pour le spectacle", "On apprend aussi l'histoire des danses"],
  },
  "danse--zumba": {
    cap: "Un cours de Zumba",
    legend: ["Le professeur, face au groupe", "On suit ses mouvements en miroir", "Chorégraphies simples, répétées", "Rythmes latins et internationaux"],
  },
  "danse--barre-au-sol-classique": {
    cap: "Exercices de barre au sol",
    legend: ["Allongé sur le dos : le sol aligne le corps", "Développé : la jambe se déplie vers le plafond", "Pied pointé, travail du cou-de-pied", "Assis : étirements en flexion avant"],
  },
  "danse--barre-au-sol-contemporaine": {
    cap: "Enroulements et torsions au sol",
    legend: ["Enroulement de la colonne, vertèbre par vertèbre", "Torsion du buste, genoux d'un côté", "Respiration lente et relâchement", "Tapis de sol"],
  },
  "danse--pole-dance": {
    cap: "Un spin et une figure inversée",
    legend: ["Barre verticale, fixée du sol au plafond", "Spin : rotation autour de la barre", "Figure inversée, tête en bas", "Tapis de réception"],
  },
  "danse--pole-sport": {
    cap: "Figures de force et de souplesse en pole sport",
    legend: ["Figure de force : le corps tenu à l'horizontale", "Figure de souplesse", "Juges : difficulté et exécution", "Enchaînement présenté en musique"],
  },
  "danse--danses-aeriennes": {
    cap: "Tissu et cerceau aériens",
    legend: ["Tissu aérien suspendu au plafond", "Clé de pied : le tissu enroulé tient le corps", "Cerceau aérien", "Tapis de réception"],
  },
  "danse--cabaret": {
    cap: "Une ligne de revue",
    legend: ["Ligne de danseurs, comme dans une revue", "Grand battement : la jambe monte haut", "Accessoires : chapeaux, plumes, cannes", "Sourire et présence face au public"],
  },
  "danse--disco": {
    cap: "La pose disco",
    legend: ["La pose typique : un bras pointé vers le ciel", "Main sur la hanche", "Pas et déplacements en rythme", "Boule à facettes des soirées des années 1970"],
  },
  "danse--comedie-musicale": {
    cap: "Chanter, jouer et danser",
    legend: ["On chante en dansant", "Jeu d'acteur : on interprète un personnage", "Chorégraphie de troupe", "Spectacle en fin d'année"],
  },
  "danse--claquettes": {
    cap: "Les plaques des claquettes",
    legend: ["Plaque métallique sous la pointe", "Plaque sous le talon", "Frappe : le pied produit un son", "Le rythme se joue comme un instrument"],
  },
  "danse--afro-jazz": {
    cap: "L'ancrage au sol en afro-jazz",
    legend: ["Ancrage au sol : genoux fléchis, buste penché", "Polyrythmie : bras et jambes sur des rythmes différents", "Percussions", "Chorégraphie collective"],
  },
  "danse--rock-acrobatique": {
    cap: "Un porté en rock acrobatique",
    legend: ["Le porteur lance et rattrape", "Le partenaire passe dans les airs", "Pas de rock rapides entre les acrobaties", "Juges : danse et acrobaties"],
  },
  "danse--flamenco": {
    cap: "Braceo, zapateado et palmas",
    legend: ["Braceo : bras arrondis au-dessus de la tête", "Zapateado : frappes du talon et de la pointe", "Palmas : on frappe des mains pour marquer le rythme", "Chaussures à clous"],
  },
  "danse--danses-traditionnelles": {
    cap: "Une chaîne au bal folk",
    legend: ["Danse en chaîne : on se tient par la main", "Pas simples, répétés", "Musiciens qui jouent en direct", "Bal folk : tout le monde danse"],
  },
  "danse--danse-historique": {
    cap: "La révérence en danse historique",
    legend: ["Révérence pour saluer son partenaire", "Maintien droit et gestes mesurés", "Costumes d'époque", "Danses étudiées dans des traités anciens"],
  },
  "basketball--basket-5x5": {
    cap: "Le terrain de basket 5x5",
    legend: ["Panier", "Ligne à 3 points", "Raquette", "Ligne des lancers francs", "Ligne médiane"],
  },
  "basketball--basket-3x3": {
    cap: "Le demi-terrain du 3x3",
    legend: ["Un seul panier", "Arc : 1 point dedans, 2 points derrière", "Chrono de tir : 12 secondes", "Remplaçant, prêt à entrer"],
  },
  "basketball--micro-basket": {
    cap: "Une séance de Micro Basket",
    legend: ["Panier bas, à la taille des enfants", "Petits ballons légers", "Parcours de motricité", "Animateur formé au Micro Basket"],
  },
  "basketball--basket-sante": {
    cap: "Une séance de Basket Santé",
    legend: ["Pratique assise", "Pratique debout, sans saut ni contact", "Ballons adaptés, plus gros ou plus légers", "Grand panier, facile à viser"],
  },
  "basketball--basketonik": {
    cap: "Une séance de BaskeTonik",
    legend: ["Un ballon par personne", "Coach face au groupe", "Musique : elle donne le rythme", "Dribbles et mouvements de fitness"],
  },
  "basketball--basket-inclusif": {
    cap: "Le Basket inclusif",
    legend: ["Joueur en fauteuil", "Joueurs debout", "Tout le monde joue sur le même terrain", "Règles adaptées au groupe"],
  },
  "boxe-anglaise--boxe-educative-assaut": {
    cap: "Un assaut de boxe éducative",
    legend: ["Touche sans puissance : on vise juste", "Casque et gants protègent les deux boxeurs", "Juges : ils notent la technique", "Aire d'assaut ou ring"],
  },
  "boxe-anglaise--boxe-amateur": {
    cap: "Un combat de boxe amateur",
    legend: ["Ring entouré de cordes", "Arbitre", "Coin du boxeur, avec son entraîneur", "Trois rounds"],
  },
  "boxe-anglaise--boxe-professionnelle": {
    cap: "Un combat de boxe professionnelle",
    legend: ["Sans casque", "Ceinture de champion", "Arbitre", "De 4 à 12 rounds"],
  },
  "boxe-anglaise--boxe-loisir": {
    cap: "Une séance de boxe loisir",
    legend: ["Sac de frappe", "Pattes d'ours : un partenaire tend les cibles", "Corde à sauter pour le cardio", "Shadow boxing face au miroir"],
  },
  "boxe-anglaise--aeroboxe": {
    cap: "Une séance d'aéroboxe",
    legend: ["Animateur aéroboxe face au groupe", "Gestes de boxe en miroir", "Musique : elle donne le tempo", "Aucune opposition : on boxe dans le vide"],
  },
  "canoe-kayak--descente": {
    cap: "Une descente de rivière",
    legend: ["Départ", "Veine d'eau", "Rapide", "Rocher à éviter", "Arrivée"],
  },
  "canoe-kayak--sprint-course-en-ligne": {
    cap: "Un bassin de course en ligne",
    legend: ["Pontons de départ", "Couloirs balisés par des bouées", "Kayak : assis, pagaie double", "Canoë : à genou, pagaie simple", "Ligne d'arrivée"],
  },
  "canoe-kayak--slalom": {
    cap: "Un parcours de slalom",
    legend: ["Porte verte : on la passe dans le sens du courant", "Porte rouge : on la remonte", "Contre-courant derrière un rocher", "Trajectoire du bateau", "Arrivée"],
  },
  "canoe-kayak--kayak-polo": {
    cap: "Un match de kayak-polo",
    legend: ["But suspendu au-dessus de l'eau", "Gardien, pagaie levée", "Zone des 6 m", "Ballon", "Ligne médiane"],
  },
  "canoe-kayak--marathon": {
    cap: "Boucles et portage en marathon",
    legend: ["Départ groupé", "Bouée de virage", "Sortie de l'eau", "Portage : on court bateau à la main", "Arrivée après plusieurs boucles"],
  },
  "canoe-kayak--ocean-racing": {
    cap: "Une course d'ocean racing",
    legend: ["Départ sur la plage", "Houle venant du large", "Surfski : on pagaie assis dessus", "Arrivée, souvent sur une autre plage"],
  },
  "canoe-kayak--va-a": {
    cap: "La pirogue va'a, en V6 et en V1",
    legend: ["Balancier (ama) qui stabilise la pirogue", "V6 : six pagayeurs, pagaie simple", "Le barreur, à l'arrière", "V1 : la pirogue individuelle"],
  },
  "canoe-kayak--dragon-boat": {
    cap: "Un équipage de dragon boat",
    legend: ["Tête de dragon à la proue", "Batteur : il donne le rythme au tambour", "20 pagayeurs sur deux rangées", "Barreur debout à l'arrière"],
  },
  "canoe-kayak--freestyle": {
    cap: "Une figure dans un rouleau",
    legend: ["Rouleau : la vague qui reste sur place", "Bateau très court, fait pour les figures", "Figure : le bateau se dresse à la verticale", "Juges sur la berge"],
  },
  "canoe-kayak--waveski-surfing": {
    cap: "Le surf en waveski",
    legend: ["La vague", "Waveski : on est assis, sanglé à la taille", "Pagaie double pour ramer et tourner", "Juges : choix de la vague et manœuvres"],
  },
  "canoe-kayak--rafting": {
    cap: "Un équipage de rafting dans un rapide",
    legend: ["Raft : un bateau gonflable", "Pagayeurs, une pagaie simple chacun", "Barreur à l'arrière : il donne les ordres", "Rapide : on suit la veine d'eau"],
  },
  "canoe-kayak--stand-up-paddle": {
    cap: "Debout sur un stand up paddle",
    legend: ["Planche, large et stable", "Pagaie simple à long manche", "Leash : relie la cheville à la planche", "Gilet d'aide à la flottabilité"],
  },
  "canoe-kayak--randonnee-nautique": {
    cap: "Une randonnée en canoë",
    legend: ["Canoë biplace : on pagaie à deux", "Bidon étanche pour garder ses affaires au sec", "Débarquement sur une plage de gravier", "Bivouac pour les itinérances"],
  },
  "canoe-kayak--kayak-sante": {
    cap: "Une séance de kayak santé",
    legend: ["Bateaux larges et stables", "Éducateur formé au sport santé", "Eau calme, sans courant", "Ponton pour embarquer facilement"],
  },
  "randonnee-pedestre--randonnee-pedestre": {
    cap: "Une sortie de randonnée",
    legend: ["Balisage : blanc et rouge pour un GR®", "Animateur qui guide le groupe", "Le groupe marche à l'allure de tous", "Pause pour souffler et profiter du paysage"],
  },
  "randonnee-pedestre--raquette-a-neige": {
    cap: "Une sortie en raquettes",
    legend: ["Raquettes : elles évitent de s'enfoncer", "Bâtons pour l'équilibre", "Animateur en tête", "Pente et météo surveillées"],
  },
  "randonnee-pedestre--marche-nordique": {
    cap: "La technique de la marche nordique",
    legend: ["Bâton planté vers l'arrière", "Bras tendu : on pousse sur le bâton", "Grand pas, pied qui se déroule", "Gant-dragonne : la main peut lâcher le bâton"],
  },
  "randonnee-pedestre--longe-cote-marche-aquatique": {
    cap: "Une séance de longe-côte",
    legend: ["Eau à hauteur de taille ou de poitrine", "Pagaie pour s'aider, selon les clubs", "On marche parallèlement à la plage", "Combinaison quand l'eau est fraîche"],
  },
  "randonnee-pedestre--marche-d-endurance": {
    cap: "Un brevet de marche d'endurance",
    legend: ["Capitaine de route : il donne l'allure", "Le groupe marche à allure régulière, sans doubler", "Ravitaillement prévu sur le parcours", "Brevet : boucler la distance dans les temps"],
  },
  "randonnee-pedestre--ski-de-fond": {
    cap: "Une sortie de ski de fond",
    legend: ["Traces pour le style classique", "Pas alternatif : bras et jambe opposés", "Sortie en groupe, encadrée", "Forêt et pistes nordiques"],
  },
  "randonnee-pedestre--ski-de-randonnee-ou-ski-alpinisme": {
    cap: "Une sortie de ski de randonnée",
    legend: ["Montée avec des peaux sous les skis", "Conversions dans la pente", "Sommet : on retire les peaux", "Descente hors piste", "Détecteur de victimes d'avalanche, pelle et sonde"],
  },
  "randonnee-pedestre--geocaching-caches-et-gps-ou-randocaching": {
    cap: "Une chasse à la cache en randonnée",
    legend: ["Coordonnées GPS de la cache", "La cache, une boîte cachée", "Énigme à résoudre en chemin", "Itinéraire de randonnée"],
  },
  "randonnee-pedestre--alpinisme": {
    cap: "Une cordée en montagne",
    legend: ["Cordée : on avance encordés", "Crampons pour la neige et la glace", "Piolet", "Sommet"],
  },
  "tir-a-l-arc--tir-a-l-arc-exterieur": {
    cap: "Le pas de tir et la cible",
    legend: ["Ligne de tir", "Blason de 122 cm, dix zones", "Le 10, au centre", "70 m en arc classique, 50 m en arc à poulies"],
  },
  "tir-a-l-arc--tir-en-salle": {
    cap: "Le tir en salle à 18 m",
    legend: ["Pas de tir à 18 m", "Trispot : trois petites cibles alignées", "Blason de 40 cm pour les débutants", "Volées de trois flèches"],
  },
  "tir-a-l-arc--tir-en-campagne": {
    cap: "Un tir en descente en tir en campagne",
    legend: ["Piquet de tir", "Cible en contrebas : tir en descente", "Distance à estimer", "Parcours en forêt"],
  },
  "tir-a-l-arc--tir-nature": {
    cap: "Une cible de tir nature",
    legend: ["Cible animale en papier", "Zone vitale : elle rapporte le plus", "Distance inconnue, on tire au jugé", "Deux flèches par cible"],
  },
  "tir-a-l-arc--tir-3d": {
    cap: "Une cible 3D en forêt",
    legend: ["Cible animale en mousse, en volume", "Zones de points sur la cible", "Distance à estimer", "Parcours en forêt, de poste en poste"],
  },
  "tir-a-l-arc--tir-beursault": {
    cap: "Le jardin d'arc du tir beursault",
    legend: ["Butte de tir, avec sa carte", "Butte d'en face : on tire de l'une vers l'autre", "Couloir de tir d'environ 50 m", "Carte beursault : seul « l'honneur » compte", "Allée des chevaliers"],
  },
  "tir-a-l-arc--run-archery": {
    cap: "Le parcours de run archery",
    legend: ["Boucle de course, arc à la main", "Pas de tir : cibles à 18 m", "Cibles de 16 cm", "Boucle de pénalité pour chaque cible manquée"],
  },
};
