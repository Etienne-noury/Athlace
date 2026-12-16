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
};
