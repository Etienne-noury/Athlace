import type { GuideSource } from './sport-guides';

/**
 * Compléments des fiches de sous-discipline, au format validé le 16/12/2026 (modèle « Descente ») :
 * mêmes parties que la fiche sport, sans « Les façons de pratiquer », toutes propres à la sous-discipline.
 * Le texte de base (accroche, principe, pour qui, matériel, repères, schéma) reste dans DISCIPLINE_GUIDES
 * (src/data/sport-guides.ts) ; ici : étapes détaillées, matériel en listes, bienfaits, budget, progression
 * et sources. Une sous-discipline sans entrée garde l'affichage simple (parent pour les bienfaits).
 * Règles : faits vérifiés auprès des fédérations, tutoiement, aucun montant de prix.
 */
export interface DisciplineFiche {
  /** 4 ou 5 étapes courtes ; « Intitulé : texte » met l'intitulé en gras. Remplace guide.pratique. */
  jeu: string[];
  toBuy: string[];
  provided: string[];
  /** 4 bienfaits courts. */
  bienfaits: string[];
  budget: { niveau: 1 | 2 | 3; texte: string };
  /** Repères de progression (2 ou 3). */
  niveaux: string[];
  /** Marches de la base au sommet ; aCote : en parallèle ; libre : pratique sans compétition. */
  progression: { marches: string[]; aCote?: string[]; libre?: boolean };
  sources: GuideSource[];
}

export const DISCIPLINE_FICHES: Record<string, DisciplineFiche> = {
  "rugby--competition-a-xv": {
    "jeu": [
      "Le match : 2 × 40 minutes chez les adultes, 15 joueurs par équipe.",
      "La conquête : mêlées et touches pour gagner le ballon, rucks et mauls quand le porteur est plaqué.",
      "Les avants (numéros 1 à 8) poussent en mêlée et sautent en touche ; les arrières (9 à 15) font vivre le ballon.",
      "On marque : essai (5 points), transformation (2), pénalité ou drop (3).",
      "La passe se fait toujours vers l'arrière, et le plaquage sous la ligne des épaules, à deux bras."
    ],
    "toBuy": [
      "Crampons",
      "Protège-dents",
      "Casque souple (facultatif)"
    ],
    "provided": [
      "Maillot de match",
      "Short et chaussettes du club",
      "Ballons",
      "Boucliers et sacs de plaquage"
    ],
    "bienfaits": [
      "Puissance et endurance",
      "Courage au contact",
      "Esprit d'équipe",
      "Respect de l'arbitre et de l'adversaire"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Il te faut surtout des crampons et un protège-dents ; le club fournit la tenue de match."
    },
    "niveaux": [
      "Catégories par âge : moins de 14, 16, 19 ans, puis seniors.",
      "Postes très variés : chaque gabarit trouve sa place.",
      "Équipe première, réserve ou équipe loisir selon ton niveau."
    ],
    "progression": {
      "marches": [
        "Championnats régionaux.",
        "Fédérale 3, 2 et 1.",
        "Nationale 2 puis Nationale.",
        "Pro D2 puis Top 14, chez les pros.",
        "XV de France : Tournoi des Six Nations et Coupe du monde."
      ],
      "aCote": [
        "Compétitions fédérales jeunes : Elite Crabos (moins de 18 ans) et Elite Alamercery (moins de 16 ans).",
        "Championnats féminins à XV, jusqu'à l'équipe de France féminine."
      ]
    },
    "sources": [
      {
        "label": "FFR : règles du jeu et compétitions fédérales",
        "url": "https://www.ffr.fr"
      }
    ]
  },
  "rugby--competition-a-x": {
    "jeu": [
      "Dix joueurs par équipe sur un terrain classique : beaucoup plus d'espace qu'à XV.",
      "Les règles du XV s'appliquent, avec des mêlées à effectif réduit.",
      "Le jeu de mouvement prend le dessus : courses, passes et soutien.",
      "Les matchs sont plus courts qu'à XV et se jouent souvent en tournoi ou en plateau.",
      "On marque comme à XV : essai, transformation, pénalité ou drop."
    ],
    "toBuy": [
      "Crampons",
      "Protège-dents"
    ],
    "provided": [
      "Maillot de match",
      "Ballons",
      "Plots et chasubles"
    ],
    "bienfaits": [
      "Vitesse et endurance",
      "Beaucoup de ballons touchés",
      "Esprit d'équipe",
      "Adaptation au jeu de mouvement"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, crampons et protège-dents. La tenue de match est fournie."
    },
    "niveaux": [
      "Format utilisé chez les jeunes (moins de 14 ans) et en compétitions féminines régionales.",
      "Pratique idéale quand l'effectif ne permet pas une équipe à XV.",
      "Passerelle naturelle vers le XV ou le 7."
    ],
    "progression": {
      "marches": [
        "Tournois et plateaux à X entre clubs.",
        "Compétitions régionales à X, notamment féminines."
      ],
      "aCote": [
        "Les joueurs passent ensuite souvent au XV ou au 7."
      ]
    },
    "sources": [
      {
        "label": "FFR : règles du jeu et compétitions fédérales",
        "url": "https://www.ffr.fr"
      }
    ]
  },
  "rugby--competition-a-7": {
    "jeu": [
      "Sept joueurs par équipe sur un terrain de taille normale : les espaces sont immenses.",
      "Les matchs durent 2 × 7 minutes et s'enchaînent dans la journée de tournoi.",
      "Mêlées à 3 joueurs et touches simplifiées : le jeu repart très vite.",
      "Vitesse, crochets et passes au large font la différence.",
      "On marque comme à XV, et la transformation se tente en drop."
    ],
    "toBuy": [
      "Crampons",
      "Protège-dents"
    ],
    "provided": [
      "Maillot de match",
      "Ballons",
      "Plots et chasubles"
    ],
    "bienfaits": [
      "Vitesse et explosivité",
      "Endurance (plusieurs matchs par jour)",
      "Prise de décision rapide",
      "Esprit d'équipe"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, crampons et protège-dents. Les tournois demandent souvent des déplacements à la journée."
    },
    "niveaux": [
      "Rugby à 7 chez les jeunes : compétitions fédérales dès les moins de 16 ans.",
      "Tournois d'été ouverts aux clubs de tous niveaux.",
      "Discipline olympique, avec ses équipes de France masculine et féminine."
    ],
    "progression": {
      "marches": [
        "Tournois de rugby à 7 autorisés par la fédération.",
        "Circuits fédéraux : Sevens Accession, puis Elite Sevens.",
        "Supersevens, le championnat de France des clubs professionnels.",
        "Équipes de France à 7 : circuit mondial et Jeux olympiques."
      ],
      "aCote": [
        "Compétitions fédérales jeunes à 7 : Elite Crabos, Elite Alamercery, moins de 18 ans féminines."
      ]
    },
    "sources": [
      {
        "label": "FFR : règles du jeu et compétitions fédérales",
        "url": "https://www.ffr.fr"
      }
    ]
  },
  "rugby--rugby-a-5-loisir-bien-etre": {
    "jeu": [
      "Cinq joueurs par équipe sur le terrain, onze au maximum dans l'équipe, souvent mixte.",
      "Le toucher : on arrête le porteur en le touchant à pleines mains, des deux mains en même temps. Plaquage, percussion et raffut sont interdits.",
      "Pas de mêlée ni de touche : le jeu repart tout de suite après chaque toucher.",
      "La passe se fait toujours vers l'arrière, comme au rugby classique.",
      "Terrain réduit, souvent tracé dans la largeur d'un terrain de rugby, avec des en-buts de 5 m."
    ],
    "toBuy": [
      "Baskets ou crampons moulés",
      "Tenue de sport"
    ],
    "provided": [
      "Ballon taille 4",
      "Chasubles",
      "Plots"
    ],
    "bienfaits": [
      "Cardio sans chocs",
      "Agilité et évitement",
      "Convivialité et mixité",
      "Reprise du sport en douceur"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence loisir et cotisation au club. Aucune protection à acheter : une tenue de sport suffit."
    },
    "niveaux": [
      "Ouvert aux garçons de plus de 14 ans et aux filles de plus de 15 ans.",
      "Pratique loisir, sans classement obligatoire.",
      "Des tournois tout au long de l'année pour se faire plaisir."
    ],
    "progression": {
      "marches": [
        "Entraînements et petits matchs au club.",
        "Tournois départementaux et régionaux de rugby à 5.",
        "Tournois d'accession, qualificatifs pour les finales.",
        "Finales nationales de rugby à 5."
      ]
    },
    "sources": [
      {
        "label": "FFR : règles du jeu et compétitions fédérales",
        "url": "https://www.ffr.fr"
      }
    ]
  },
  "rugby--rugby-loisir-avec-plaquage": {
    "jeu": [
      "Le vrai rugby avec contact, réservé aux joueurs majeurs.",
      "Le plaquage se fait à deux bras, en ceinturant le porteur entre la taille et les pieds.",
      "Hormis quelques règles adaptées, ce sont les règles du rugby à XV amateur.",
      "Des matchs amicaux et des rencontres entre équipes loisirs, sans classement.",
      "Entraînements souvent en soirée, une ou deux fois par semaine."
    ],
    "toBuy": [
      "Crampons",
      "Protège-dents"
    ],
    "provided": [
      "Maillot",
      "Ballons",
      "Sacs et boucliers de plaquage"
    ],
    "bienfaits": [
      "Plaisir du contact maîtrisé",
      "Forme physique",
      "Esprit de groupe",
      "Convivialité d'après-match"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence loisir et cotisation au club, crampons et protège-dents. La tenue est fournie."
    },
    "niveaux": [
      "Joueurs majeurs uniquement.",
      "Anciens joueurs comme débutants motivés.",
      "Engagement réel mais adapté au niveau des équipes."
    ],
    "progression": {
      "marches": [
        "Rencontres amicales entre équipes loisirs."
      ],
      "libre": true,
      "aCote": [
        "Tournois loisirs organisés par les clubs et les comités."
      ]
    },
    "sources": [
      {
        "label": "FFR : règles du jeu et compétitions fédérales",
        "url": "https://www.ffr.fr"
      }
    ]
  },
  "rugby--rugby-sante": {
    "jeu": [
      "Une séance type : échauffement, ateliers de passes et de déplacements, puis petit jeu.",
      "Le jeu se fait au toucher à deux mains, sans plaquage, sans percussion et sans chute.",
      "Le terrain et l'intensité s'adaptent au nombre de joueurs et à leur forme.",
      "Les séances sont mixtes, encadrées par des éducateurs formés au sport santé.",
      "Aucun classement : l'objectif est la forme, le souffle et le lien social."
    ],
    "toBuy": [
      "Baskets",
      "Tenue de sport confortable"
    ],
    "provided": [
      "Ballon taille 4",
      "Chasubles",
      "Plots et petit matériel"
    ],
    "bienfaits": [
      "Souffle et condition physique",
      "Équilibre et coordination",
      "Lien social",
      "Reprise d'activité en confiance"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Pas de matériel spécifique : une tenue de sport suffit."
    },
    "niveaux": [
      "Accessible sur avis médical, y compris dans le cadre du sport sur ordonnance.",
      "Intensité réglée sur chaque participant.",
      "Possibilité de passer ensuite au rugby à 5 loisir."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Rencontres conviviales entre groupes santé des clubs."
      ]
    },
    "sources": [
      {
        "label": "FFR : règles du jeu et compétitions fédérales",
        "url": "https://www.ffr.fr"
      }
    ]
  },
  "rugby--beach": {
    "jeu": [
      "Cinq contre cinq sur un terrain de sable réduit, sans plaquage ni mêlée.",
      "Pour arrêter le porteur, on pose les deux mains en même temps sur son tee-shirt ou son short.",
      "Une partie dure au maximum 10 minutes, en deux mi-temps de 5 minutes.",
      "Deux arbitres, un sur chaque ligne de touche.",
      "Les matchs s'enchaînent en tournoi, surtout l'été."
    ],
    "toBuy": [
      "Tee-shirt et short",
      "Crème solaire et casquette"
    ],
    "provided": [
      "Ballon taille 4",
      "Chasubles"
    ],
    "bienfaits": [
      "Appuis et gainage dans le sable",
      "Cardio",
      "Convivialité",
      "Découverte du rugby sans contact"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et inscription aux tournois. On joue le plus souvent pieds nus, sans protection."
    },
    "niveaux": [
      "Ouvert aux garçons de plus de 14 ans et aux filles de plus de 15 ans.",
      "Tournois en catégories, dont open masculin.",
      "Pratique loisir, idéale pour découvrir le rugby."
    ],
    "progression": {
      "marches": [
        "Tournois de beach rugby, surtout l'été.",
        "Tournois d'accession, qualificatifs.",
        "Finales nationales de beach rugby."
      ]
    },
    "sources": [
      {
        "label": "FFR : règles du jeu et compétitions fédérales",
        "url": "https://www.ffr.fr"
      }
    ]
  },
  "rugby--rugby-entreprises": {
    "jeu": [
      "Une équipe par entreprise, souvent en rugby à 5 sans plaquage.",
      "Au rugby à 5, on arrête le porteur par un toucher à deux mains et la passe se fait vers l'arrière.",
      "Entraînements en semaine, à la pause déjeuner ou le soir.",
      "Tournois inter-entreprises organisés par les clubs et les comités.",
      "Les associations d'entreprises affiliées peuvent aussi jouer le championnat de France d'entreprises."
    ],
    "toBuy": [
      "Baskets ou crampons moulés",
      "Tenue de sport"
    ],
    "provided": [
      "Ballons",
      "Chasubles aux couleurs de l'équipe"
    ],
    "bienfaits": [
      "Cohésion entre collègues",
      "Forme physique",
      "Décompression après le travail",
      "Convivialité"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation, souvent prises en charge en partie par l'entreprise ou son comité social."
    },
    "niveaux": [
      "Débutants bienvenus, hommes et femmes.",
      "Rugby à 5 sans plaquage pour commencer.",
      "Rugby avec contact pour les équipes qui le souhaitent."
    ],
    "progression": {
      "marches": [
        "Tournois inter-entreprises locaux.",
        "Championnat de France d'entreprises, pour les associations d'entreprises affiliées."
      ]
    },
    "sources": [
      {
        "label": "FFR : règles du jeu et compétitions fédérales",
        "url": "https://www.ffr.fr"
      }
    ]
  },
};
