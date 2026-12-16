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
  "danse--modern-jazz": {
    "jeu": [
      "Échauffement, puis exercices techniques au milieu de la salle.",
      "Diagonales : on traverse la salle en sauts, tours et pas chassés.",
      "Isolations : on bouge une partie du corps sans les autres.",
      "On apprend une chorégraphie, morceau par morceau.",
      "Le travail aboutit souvent au gala de fin d'année."
    ],
    "toBuy": [
      "Tenue souple (justaucorps ou t-shirt et legging)",
      "Chaussures de jazz ou pieds nus selon le cours"
    ],
    "provided": [
      "Salle avec miroirs et parquet",
      "Sono"
    ],
    "bienfaits": [
      "Souplesse",
      "Coordination",
      "Musicalité",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Cours par âge et par niveau.",
      "Débutants bienvenus."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère de la Culture : la danse",
        "url": "https://www.culture.gouv.fr/thematiques/danse"
      }
    ]
  },
  "danse--jazz": {
    "jeu": [
      "On joue avec le rythme : accents, syncopes et contretemps.",
      "Isolations des épaules, du bassin, de la tête.",
      "Sauts, tours et déplacements dynamiques.",
      "On travaille l'expression et la présence.",
      "Les chorégraphies sont présentées en spectacle."
    ],
    "toBuy": [
      "Tenue souple",
      "Chaussures de jazz"
    ],
    "provided": [
      "Salle avec miroirs",
      "Sono"
    ],
    "bienfaits": [
      "Énergie et cardio",
      "Coordination",
      "Musicalité",
      "Expression"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Cours par niveau.",
      "Débutants bienvenus."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère de la Culture : la danse",
        "url": "https://www.culture.gouv.fr/thematiques/danse"
      }
    ]
  },
  "danse--danses-hip-hop": {
    "jeu": [
      "On apprend les pas de base de chaque style debout : hip-hop, popping, locking, house…",
      "On travaille le groove : le rebond du corps sur la musique.",
      "En freestyle, chacun improvise à son tour dans le cercle.",
      "En battle, deux danseurs ou deux équipes s'affrontent devant des juges.",
      "En groupe, on monte des chorégraphies pour la scène."
    ],
    "toBuy": [
      "Baskets propres",
      "Tenue ample et confortable"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Cardio",
      "Coordination",
      "Créativité",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Cours par niveau.",
      "Freestyle, battle ou chorégraphie selon ses envies."
    ],
    "progression": {
      "marches": [
        "Battles et jams entre danseurs.",
        "Compétitions régionales.",
        "Championnat de France de hip-hop."
      ],
      "aCote": [
        "Spectacles et showcases de groupe."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--ateliers-de-creation": {
    "jeu": [
      "On part d'un thème, d'une musique ou d'une image.",
      "Improvisations guidées pour trouver ses propres mouvements.",
      "On compose à plusieurs : on garde, on répète, on assemble.",
      "On travaille l'espace, le temps et les relations entre danseurs.",
      "La pièce est présentée lors d'un spectacle."
    ],
    "toBuy": [
      "Tenue souple"
    ],
    "provided": [
      "Salle",
      "Sono"
    ],
    "bienfaits": [
      "Créativité",
      "Écoute des autres",
      "Confiance en soi",
      "Expression"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Ados et adultes, parfois enfants.",
      "Pas besoin de technique avancée.",
      "Pratique en petit groupe."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère de la Culture : la danse",
        "url": "https://www.culture.gouv.fr/thematiques/danse"
      }
    ]
  },
  "danse--contemporain": {
    "jeu": [
      "On joue avec le poids du corps, le sol et la respiration.",
      "Travail au sol : glisser, rouler, chuter et se relever.",
      "Improvisation pour explorer ses mouvements.",
      "Composition : on construit une pièce à partir d'une idée ou d'une émotion.",
      "Chorégraphies présentées en spectacle."
    ],
    "toBuy": [
      "Tenue souple",
      "Pieds nus le plus souvent"
    ],
    "provided": [
      "Salle avec parquet ou tapis de danse"
    ],
    "bienfaits": [
      "Souplesse",
      "Conscience du corps",
      "Créativité",
      "Expression"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Cours par niveau.",
      "Débutants bienvenus."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère de la Culture : la danse",
        "url": "https://www.culture.gouv.fr/thematiques/danse"
      }
    ]
  },
  "danse--danses-latines": {
    "jeu": [
      "Cinq danses : samba, cha-cha-cha, rumba, paso doble et jive.",
      "On apprend les pas de base de chacune, puis les figures.",
      "Le couple travaille le guidage, l'équilibre et l'action des hanches.",
      "En compétition, des juges notent technique, musicalité et présentation.",
      "Les couples concourent par niveau et par âge."
    ],
    "toBuy": [
      "Chaussures de danse latine",
      "Tenue de cours souple"
    ],
    "provided": [
      "Salle avec parquet",
      "Sono"
    ],
    "bienfaits": [
      "Cardio",
      "Gainage et posture",
      "Musicalité",
      "Complicité à deux"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation. En compétition, chaussures et tenues de concours s'ajoutent au budget."
    },
    "niveaux": [
      "Enfants, ados, adultes et seniors.",
      "Loisir ou compétition, par classes de niveau.",
      "Se danse à deux."
    ],
    "progression": {
      "marches": [
        "Compétitions régionales, par niveau et par âge.",
        "Championnats de France.",
        "Compétitions internationales : opens, championnats d'Europe et du monde."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "World DanceSport Federation (WDSF)",
        "url": "https://www.worlddancesport.org"
      }
    ]
  },
  "danse--classique": {
    "jeu": [
      "On commence à la barre : pliés, tendus, ronds de jambe.",
      "Puis au milieu de la salle : adages, tours et sauts.",
      "On travaille les positions des pieds et des bras, très codifiées.",
      "Les pointes viennent plus tard, quand le corps est prêt.",
      "Les élèves présentent des variations en spectacle."
    ],
    "toBuy": [
      "Chaussons de danse",
      "Justaucorps et collant",
      "Pointes, plus tard"
    ],
    "provided": [
      "Salle avec barres, miroirs et parquet"
    ],
    "bienfaits": [
      "Posture et gainage",
      "Souplesse",
      "Rigueur",
      "Grâce du mouvement"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation, chaussons et tenue. Pointes et costumes de gala s'ajoutent ensuite."
    },
    "niveaux": [
      "Enfants dès 4 ans en éveil, puis initiation vers 6 ou 7 ans.",
      "Cours par âge et par niveau, aussi pour adultes.",
      "Pointes seulement après plusieurs années, sur avis du professeur."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère de la Culture : la danse",
        "url": "https://www.culture.gouv.fr/thematiques/danse"
      }
    ]
  },
  "danse--danses-standards": {
    "jeu": [
      "Cinq danses : valse anglaise, tango, valse viennoise, slow fox et quickstep.",
      "Le couple danse en position fermée : les partenaires restent en contact.",
      "Il se déplace autour de la piste, dans le sens inverse des aiguilles d'une montre.",
      "On travaille la posture, le guidage et la fluidité.",
      "En compétition, les couples concourent par niveau et par âge."
    ],
    "toBuy": [
      "Chaussures de danse standard",
      "Tenue de cours"
    ],
    "provided": [
      "Salle avec parquet",
      "Sono"
    ],
    "bienfaits": [
      "Posture",
      "Endurance",
      "Musicalité",
      "Complicité à deux"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation. En compétition, chaussures et tenues de concours s'ajoutent."
    },
    "niveaux": [
      "Ados, adultes et seniors, aussi les enfants.",
      "Loisir ou compétition, par classes de niveau.",
      "Se danse à deux."
    ],
    "progression": {
      "marches": [
        "Compétitions régionales, par niveau et par âge.",
        "Championnats de France.",
        "Compétitions internationales : opens, championnats d'Europe et du monde."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "World DanceSport Federation (WDSF)",
        "url": "https://www.worlddancesport.org"
      }
    ]
  },
  "danse--danses-de-salon": {
    "jeu": [
      "On apprend les pas de base de plusieurs danses de couple : valse, tango, paso, cha-cha, rock…",
      "Le guide propose, le partenaire suit.",
      "On apprend à adapter sa danse à la musique entendue.",
      "Les soirées du club permettent de pratiquer.",
      "Objectif : danser à l'aise en bal ou en soirée."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono",
      "Soirées dansantes du club"
    ],
    "bienfaits": [
      "Mémoire",
      "Coordination",
      "Lien social",
      "Plaisir à deux"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Adultes et seniors surtout.",
      "Débutants bienvenus, seul ou en couple.",
      "Cours par niveau."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Soirées, bals et thés dansants : on progresse en dansant."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--salsa": {
    "jeu": [
      "Pas de base sur huit temps de musique.",
      "On ajoute tours, passes et enchaînements guidés.",
      "Le guide propose les figures, le partenaire les suit.",
      "On change souvent de partenaire en cours.",
      "On pratique en soirée salsa."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Cardio",
      "Coordination",
      "Musicalité",
      "Lien social"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Ados et adultes.",
      "Débutants bienvenus, seul ou en couple.",
      "Styles cubain (en cercle) ou portoricain (en ligne)."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Soirées, festivals et congrès de salsa."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--bachata": {
    "jeu": [
      "Pas de base sur quatre temps, avec un accent sur le quatrième.",
      "Mouvements de hanches et connexion entre partenaires.",
      "Tours et figures guidés.",
      "Styles traditionnel (dominicain) ou moderne (sensual).",
      "On pratique en soirée."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Coordination",
      "Musicalité",
      "Écoute de l'autre",
      "Lien social"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Ados et adultes.",
      "Débutants bienvenus.",
      "Se danse à deux, on tourne entre partenaires."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Soirées et festivals de danses latines."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--rock-n-roll": {
    "jeu": [
      "Pas de base à 4 ou 6 temps.",
      "Passes, tours et changements de place guidés.",
      "Le guide indique la figure par la main.",
      "En compétition, des figures rapides et un jeu de jambes travaillé.",
      "On pratique en soirée."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Cardio",
      "Réflexes",
      "Complicité à deux",
      "Bonne humeur"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Enfants, ados, adultes.",
      "Loisir ou compétition, par niveau.",
      "Débutants bienvenus."
    ],
    "progression": {
      "marches": [
        "Compétitions régionales.",
        "Coupe de France, par niveau.",
        "Championnat de France de rock et disciplines associées.",
        "Championnats d'Europe et du monde."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--country-line": {
    "jeu": [
      "Les danseurs sont alignés et font la même chorégraphie.",
      "Pas besoin de partenaire : chacun danse à sa place.",
      "Pas de base : vine, shuffle, kick ball change…",
      "La chorégraphie se répète en changeant de mur, quart de tour par quart de tour.",
      "Il existe aussi des danses en couple, les partner dances."
    ],
    "toBuy": [
      "Bottes ou chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Mémoire",
      "Coordination",
      "Cardio doux",
      "Convivialité"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Ados, adultes et seniors.",
      "Débutants bienvenus.",
      "Danses de niveaux variés."
    ],
    "progression": {
      "marches": [
        "Bals et rencontres entre clubs.",
        "Compétitions régionales.",
        "Championnat de France de country, organisé par la FFDanse depuis 2007."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--danses-ethniques": {
    "jeu": [
      "Chaque cours fait découvrir la danse d'une culture : pas, rythmes et gestes.",
      "On danse souvent avec des percussions, parfois jouées en direct.",
      "On apprend aussi l'histoire et le sens des danses.",
      "Chorégraphies de groupe.",
      "Spectacles en costumes traditionnels."
    ],
    "toBuy": [
      "Tenue souple",
      "Pieds nus ou chaussures légères"
    ],
    "provided": [
      "Salle",
      "Musiciens ou sono"
    ],
    "bienfaits": [
      "Cardio",
      "Coordination",
      "Ouverture culturelle",
      "Joie de danser"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Ados et adultes, parfois enfants.",
      "Débutants bienvenus.",
      "Cours par style."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Spectacles, stages et festivals : on approfondit un style."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--zumba": {
    "jeu": [
      "Le professeur montre, on suit en miroir.",
      "Chorégraphies simples, répétées sur chaque morceau.",
      "Rythmes latins et internationaux : salsa, merengue, reggaeton, cumbia…",
      "Un cours dure environ une heure.",
      "L'objectif est de bouger et de s'amuser, pas d'être parfait."
    ],
    "toBuy": [
      "Baskets de fitness",
      "Tenue de sport",
      "Bouteille d'eau"
    ],
    "provided": [
      "Salle et sono",
      "Professeur certifié"
    ],
    "bienfaits": [
      "Cardio",
      "Coordination",
      "Bonne humeur",
      "Dépense d'énergie"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Ados, adultes et seniors.",
      "Aucun niveau requis.",
      "Variantes plus douces selon les cours."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Pas de compétition : on progresse en suivant le rythme."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--rock-saute": {
    "jeu": [
      "Pas de base rebondis, sur des musiques rapides.",
      "Passes et figures rapides en couple.",
      "Jeu de jambes vif et précis.",
      "Le couple garde le rebond du début à la fin.",
      "Compétitions et démonstrations."
    ],
    "toBuy": [
      "Chaussures légères à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Cardio intense",
      "Coordination",
      "Réflexes",
      "Complicité à deux"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Loisir ou compétition, par niveau.",
      "Se danse à deux."
    ],
    "progression": {
      "marches": [
        "Compétitions régionales.",
        "Coupe de France, par niveau.",
        "Championnat de France de rock et disciplines associées.",
        "Championnats d'Europe et du monde."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--barre-au-sol-classique": {
    "jeu": [
      "Les exercices de la barre classique, faits allongé ou assis.",
      "Sans le poids du corps à porter, on travaille l'alignement.",
      "Travail des pieds, des hanches et du dos.",
      "Gainage en profondeur et étirements.",
      "Un bon complément à la danse, ou une pratique à part entière."
    ],
    "toBuy": [
      "Tenue souple",
      "Tapis de sol (selon le club)"
    ],
    "provided": [
      "Salle",
      "Tapis"
    ],
    "bienfaits": [
      "Souplesse",
      "Gainage profond",
      "Posture",
      "Détente"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Ados, adultes et seniors.",
      "Danseurs ou non.",
      "Pratique douce, à son rythme."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Pas de compétition : on progresse à son rythme."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--barre-au-sol-contemporaine": {
    "jeu": [
      "Exercices au sol, fluides et respirés.",
      "Enroulements et déroulements de la colonne.",
      "Torsions et étirements.",
      "Travail du relâchement et de la conscience du corps.",
      "Complète bien la danse, ou se pratique seule."
    ],
    "toBuy": [
      "Tenue souple"
    ],
    "provided": [
      "Salle",
      "Tapis"
    ],
    "bienfaits": [
      "Souplesse",
      "Détente",
      "Conscience du corps",
      "Posture"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Ados, adultes et seniors.",
      "Danseurs ou non.",
      "Pratique douce."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Pas de compétition : on progresse à son rythme."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--west-coast-swing": {
    "jeu": [
      "Le couple danse sur une ligne : le partenaire suiveur va et vient le long de cette ligne (le slot).",
      "Le guide propose, le suiveur interprète : beaucoup d'improvisation.",
      "Se danse sur de nombreuses musiques actuelles : pop, blues, R&B…",
      "On travaille la connexion et la musicalité.",
      "Soirées et compétitions par niveaux."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Musicalité",
      "Écoute de l'autre",
      "Créativité",
      "Lien social"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Ados et adultes.",
      "Débutants bienvenus.",
      "Se danse à deux, on change souvent de partenaire."
    ],
    "progression": {
      "marches": [
        "Soirées et stages.",
        "Compétitions par niveaux, avec partenaire tiré au sort ou choisi."
      ],
      "aCote": [
        "Événements en France et à l'étranger."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--pole-dance": {
    "jeu": [
      "Échauffement et renforcement musculaire.",
      "Rotations autour de la barre (spins).",
      "Montées et figures, puis figures inversées, tête en bas.",
      "Enchaînements et chorégraphies en musique.",
      "On progresse figure par figure, en sécurité, avec un tapis."
    ],
    "toBuy": [
      "Short et brassière (la peau doit accrocher la barre)"
    ],
    "provided": [
      "Barres verticales",
      "Tapis de réception"
    ],
    "bienfaits": [
      "Force du haut du corps",
      "Gainage",
      "Souplesse",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation : les cours se font en petits groupes, souvent plus chers qu'un cours de danse classique."
    },
    "niveaux": [
      "Ados et adultes.",
      "Débutants bienvenus.",
      "Cours par niveau."
    ],
    "progression": {
      "marches": [
        "Spectacles et showcases.",
        "Compétitions régionales.",
        "Championnat de France de pole dance."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--breaking": {
    "jeu": [
      "Toprock : les pas debout, pour entrer dans la danse.",
      "Footwork : jeu de jambes au sol, en appui sur les mains.",
      "Power moves : rotations acrobatiques, comme le headspin.",
      "Freezes : on se fige dans une pose, souvent en équilibre.",
      "En battle, un contre un ou en crew, des juges notent technique, style et musicalité."
    ],
    "toBuy": [
      "Baskets",
      "Tenue ample",
      "Bonnet ou protection pour la tête, plus tard"
    ],
    "provided": [
      "Salle avec sol lisse",
      "Sono"
    ],
    "bienfaits": [
      "Force et gainage",
      "Explosivité",
      "Créativité",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Catégories b-girl et b-boy.",
      "On progresse à son rythme, figure après figure."
    ],
    "progression": {
      "marches": [
        "Jams et battles entre danseurs.",
        "Championnats régionaux.",
        "Championnat de France de breaking (1 contre 1).",
        "Championnats d'Europe et du monde."
      ],
      "aCote": [
        "Le breaking était au programme des Jeux de Paris 2024."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--kizomba": {
    "jeu": [
      "Se danse en couple serré, sur des musiques lentes venues d'Angola.",
      "Marches et pas de base, très au sol.",
      "Le guidage passe par le buste, tout en douceur.",
      "La connexion entre les deux partenaires est au cœur de la danse.",
      "On pratique en soirée."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Écoute de l'autre",
      "Musicalité",
      "Détente",
      "Lien social"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Ados et adultes.",
      "Débutants bienvenus.",
      "Se danse à deux."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Soirées et festivals de kizomba."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--cabaret": {
    "jeu": [
      "Chorégraphies de revue, en ligne ou en groupe.",
      "Jeux de jambes et grands battements, comme le french cancan.",
      "Travail avec accessoires : plumes, chapeaux, cannes, éventails.",
      "On soigne le sourire et la présence scénique.",
      "Le travail aboutit à un spectacle."
    ],
    "toBuy": [
      "Chaussures de danse à talon (selon le cours)",
      "Tenue souple"
    ],
    "provided": [
      "Salle avec miroirs",
      "Accessoires de cours"
    ],
    "bienfaits": [
      "Cardio",
      "Souplesse",
      "Présence scénique",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation ; les costumes de spectacle peuvent s'ajouter."
    },
    "niveaux": [
      "Ados et adultes.",
      "Débutants bienvenus.",
      "Cours par niveau."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--boogie-woogie": {
    "jeu": [
      "Se danse en couple sur du rock'n'roll et du boogie rapide.",
      "Pas de base et jeux de jambes (kicks, swivels).",
      "Passes et tours guidés.",
      "Pas de chorégraphie imposée : on improvise sur la musique.",
      "Compétitions et soirées."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Cardio",
      "Réflexes",
      "Créativité",
      "Complicité à deux"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Ados et adultes.",
      "Loisir ou compétition.",
      "Se danse à deux."
    ],
    "progression": {
      "marches": [
        "Compétitions régionales.",
        "Coupe de France, par niveau.",
        "Championnat de France de rock et disciplines associées.",
        "Championnats d'Europe et du monde."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--lindy-hop": {
    "jeu": [
      "Né à Harlem dans les années 1920-1930, il se danse sur du jazz swing.",
      "Le swing out : la figure phare, où le couple s'ouvre puis se referme.",
      "Pas sur 6 et 8 temps, et charleston.",
      "Beaucoup d'improvisation et de jeu avec la musique.",
      "Figures aériennes pour les danseurs confirmés."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Cardio",
      "Musicalité",
      "Créativité",
      "Bonne humeur"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Ados et adultes.",
      "Débutants bienvenus.",
      "Se danse à deux, on change souvent de partenaire."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Soirées swing, festivals et compétitions amicales."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--disco": {
    "jeu": [
      "Pas et poses typiques des pistes de danse des années 1970.",
      "Se danse seul, en groupe ou en couple.",
      "Chorégraphies de groupe, souvent en ligne.",
      "Travail du rythme et du style.",
      "Soirées et spectacles à thème."
    ],
    "toBuy": [
      "Baskets ou chaussures légères"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Cardio",
      "Coordination",
      "Bonne humeur",
      "Mémoire"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Ados, adultes et seniors.",
      "Débutants bienvenus.",
      "Seul ou en groupe."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Soirées et spectacles : on progresse en dansant."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--comedie-musicale": {
    "jeu": [
      "Chaque cours mêle danse, chant et jeu d'acteur.",
      "Chorégraphies inspirées des grandes comédies musicales.",
      "Travail de la voix et de la respiration.",
      "Expression scénique : jouer un personnage en dansant.",
      "Le travail aboutit à un spectacle."
    ],
    "toBuy": [
      "Tenue souple",
      "Chaussures de jazz"
    ],
    "provided": [
      "Salle avec miroirs",
      "Sono et micro selon le club"
    ],
    "bienfaits": [
      "Expression",
      "Confiance en soi",
      "Souffle",
      "Esprit de troupe"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Pas besoin de savoir chanter au départ.",
      "Pratique en troupe."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--danses-aeriennes": {
    "jeu": [
      "On danse en suspension sur un agrès : tissu, cerceau aérien ou trapèze.",
      "On apprend à monter, s'enrouler et se tenir en sécurité.",
      "Figures en suspension, puis chutes contrôlées pour les confirmés.",
      "Renforcement et souplesse à chaque séance.",
      "Chorégraphies en musique."
    ],
    "toBuy": [
      "Legging et haut couvrant (le tissu frotte la peau)"
    ],
    "provided": [
      "Agrès accrochés au plafond",
      "Tapis de réception",
      "Encadrement formé"
    ],
    "bienfaits": [
      "Force du haut du corps",
      "Gainage",
      "Souplesse",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation : les cours en petits groupes sont souvent plus chers."
    },
    "niveaux": [
      "Ados et adultes, parfois enfants.",
      "Débutants bienvenus.",
      "Progression encadrée, figure par figure."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--pole-sport": {
    "jeu": [
      "Des figures de force et de souplesse autour d'une barre verticale.",
      "On présente un enchaînement en musique.",
      "Des juges notent la difficulté et l'exécution, comme en gymnastique.",
      "On progresse figure par figure, en sécurité.",
      "Compétitions par catégories d'âge et de niveau."
    ],
    "toBuy": [
      "Short et brassière"
    ],
    "provided": [
      "Barres verticales",
      "Tapis"
    ],
    "bienfaits": [
      "Force",
      "Gainage",
      "Souplesse",
      "Rigueur"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation : cours en petits groupes, souvent plus chers."
    },
    "niveaux": [
      "Ados et adultes.",
      "Catégories par âge et par niveau.",
      "Débutants bienvenus en loisir."
    ],
    "progression": {
      "marches": [
        "Compétitions régionales.",
        "Championnat de France de pole sport.",
        "Compétitions internationales."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--tango-argentin": {
    "jeu": [
      "Se danse en couple enlacé, sans chorégraphie fixe.",
      "Le guide improvise, le partenaire interprète.",
      "Marche, pivots, ochos (des huit dessinés avec les pieds).",
      "Écoute, connexion et musicalité sont essentielles.",
      "On pratique en milonga, le bal de tango."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Équilibre",
      "Écoute de l'autre",
      "Musicalité",
      "Lien social"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Adultes et seniors surtout.",
      "Débutants bienvenus.",
      "Se danse à deux."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Milongas, stages et festivals de tango."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--danses-latino-caraibes": {
    "jeu": [
      "Plusieurs danses dans la saison : salsa, bachata, merengue, kizomba…",
      "On apprend les pas de base de chacune.",
      "Tours et figures guidés en couple.",
      "On travaille le rythme propre à chaque musique.",
      "On pratique en soirée latine."
    ],
    "toBuy": [
      "Chaussures à semelle lisse"
    ],
    "provided": [
      "Salle et sono"
    ],
    "bienfaits": [
      "Cardio",
      "Coordination",
      "Musicalité",
      "Lien social"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, souvent à deux. Des chaussures de danse sont un plus, pas une obligation au début."
    },
    "niveaux": [
      "Ados et adultes.",
      "Débutants bienvenus.",
      "Seul ou en couple."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Soirées latines et festivals."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--claquettes": {
    "jeu": [
      "Les chaussures ont des plaques métalliques sous la pointe et le talon.",
      "On produit des sons avec les pieds : le danseur est aussi percussionniste.",
      "Pas de base : frappes, shuffles, flaps, ball changes.",
      "Travail du rythme et de l'oreille.",
      "Chorégraphies et improvisations."
    ],
    "toBuy": [
      "Chaussures de claquettes"
    ],
    "provided": [
      "Salle avec parquet",
      "Sono"
    ],
    "bienfaits": [
      "Rythme",
      "Coordination",
      "Mémoire",
      "Écoute musicale"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence, cotisation et une paire de chaussures de claquettes."
    },
    "niveaux": [
      "Enfants, ados, adultes et seniors.",
      "Débutants bienvenus.",
      "Cours par niveau."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--afro-jazz": {
    "jeu": [
      "Mélange de danses africaines et de technique jazz.",
      "Travail ancré au sol, genoux fléchis.",
      "Polyrythmie : chaque partie du corps peut suivre un rythme différent.",
      "Souvent avec percussions.",
      "Chorégraphies collectives très énergiques."
    ],
    "toBuy": [
      "Tenue souple",
      "Pieds nus le plus souvent"
    ],
    "provided": [
      "Salle",
      "Sono ou percussions"
    ],
    "bienfaits": [
      "Cardio",
      "Coordination",
      "Énergie",
      "Joie de danser"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Ados et adultes, parfois enfants.",
      "Débutants bienvenus.",
      "Cours par niveau."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--rock-acrobatique": {
    "jeu": [
      "Base de rock rapide, avec un jeu de jambes très travaillé.",
      "Le couple ajoute des acrobaties : sauts, portés, rotations.",
      "Les figures acrobatiques s'apprennent pas à pas, avec parade.",
      "En compétition, des juges notent danse et acrobaties.",
      "Il existe aussi des formations, en groupe."
    ],
    "toBuy": [
      "Chaussures légères à semelle lisse"
    ],
    "provided": [
      "Salle avec tapis pour les acrobaties",
      "Encadrement formé"
    ],
    "bienfaits": [
      "Force et explosivité",
      "Gainage",
      "Confiance en l'autre",
      "Cardio"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation ; les tenues de compétition s'ajoutent."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Catégories par âge et par niveau.",
      "Se danse à deux."
    ],
    "progression": {
      "marches": [
        "Compétitions régionales.",
        "Coupe de France, par niveau.",
        "Championnat de France de rock et disciplines associées.",
        "Championnats d'Europe et du monde."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--flamenco": {
    "jeu": [
      "Zapateado : frappes de pieds rythmées, talon et pointe.",
      "Braceo : mouvements des bras, des mains et port de tête.",
      "On danse sur des palos, des rythmes et des styles précis.",
      "Le compás, cycle rythmique, se marque aussi en frappant des mains (palmas).",
      "Expression intense et chorégraphies."
    ],
    "toBuy": [
      "Chaussures de flamenco à clous",
      "Jupe longue selon le cours"
    ],
    "provided": [
      "Salle avec parquet",
      "Musique ou guitariste"
    ],
    "bienfaits": [
      "Rythme",
      "Posture",
      "Expression",
      "Coordination"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation et chaussures de flamenco ; la jupe et les accessoires s'ajoutent."
    },
    "niveaux": [
      "Ados et adultes, parfois enfants.",
      "Débutants bienvenus.",
      "Cours par niveau."
    ],
    "progression": {
      "marches": [
        "Spectacle ou gala de fin d'année.",
        "Rencontres chorégraphiques de la FFDanse, pour présenter sa pièce."
      ],
      "aCote": [
        "Concours et festivals de danse amateur."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--danses-traditionnelles": {
    "jeu": [
      "On danse en groupe : en cercle, en ligne, en chaîne ou en couple.",
      "Bourrées, rondes, scottishs, mazurkas, cercles circassiens…",
      "Les pas sont simples et s'apprennent vite.",
      "On danse souvent sur de la musique jouée en direct.",
      "On pratique en bal folk et en festival."
    ],
    "toBuy": [
      "Chaussures confortables"
    ],
    "provided": [
      "Salle",
      "Musiciens ou sono"
    ],
    "bienfaits": [
      "Mémoire",
      "Coordination",
      "Lien social",
      "Plaisir"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Une tenue souple et des chaussures adaptées suffisent pour commencer."
    },
    "niveaux": [
      "Tous âges.",
      "Débutants bienvenus.",
      "Pas besoin de partenaire."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Bals folk et festivals : on progresse en dansant."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "danse--danse-historique": {
    "jeu": [
      "On fait revivre les danses de cour et de bal anciennes.",
      "On s'appuie sur des traités et des partitions d'époque.",
      "Pavanes, gaillardes, menuets, contredanses selon l'époque étudiée.",
      "On travaille le maintien, les révérences et les figures de groupe.",
      "Bals et spectacles en costumes."
    ],
    "toBuy": [
      "Chaussures à semelle lisse",
      "Costume, plus tard"
    ],
    "provided": [
      "Salle et musique"
    ],
    "bienfaits": [
      "Maintien",
      "Mémoire",
      "Culture",
      "Lien social"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation ; les costumes d'époque pour les spectacles s'ajoutent."
    },
    "niveaux": [
      "Ados, adultes et seniors.",
      "Débutants bienvenus.",
      "Pratique en groupe."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Bals, reconstitutions et spectacles en costumes."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de danse (FFDanse)",
        "url": "https://www.ffdanse.fr"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFDanse 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-05/ff-danse-2026-2029-signe-6536.pdf"
      }
    ]
  },
  "handball--handball-a-7": {
    "jeu": [
      "Deux équipes de 7 : 6 joueurs de champ et 1 gardien, sur un terrain de 40 m sur 20 m.",
      "Le match dure 2 × 30 minutes chez les adultes.",
      "Avec le ballon : 3 pas et 3 secondes au maximum, puis il faut dribbler, passer ou tirer.",
      "Seul le gardien entre dans la zone des 6 m. Une grosse faute sur une occasion de but donne un jet de 7 m.",
      "Les fautes graves valent une exclusion de 2 minutes : l'équipe joue alors en infériorité."
    ],
    "toBuy": [
      "Chaussures de salle",
      "Genouillères (conseillées)",
      "Protège-dents (conseillé)"
    ],
    "provided": [
      "Maillot de match",
      "Ballons",
      "Chasubles et plots"
    ],
    "bienfaits": [
      "Vitesse et explosivité",
      "Adresse et coordination",
      "Esprit d'équipe",
      "Lecture du jeu"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Il te faut surtout de bonnes chaussures de salle ; la tenue de match est fournie."
    },
    "niveaux": [
      "Catégories par âge, de l'école de hand aux seniors.",
      "Départemental et régional pour la plupart des équipes.",
      "Postes variés : ailier, arrière, demi-centre, pivot, gardien."
    ],
    "progression": {
      "marches": [
        "Championnats départementaux et régionaux.",
        "Nationale 3, 2 et 1.",
        "Proligue, puis Starligue chez les pros.",
        "Équipes de France : Euro, Mondial et Jeux olympiques."
      ],
      "aCote": [
        "Chez les femmes : Nationale 2 et 1, puis Division 2 et Division 1 (Ligue féminine de handball).",
        "Coupes de France nationale, fédérale, régionale et départementale."
      ]
    },
    "sources": [
      {
        "label": "FFHandball : règlement général des compétitions nationales 2025-2026",
        "url": "https://www.ffhandball.fr/wp-content/uploads/2025/10/01_Reglement-General-des-Competitions-Nationales_2025-26.-vdef.pdf"
      },
      {
        "label": "IHF : règles de jeu du handball en salle (2025)",
        "url": "https://www.ihf.info/sites/default/files/2026-06/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_F.pdf"
      }
    ]
  },
  "handball--hand-a-4": {
    "jeu": [
      "Trois joueurs de champ et un gardien par équipe.",
      "On joue dans la largeur d'un terrain de handball : deux matchs peuvent avoir lieu en même temps.",
      "Les contacts sont aménagés : on peut gêner l'adversaire, mais pas le neutraliser.",
      "Chacun touche beaucoup de ballons et passe par tous les rôles, y compris dans les buts.",
      "Une séance type suit 4 phases, du jeu libre aux matchs à thème."
    ],
    "toBuy": [
      "Chaussures de salle ou de sport"
    ],
    "provided": [
      "Ballons adaptés",
      "Buts mobiles",
      "Chasubles et plots"
    ],
    "bienfaits": [
      "Beaucoup de temps de jeu pour chacun",
      "Adresse et réflexes",
      "Confiance pour les débutants",
      "Esprit d'équipe"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Aucun matériel personnel en dehors des chaussures."
    },
    "niveaux": [
      "D'abord pensé pour les 9 à 15 ans.",
      "Ouvert aux débutants comme aux joueurs confirmés.",
      "Se joue en salle ou en extérieur."
    ],
    "progression": {
      "marches": [
        "Matchs à l'entraînement.",
        "Tournois de hand à 4 entre clubs."
      ],
      "aCote": [
        "Une passerelle naturelle vers le hand à 7."
      ]
    },
    "sources": [
      {
        "label": "FFHandball : le hand à 4 et ses règles",
        "url": "https://www.ffhandball.fr"
      },
      {
        "label": "Decathlon Conseil Sport : le hand à 4, c'est quoi ?",
        "url": "https://conseilsport.decathlon.fr/focus-pratique-le-handball-4-cest-quoi"
      }
    ]
  },
  "handball--handfit": {
    "jeu": [
      "Une séance dure environ 45 minutes et s'enchaîne en plusieurs phases.",
      "Hand Roll : on s'échauffe en se massant avec une balle.",
      "Hand Balance : ateliers en binôme pour l'équilibre et la coordination.",
      "Renforcement et cardio, à l'intensité de chacun.",
      "Petits jeux avec le ballon, sans contact, pour finir."
    ],
    "toBuy": [
      "Tenue de sport",
      "Baskets de salle"
    ],
    "provided": [
      "Ballons et balles de massage",
      "Petit matériel d'ateliers",
      "Tapis"
    ],
    "bienfaits": [
      "Équilibre et coordination",
      "Souffle et tonus",
      "Bien-être et lien social",
      "Reprise d'activité en confiance"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence ou adhésion Handfit au club ; certains clubs proposent aussi des cartes de séances."
    },
    "niveaux": [
      "Pour tous les âges et toutes les formes.",
      "Accueille aussi des personnes en parcours de soin.",
      "Animateurs formés par la fédération pour adapter chaque exercice."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Pas de compétition : on progresse à son rythme, séance après séance."
      ]
    },
    "sources": [
      {
        "label": "FFHandball : le Handfit",
        "url": "https://www.ffhandball.fr"
      },
      {
        "label": "Vidal Médicosport-santé : handball",
        "url": "https://www.vidal.fr/sante/sport/infos-sport-medicosport-sante/30/handball/"
      }
    ]
  },
  "handball--beach-handball": {
    "jeu": [
      "Trois joueurs de champ et un gardien, pieds nus, sur un terrain de sable de 27 m sur 12 m.",
      "La zone de but est un rectangle de 6 m de profondeur, réservé au gardien.",
      "Deux mi-temps de 10 minutes, chacune gagnée séparément ; à égalité, on départage aux tirs au but (shoot-out).",
      "Un but « spectaculaire » vaut 2 points : kung-fu (passe attrapée en l'air puis tir), tir en tournant sur soi, but du gardien.",
      "Les changements se font à volonté, par une zone de changement sur le côté."
    ],
    "toBuy": [
      "Maillot et short légers",
      "Crème solaire et casquette"
    ],
    "provided": [
      "Ballon de beach handball",
      "Chasubles"
    ],
    "bienfaits": [
      "Détente et explosivité",
      "Gainage et appuis dans le sable",
      "Adresse acrobatique",
      "Convivialité des tournois d'été"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et inscription aux tournois. On joue pieds nus : pas de chaussures à acheter."
    },
    "niveaux": [
      "Tournois loisirs ouverts à tous l'été.",
      "Équipes féminines, masculines ou mixtes selon les tournois.",
      "Compétitions nationales pour les meilleurs."
    ],
    "progression": {
      "marches": [
        "Tournois locaux, souvent sur la plage.",
        "Tournois régionaux.",
        "Championnat de France de beach handball.",
        "Équipes de France de beach handball."
      ]
    },
    "sources": [
      {
        "label": "IHF : règles de jeu du beach handball (2026)",
        "url": "https://www.ihf.info/sites/default/files/2026-04/09B%20-%20Rules%20of%20the%20Game_Beach%20Handball_F.pdf"
      },
      {
        "label": "Ministère des Sports : handball de plage",
        "url": "https://www.sports.gouv.fr/handball-de-plage-beach-handball-302"
      }
    ]
  },
  "judo-jujitsu--judo": {
    "jeu": [
      "On apprend d'abord à chuter sans se faire mal : c'est l'ukemi.",
      "Debout, on saisit le kimono de l'autre (revers et manche) pour le déséquilibrer et le projeter : c'est le nage-waza.",
      "Au sol, on immobilise ou on fait abandonner par une clé de bras ou un étranglement (pour les plus grands) : c'est le ne-waza.",
      "En combat, un ippon (projection parfaite ou immobilisation assez longue) donne la victoire tout de suite.",
      "Les couleurs de ceinture marquent la progression, jusqu'à la ceinture noire."
    ],
    "toBuy": [
      "Kimono de judo (judogi)",
      "Ceinture de son grade",
      "Tongs ou claquettes pour aller jusqu'au tatami"
    ],
    "provided": [
      "Tatamis",
      "Matériel d'échauffement"
    ],
    "bienfaits": [
      "Souplesse et coordination",
      "Force et gainage",
      "Maîtrise de soi et respect",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence, cotisation au club et un kimono. Les tatamis sont fournis par le club."
    },
    "niveaux": [
      "Dès 4 ou 5 ans en éveil judo, puis catégories par âge.",
      "Ceintures : blanche, jaune, orange, verte, bleue, marron, puis noire.",
      "Combats par catégories de poids et d'âge."
    ],
    "progression": {
      "marches": [
        "Animations et tournois de club.",
        "Championnats départementaux et régionaux.",
        "Championnats de France par divisions, de la 3e à la 1re division.",
        "Équipe de France : championnats d'Europe, du monde et Jeux olympiques."
      ],
      "aCote": [
        "Judo Pro League : le championnat de France des clubs par équipes mixtes, ouvert à 18 clubs.",
        "Passages de grades : ceinture noire puis dans les dans."
      ]
    },
    "sources": [
      {
        "label": "France Judo (FFJDA) : textes officiels 2025-2026",
        "url": "https://www.ffjudo.com"
      },
      {
        "label": "Fédération internationale de judo (IJF)",
        "url": "https://www.ijf.org"
      }
    ]
  },
  "judo-jujitsu--taiso": {
    "jeu": [
      "Le taïso reprend la préparation physique du judo, sans chute ni combat.",
      "Échauffement, puis renforcement : gainage, fentes, exercices pour le dos et les abdos.",
      "Travail de souplesse et d'étirements.",
      "Exercices en duo pour la coordination et l'équilibre.",
      "Chacun adapte l'intensité à sa forme."
    ],
    "toBuy": [
      "Tenue de sport souple"
    ],
    "provided": [
      "Tatamis",
      "Petit matériel (élastiques, ballons, plots)"
    ],
    "bienfaits": [
      "Renforcement musculaire en douceur",
      "Souplesse et équilibre",
      "Cardio",
      "Moment convivial en groupe"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Pas de kimono obligatoire : une tenue de sport suffit le plus souvent."
    },
    "niveaux": [
      "Adultes et seniors, débutants bienvenus.",
      "Idéal pour reprendre une activité.",
      "Proposé par de nombreux clubs de judo."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Pas de compétition : on progresse à son rythme, séance après séance."
      ]
    },
    "sources": [
      {
        "label": "France Judo (FFJDA) : textes officiels 2025-2026",
        "url": "https://www.ffjudo.com"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFJDA 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-06/ff-judo-2026-2029-signe-6572.pdf"
      }
    ]
  },
  "judo-jujitsu--jujitsu": {
    "jeu": [
      "Le jujitsu mélange frappes, projections, clés et immobilisations.",
      "Fighting : combat de 3 minutes en trois parties, frappes, saisies et projections, puis sol.",
      "Le full ippon : marquer un ippon dans chacune des trois parties.",
      "Duo : un couple enchaîne des défenses face à des attaques imposées, notées par des juges.",
      "Le travail de self-défense fait aussi partie des cours."
    ],
    "toBuy": [
      "Kimono (judogi)",
      "Ceinture",
      "Protections : gants ouverts, protège-tibias et coquille pour le combat"
    ],
    "provided": [
      "Tatamis",
      "Boucliers de frappe"
    ],
    "bienfaits": [
      "Réflexes et coordination",
      "Condition physique complète",
      "Confiance pour se défendre",
      "Maîtrise de soi"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation, kimono, puis des protections si tu fais du combat."
    },
    "niveaux": [
      "Ados et adultes, avec des animations dès les moins de 14 ans.",
      "Formes en combat (fighting) ou en démonstration (duo).",
      "Mêmes ceintures qu'au judo."
    ],
    "progression": {
      "marches": [
        "Animations et tournois de club.",
        "Championnats et tournois régionaux, qualificatifs.",
        "Tournois nationaux.",
        "Championnats de France jujitsu (moins de 16, 18, 21 ans et seniors).",
        "Équipe de France : compétitions internationales de ju-jitsu."
      ],
      "aCote": [
        "Coupe de France par équipes mixtes de jujitsu duo."
      ]
    },
    "sources": [
      {
        "label": "France Judo (FFJDA) : textes officiels 2025-2026",
        "url": "https://www.ffjudo.com"
      },
      {
        "label": "Fédération internationale de ju-jitsu (JJIF)",
        "url": "https://jjif.sport"
      }
    ]
  },
  "judo-jujitsu--kendo": {
    "jeu": [
      "Deux combattants en armure s'affrontent avec un shinai, un sabre en bambou.",
      "On marque en frappant une cible précise : la tête (men), les poignets (kote), le flanc (do) ou la gorge (tsuki).",
      "Une frappe ne compte que si elle est franche, accompagnée d'un cri et d'une bonne posture.",
      "En compétition, le premier à marquer deux points gagne le combat.",
      "Les débutants travaillent plusieurs mois sans armure avant de combattre."
    ],
    "toBuy": [
      "Shinai (sabre en bambou)",
      "Veste (keikogi) et pantalon large (hakama)",
      "Armure (bogu), plus tard"
    ],
    "provided": [
      "Parquet du dojo",
      "Armures de prêt dans certains clubs"
    ],
    "bienfaits": [
      "Concentration",
      "Vitesse et réactivité",
      "Posture et respiration",
      "Respect et étiquette"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence, cotisation, shinai et tenue au début. L'armure complète est un vrai budget, à prévoir après quelques mois."
    },
    "niveaux": [
      "Enfants, ados et adultes, on peut commencer tard.",
      "Grades en kyu puis en dan, passés devant un jury.",
      "Compétitions individuelles et par équipes."
    ],
    "progression": {
      "marches": [
        "Entraînements et rencontres de club.",
        "Compétitions régionales.",
        "Championnats de France individuels et par équipes.",
        "Équipe de France : championnats d'Europe et du monde."
      ],
      "aCote": [
        "Passages de grades, en kyu puis en dan."
      ]
    },
    "sources": [
      {
        "label": "France Judo : Comité national de kendo et disciplines rattachées (CNKDR)",
        "url": "https://www.ffjudo.com"
      },
      {
        "label": "Fédération internationale de kendo (FIK)",
        "url": "https://www.kendo-fik.org"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFJDA 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-06/ff-judo-2026-2029-signe-6572.pdf"
      }
    ]
  },
  "judo-jujitsu--self-defense": {
    "jeu": [
      "On apprend à se dégager d'une saisie : poignet, vêtement, étranglement.",
      "On travaille des esquives et des ripostes simples, efficaces sans être fort.",
      "Après le dégagement, l'objectif est de s'éloigner et de se mettre à l'abri.",
      "Les mises en situation sont encadrées et progressives.",
      "Les cours parlent aussi de prévention : éviter le conflit et gérer son stress."
    ],
    "toBuy": [
      "Tenue de sport ou kimono selon le club"
    ],
    "provided": [
      "Tatamis",
      "Boucliers et protections d'entraînement"
    ],
    "bienfaits": [
      "Confiance en soi",
      "Réflexes",
      "Gestion du stress",
      "Condition physique"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club, avec une tenue de sport ou un kimono."
    },
    "niveaux": [
      "Ados et adultes, sans prérequis.",
      "Cours souvent mixtes, parfois réservés aux femmes.",
      "Pas besoin d'être sportif pour commencer."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Pas de compétition : on progresse en maîtrisant de nouvelles situations."
      ]
    },
    "sources": [
      {
        "label": "France Judo (FFJDA) : textes officiels 2025-2026",
        "url": "https://www.ffjudo.com"
      }
    ]
  },
  "judo-jujitsu--kata": {
    "jeu": [
      "Le kata est une suite de techniques dans un ordre précis, réalisée à deux.",
      "Uke attaque, tori répond : chacun a un rôle bien défini.",
      "On recherche la justesse, la distance, le rythme et l'harmonie du couple.",
      "Il existe plusieurs katas, du nage-no-kata (projections) aux katas les plus avancés.",
      "En compétition, un jury note chaque technique."
    ],
    "toBuy": [
      "Kimono (judogi)",
      "Ceinture"
    ],
    "provided": [
      "Tatamis"
    ],
    "bienfaits": [
      "Précision du geste",
      "Concentration",
      "Compréhension du judo",
      "Travail en confiance avec un partenaire"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence, cotisation et kimono : pas d'autre matériel."
    },
    "niveaux": [
      "Pratiqué surtout par les judokas confirmés.",
      "Le kata fait partie de l'examen de ceinture noire.",
      "Pratique possible à tout âge."
    ],
    "progression": {
      "marches": [
        "Entraînements en couple au club.",
        "Compétitions régionales de kata.",
        "Championnat de France de kata.",
        "Championnats d'Europe et du monde de kata."
      ],
      "aCote": [
        "Les katas font partie des examens de ceinture noire et des dans."
      ]
    },
    "sources": [
      {
        "label": "France Judo (FFJDA) : textes officiels 2025-2026",
        "url": "https://www.ffjudo.com"
      },
      {
        "label": "Fédération internationale de judo (IJF)",
        "url": "https://www.ijf.org"
      }
    ]
  },
  "judo-jujitsu--iaido": {
    "jeu": [
      "Le iaido se pratique seul, face à un adversaire imaginaire.",
      "Chaque forme suit quatre temps : dégainer en coupant, couper, secouer la lame, puis rengainer.",
      "On travaille la posture, la respiration et la précision de chaque geste.",
      "Les débutants utilisent un sabre en bois, puis un iaito, un sabre en métal non affûté.",
      "En compétition, deux pratiquants exécutent les mêmes formes côte à côte et des juges désignent le meilleur."
    ],
    "toBuy": [
      "Sabre en bois (bokken) pour débuter",
      "Veste (keikogi), pantalon (hakama) et ceinture (obi)",
      "Iaito, plus tard"
    ],
    "provided": [
      "Parquet du dojo",
      "Sabres de prêt dans certains clubs"
    ],
    "bienfaits": [
      "Concentration",
      "Posture et gainage",
      "Calme et maîtrise de soi",
      "Précision du geste"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation et tenue. Le iaito est un achat important, à prévoir après les débuts."
    },
    "niveaux": [
      "Ados et adultes ; on peut commencer à tout âge.",
      "Grades en kyu puis en dan, devant un jury.",
      "Pratique sans contact, à son rythme."
    ],
    "progression": {
      "marches": [
        "Entraînements et stages.",
        "Compétitions régionales.",
        "Championnat de France de iaido.",
        "Championnats d'Europe."
      ],
      "aCote": [
        "Passages de grades, en kyu puis en dan."
      ]
    },
    "sources": [
      {
        "label": "France Judo : Comité national de kendo et disciplines rattachées (CNKDR)",
        "url": "https://www.ffjudo.com"
      },
      {
        "label": "Fédération internationale de kendo (FIK)",
        "url": "https://www.kendo-fik.org"
      }
    ]
  },
  "judo-jujitsu--ne-waza": {
    "jeu": [
      "Le ne-waza, c'est la partie au sol du judo et du jujitsu.",
      "Les combats commencent souvent à genoux, face à face.",
      "On cherche à immobiliser le partenaire sur le dos, ou à le faire abandonner.",
      "Clés de bras et étranglements sont permis selon l'âge : on tape au sol pour abandonner.",
      "Patience et technique comptent plus que la force."
    ],
    "toBuy": [
      "Kimono (judogi)",
      "Ceinture"
    ],
    "provided": [
      "Tatamis"
    ],
    "bienfaits": [
      "Gainage et force",
      "Souplesse",
      "Stratégie",
      "Endurance"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence, cotisation et kimono."
    },
    "niveaux": [
      "Ados et adultes.",
      "Pratique accessible quel que soit le gabarit.",
      "Travaillé dans tous les cours de judo et de jujitsu."
    ],
    "progression": {
      "marches": [
        "Randoris au sol en club.",
        "Tournois régionaux.",
        "Championnats de France de jiu-jitsu brésilien (ne-waza)."
      ],
      "aCote": [
        "Chez France Judo, le ne-waza en compétition porte le nom de jiu-jitsu brésilien (ne-waza)."
      ]
    },
    "sources": [
      {
        "label": "France Judo (FFJDA) : textes officiels 2025-2026",
        "url": "https://www.ffjudo.com"
      }
    ]
  },
  "judo-jujitsu--kyudo": {
    "jeu": [
      "On tire avec un yumi, un grand arc asymétrique de plus de 2 m.",
      "Chaque tir suit huit étapes codifiées, du placement des pieds au lâcher.",
      "La cible (mato) mesure 36 cm et se trouve à 28 m.",
      "Derrière les cibles, une butte de sable arrête les flèches.",
      "Le geste juste compte autant que le fait de toucher la cible."
    ],
    "toBuy": [
      "Gant de tir (yugake), plus tard",
      "Tenue traditionnelle selon le club"
    ],
    "provided": [
      "Arcs et flèches de prêt pour débuter",
      "Cibles et pas de tir"
    ],
    "bienfaits": [
      "Concentration",
      "Posture et respiration",
      "Calme",
      "Précision"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation. Arc, flèches et gant s'achètent ensuite et représentent un budget."
    },
    "niveaux": [
      "Ados et adultes ; pratique possible à tout âge.",
      "Débuts au makiwara, une cible de paille tirée de très près.",
      "Grades jugés sur la forme et le résultat."
    ],
    "progression": {
      "marches": [
        "Tir en club.",
        "Stages et examens de grades.",
        "Rencontres nationales et internationales."
      ],
      "aCote": [
        "Grades en kyu puis en dan."
      ]
    },
    "sources": [
      {
        "label": "Ministère des Sports : contrat de délégation de la FFJDA 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-06/ff-judo-2026-2029-signe-6572.pdf"
      },
      {
        "label": "Fédération internationale de kyudo (IKYF)",
        "url": "https://www.ikyf.org"
      }
    ]
  },
  "judo-jujitsu--sport-chanbara": {
    "jeu": [
      "Deux combattants s'affrontent avec des armes en mousse.",
      "La première touche valable gagne l'échange.",
      "On peut toucher tout le corps, selon les règles de chaque arme.",
      "Plusieurs armes : sabre court, sabre long, double sabre, bâton, lance…",
      "Un casque à visière grillagée protège la tête."
    ],
    "toBuy": [
      "Casque, plus tard",
      "Arme en mousse, plus tard"
    ],
    "provided": [
      "Armes en mousse de prêt",
      "Casques de prêt"
    ],
    "bienfaits": [
      "Réflexes et vitesse",
      "Coordination",
      "Confiance en soi",
      "Défoulement sans danger"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation au club. Le club prête le plus souvent armes et casques au début."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Compétitions par catégories d'âge et par arme.",
      "Grades en kyu puis en dan."
    ],
    "progression": {
      "marches": [
        "Rencontres de club.",
        "Compétitions régionales.",
        "Championnats de France.",
        "Championnats d'Europe et du monde."
      ]
    },
    "sources": [
      {
        "label": "France Judo : Comité national de kendo et disciplines rattachées (CNKDR)",
        "url": "https://www.ffjudo.com"
      }
    ]
  },
  "judo-jujitsu--jodo": {
    "jeu": [
      "Le jodo se pratique à deux : l'un a un jo, un bâton de 128 cm, l'autre un bokken, un sabre en bois.",
      "Le sabre attaque, le bâton répond.",
      "On enchaîne des formes codifiées : douze formes de base, puis d'autres plus anciennes.",
      "On travaille la distance juste (maai), le rythme et la précision.",
      "En compétition, deux couples font les mêmes formes et des juges désignent le meilleur."
    ],
    "toBuy": [
      "Jo et bokken",
      "Veste (keikogi) et pantalon (hakama)"
    ],
    "provided": [
      "Parquet du dojo",
      "Armes de prêt pour débuter"
    ],
    "bienfaits": [
      "Coordination",
      "Précision",
      "Concentration",
      "Posture"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation, tenue et deux armes en bois."
    },
    "niveaux": [
      "Ados et adultes.",
      "Pratique sans combat libre.",
      "Grades en kyu puis en dan."
    ],
    "progression": {
      "marches": [
        "Entraînements et stages.",
        "Compétitions régionales.",
        "Championnat de France de jodo.",
        "Championnats d'Europe."
      ],
      "aCote": [
        "Passages de grades, en kyu puis en dan."
      ]
    },
    "sources": [
      {
        "label": "France Judo : Comité national de kendo et disciplines rattachées (CNKDR)",
        "url": "https://www.ffjudo.com"
      },
      {
        "label": "Fédération internationale de kendo (FIK)",
        "url": "https://www.kendo-fik.org"
      }
    ]
  },
  "judo-jujitsu--jiu-jitsu-bresilien": {
    "jeu": [
      "Le combat se joue surtout au sol.",
      "On marque des points avec les positions : faire tomber, passer la garde, monter sur l'adversaire, prendre son dos.",
      "La soumission (clé ou étranglement) fait gagner tout de suite : l'adversaire tape pour abandonner.",
      "On combat en kimono (gi) ou sans (no-gi), en short et t-shirt moulant.",
      "Chez France Judo, les combats seniors durent 5 minutes."
    ],
    "toBuy": [
      "Kimono de jiu-jitsu brésilien",
      "Ceinture",
      "Rashguard et short pour le no-gi"
    ],
    "provided": [
      "Tatamis"
    ],
    "bienfaits": [
      "Force et gainage",
      "Souplesse",
      "Stratégie",
      "Endurance"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation et kimono, plus une tenue no-gi si ton club en fait."
    },
    "niveaux": [
      "Ados et adultes.",
      "Ceintures : blanche, bleue, violette, marron, noire.",
      "Compétitions par poids et par âge."
    ],
    "progression": {
      "marches": [
        "Compétitions de club.",
        "Tournois régionaux, qualificatifs.",
        "Championnats de France de jiu-jitsu brésilien (ne-waza).",
        "Équipe de France : compétitions internationales."
      ],
      "aCote": [
        "Coupe de France par équipes mixtes de clubs.",
        "Circuits de tournois hors fédération, très nombreux."
      ]
    },
    "sources": [
      {
        "label": "France Judo (FFJDA) : textes officiels 2025-2026",
        "url": "https://www.ffjudo.com"
      },
      {
        "label": "Ministère des Sports : contrat de délégation de la FFJDA 2026-2029",
        "url": "https://www.sports.gouv.fr/sites/default/files/2026-06/ff-judo-2026-2029-signe-6572.pdf"
      }
    ]
  },
  "judo-jujitsu--naginata": {
    "jeu": [
      "On combat avec une naginata, une arme longue terminée par une lame en bambou.",
      "Cibles : la tête, les poignets, le flanc, la gorge et les tibias (sune).",
      "On porte une armure proche de celle du kendo, avec des protège-tibias.",
      "Deux formes de pratique : le combat (shiai) et les formes codifiées à deux (engi).",
      "L'étiquette et le salut encadrent chaque échange."
    ],
    "toBuy": [
      "Naginata d'entraînement",
      "Veste (keikogi) et pantalon (hakama)",
      "Armure, plus tard"
    ],
    "provided": [
      "Parquet du dojo",
      "Armes de prêt pour débuter"
    ],
    "bienfaits": [
      "Coordination",
      "Posture",
      "Vitesse",
      "Concentration"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence, cotisation, arme et tenue au début. L'armure complète est un vrai budget."
    },
    "niveaux": [
      "Ados et adultes.",
      "Combat et formes à deux.",
      "Grades en kyu puis en dan."
    ],
    "progression": {
      "marches": [
        "Entraînements et stages.",
        "Compétitions régionales.",
        "Championnat de France de naginata.",
        "Championnats d'Europe et du monde."
      ],
      "aCote": [
        "Passages de grades, en kyu puis en dan."
      ]
    },
    "sources": [
      {
        "label": "France Judo : Comité national de kendo et disciplines rattachées (CNKDR)",
        "url": "https://www.ffjudo.com"
      }
    ]
  },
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
        "label": "FFR : dispositions spécifiques aux règles du jeu",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2019/08/REGLES-DU-JEU-DISPOSITIONS-SPECIFIQUES-FFR.pdf"
      },
      {
        "label": "World Rugby : règles du jeu",
        "url": "https://passport.world.rugby/"
      },
      {
        "label": "FFR : présentation des compétitions fédérales 2025-2026",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2025/07/2025-2026_presentation-de-competitions-federales.pdf"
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
        "label": "Ligue Nouvelle-Aquitaine FFR : règles du jeu à X",
        "url": "https://api.liguenouvelleaquitaine.ffr.fr/wp-content/uploads/2023/09/regles-a-x.pdf"
      },
      {
        "label": "World Rugby : règles du jeu",
        "url": "https://passport.world.rugby/"
      },
      {
        "label": "FFR : présentation des compétitions fédérales 2025-2026",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2025/07/2025-2026_presentation-de-competitions-federales.pdf"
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
        "label": "FFR : inscription au Circuit Sevens Accession 2026",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2026/01/inscription-circuit-sevens-accession-2026.pdf"
      },
      {
        "label": "World Rugby : règles du jeu",
        "url": "https://passport.world.rugby/"
      },
      {
        "label": "FFR : présentation des compétitions fédérales 2025-2026",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2025/07/2025-2026_presentation-de-competitions-federales.pdf"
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
        "label": "FFR : règles du jeu du rugby à 5",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2020/08/Règles-du-jeu-Rugby-à-5.pdf"
      },
      {
        "label": "FFR : cahier des charges des tournois d'accession de rugby à 5",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2022/03/cahier-des-charges-calendrier-annuel-et-tournois-daccession-rugby-a-5.pdf"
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
        "label": "FFR : rugby loisir avec plaquage, saison 2025-2026",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2025/09/rl-a-plaquer-maj-du-13-6-25.pdf"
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
        "label": "FFR : règles du jeu du rugby à 5 santé",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2019/11/R%C3%A8gles-du-jeu-Rugby-%C3%A0-5-Sant%C3%A9.pdf"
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
        "label": "FFR : règles du jeu du beach rugby",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2021/06/Re%CC%80gles-du-jeu-Beach-Rugby-FFR.pdf"
      },
      {
        "label": "FFR : tournois d'accession beach rugby 2025",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2025/04/cahier-des-charges-tournois-accession-beach-rugby-2025.pdf"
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
        "label": "FFR : statut du rugby d'entreprises (Titre VII)",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2022/07/rg-2022-23-titre-vii.pdf"
      },
      {
        "label": "FFR : règles du jeu du rugby à 5",
        "url": "https://api.www.ffr.fr/wp-content/uploads/2020/08/Règles-du-jeu-Rugby-à-5.pdf"
      }
    ]
  },
  "ski--ski-alpin": {
    "jeu": [
      "On apprend d'abord à enchaîner des virages propres et sûrs sur piste.",
      "Le slalom aligne des piquets rapprochés : virages courts et rapides.",
      "Le géant espace davantage les portes : virages plus amples, plus de vitesse.",
      "Le super-G et la descente sont les épreuves les plus rapides, réservées aux skieurs confirmés.",
      "En course, on part seul et le chrono décide, souvent en deux manches additionnées."
    ],
    "toBuy": [
      "Casque",
      "Masque de ski",
      "Gants et tenue chaude",
      "Skis, chaussures et bâtons (ou location)"
    ],
    "provided": [
      "Encadrement par les moniteurs et entraîneurs du club",
      "Piquets et matériel de traçage"
    ],
    "bienfaits": [
      "Équilibre et gainage",
      "Force des jambes",
      "Lecture du terrain",
      "Goût de l'effort au grand air"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence carte neige, cotisation au club, forfaits et déplacements en station : c'est le gros du budget. Le matériel peut se louer au début."
    },
    "niveaux": [
      "Enfants dès les premières années, puis catégories par âge (U8 à U21).",
      "Courses loisirs, dont les courses Esprit Racing pour les adultes.",
      "Disciplines techniques (slalom, géant) puis de vitesse (super-G, descente)."
    ],
    "progression": {
      "marches": [
        "Courses de club et courses régionales des comités.",
        "Courses nationales et championnats de France.",
        "Courses FIS et Coupe d'Europe.",
        "Coupe du monde, championnats du monde et Jeux olympiques."
      ],
      "aCote": [
        "Coupe de France Esprit Racing pour les skieurs loisirs."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--snowboard": {
    "jeu": [
      "Les deux pieds sont fixés sur la même planche, en travers.",
      "On apprend à virer en passant d'une carre à l'autre, puis à glisser sur tous les terrains.",
      "Freestyle : sauts, figures et glisses sur les modules du snowpark, notés par des juges.",
      "Snowboardcross : quatre à six riders s'élancent ensemble sur un parcours de bosses et de virages.",
      "Slalom parallèle : un duel entre deux riders sur deux tracés côte à côte."
    ],
    "toBuy": [
      "Casque",
      "Masque",
      "Gants et protège-poignets",
      "Planche et boots (ou location)"
    ],
    "provided": [
      "Encadrement par les entraîneurs du club",
      "Accès aux modules du snowpark de la station"
    ],
    "bienfaits": [
      "Équilibre",
      "Gainage",
      "Créativité",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence carte neige, cotisation au club, forfaits et déplacements en station : c'est le gros du budget."
    },
    "niveaux": [
      "Ados et adultes surtout, enfants dès qu'ils tiennent sur la planche.",
      "Pratique loisir ou compétition.",
      "Spécialités : freestyle, cross, alpin."
    ],
    "progression": {
      "marches": [
        "Contests et courses de club.",
        "Compétitions régionales.",
        "Coupes et championnats de France.",
        "Coupe d'Europe puis Coupe du monde.",
        "Championnats du monde et Jeux olympiques."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--ski-de-fond": {
    "jeu": [
      "On avance sur le plat et en montée grâce à la poussée des jambes et des bras.",
      "Classique : on glisse dans des traces creusées, en pas alternatif.",
      "Skating : on pousse sur le côté, comme un patineur ; c'est plus rapide.",
      "Les bâtons, longs, servent à propulser autant qu'à s'équilibrer.",
      "Courses en contre-la-montre, en départ groupé, en sprint ou en relais."
    ],
    "toBuy": [
      "Skis, chaussures et bâtons de fond (ou location)",
      "Tenue légère et respirante",
      "Gants fins"
    ],
    "provided": [
      "Encadrement par les entraîneurs du club",
      "Fartage conseillé par le club"
    ],
    "bienfaits": [
      "Endurance",
      "Tout le corps travaille",
      "Coordination",
      "Plein air au calme"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence carte neige, cotisation, redevance des pistes nordiques et matériel : bien moins cher que l'alpin."
    },
    "niveaux": [
      "Enfants dès qu'ils tiennent sur des skis, puis catégories par âge.",
      "Pratique loisir ou compétition.",
      "Courses populaires ouvertes à tous, jusqu'aux marathons."
    ],
    "progression": {
      "marches": [
        "Courses de club et courses régionales.",
        "Circuit national (Samse National Tour) et championnats de France.",
        "Coupe d'Europe (OPA) et courses FIS.",
        "Coupe du monde, championnats du monde et Jeux olympiques."
      ],
      "aCote": [
        "Marathon Ski Tour : les grandes courses populaires de longue distance."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--ski-de-randonnee": {
    "jeu": [
      "On monte avec des peaux de phoque collées sous les skis, talon libre.",
      "Dans les pentes raides, on monte en zigzag avec des conversions, des virages en épingle.",
      "Au sommet, on retire les peaux et on bloque le talon pour descendre.",
      "La descente se fait en neige naturelle, hors des pistes damées.",
      "Détecteur de victimes d'avalanche, pelle et sonde sont indispensables."
    ],
    "toBuy": [
      "Skis de randonnée avec fixations et peaux",
      "Chaussures de randonnée",
      "Détecteur de victimes d'avalanche, pelle et sonde",
      "Sac à dos"
    ],
    "provided": [
      "Sorties encadrées par des cadres formés",
      "Formation à la sécurité en montagne"
    ],
    "bienfaits": [
      "Endurance",
      "Force des jambes",
      "Connaissance de la montagne",
      "Gestion du risque"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence, cotisation et un matériel spécifique coûteux, surtout la sécurité avalanche. Pas de forfait à payer pour monter."
    },
    "niveaux": [
      "Ados et adultes déjà à l'aise à ski.",
      "Sorties du facile au très engagé.",
      "Compétitions de ski-alpinisme pour les plus sportifs."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Les compétitions de ski-alpinisme, discipline olympique depuis 2026, sont organisées en France par la FFME."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "FFME : ski-alpinisme",
        "url": "https://www.ffme.fr"
      }
    ]
  },
  "ski--biathlon": {
    "jeu": [
      "Le biathlon enchaîne des boucles de ski de fond, en skating, et des tirs.",
      "À chaque passage au pas de tir, on vise cinq cibles, couché ou debout.",
      "Chaque cible manquée coûte un tour dans l'anneau de pénalité, ou une minute selon l'épreuve.",
      "Chez les plus jeunes, on tire à 10 m à la carabine à air comprimé.",
      "Plus tard vient la carabine 22 long rifle, après une formation obligatoire."
    ],
    "toBuy": [
      "Skis, chaussures et bâtons de skating",
      "Tenue de ski de fond"
    ],
    "provided": [
      "Carabines et pas de tir du club",
      "Encadrement par des moniteurs formés au tir"
    ],
    "bienfaits": [
      "Endurance",
      "Concentration",
      "Maîtrise des émotions",
      "Gestion de l'effort"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence carte neige, cotisation et matériel de fond. Les carabines sont prêtées par le club au début."
    },
    "niveaux": [
      "Dès les U11 (9-10 ans), avec la carabine à air comprimé.",
      "Catégories par âge, de U11 à seniors.",
      "Compétitions d'hiver et d'été (en rollerski ou en course à pied)."
    ],
    "progression": {
      "marches": [
        "Courses régionales.",
        "Biathlon National Tour.",
        "Championnats de France (U17 à seniors).",
        "IBU Cup puis Coupe du monde.",
        "Championnats du monde et Jeux olympiques."
      ],
      "aCote": [
        "Biathlon Summer Tour : les compétitions d'été."
      ]
    },
    "sources": [
      {
        "label": "FFS : règlements biathlon",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Union internationale de biathlon (IBU)",
        "url": "https://www.biathlonworld.com"
      }
    ]
  },
  "ski--rollerski": {
    "jeu": [
      "Le rollerski reproduit les gestes du ski de fond sur l'asphalte.",
      "On pratique en classique ou en skating, comme sur la neige.",
      "Les bâtons ont une pointe en carbure pour accrocher le bitume.",
      "Le casque est indispensable ; gants et protections sont conseillés.",
      "On roule sur des routes calmes, des voies vertes ou des pistes dédiées."
    ],
    "toBuy": [
      "Rollerskis classique ou skating",
      "Bâtons avec pointes pour l'asphalte",
      "Casque",
      "Gants et lunettes"
    ],
    "provided": [
      "Encadrement par les entraîneurs du club",
      "Accès aux pistes de rollerski"
    ],
    "bienfaits": [
      "Endurance",
      "Coordination",
      "Entretien de la technique toute l'année",
      "Plein air"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation et une paire de rollerskis avec casque et bâtons adaptés."
    },
    "niveaux": [
      "Surtout les fondeurs et biathlètes, ados et adultes.",
      "Pratique d'entraînement ou de compétition.",
      "Formats variés : sprint, poursuite, épreuves par équipes."
    ],
    "progression": {
      "marches": [
        "Courses de club et régionales.",
        "Compétitions nationales de rollerski et championnats de France de ski de fond d'été.",
        "Coupe du monde de rollerski."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--ski-freestyle": {
    "jeu": [
      "Bosses : descente rapide dans un champ de bosses, avec deux sauts.",
      "Slopestyle : un parcours de modules (sauts, rails) où l'on enchaîne des figures.",
      "Big air et halfpipe : sauts et figures notés par des juges.",
      "Skicross : quatre skieurs s'élancent ensemble sur un parcours de bosses et de virages relevés.",
      "On apprend les sauts et les rotations pas à pas, souvent sur trampoline et sur des bosses d'entraînement."
    ],
    "toBuy": [
      "Casque",
      "Masque",
      "Protection dorsale conseillée",
      "Skis twin-tip pour le park (ou location)"
    ],
    "provided": [
      "Entraîneurs du club",
      "Accès aux modules et aux bosses d'entraînement"
    ],
    "bienfaits": [
      "Équilibre et gainage",
      "Explosivité",
      "Créativité",
      "Confiance en soi"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence carte neige, cotisation au club, forfaits et déplacements en station : c'est le gros du budget."
    },
    "niveaux": [
      "Enfants dès qu'ils skient bien, ados et adultes.",
      "Spécialités : bosses, park (slopestyle, big air, halfpipe), skicross.",
      "Pratique loisir ou compétition."
    ],
    "progression": {
      "marches": [
        "Contests et courses de club.",
        "Compétitions régionales.",
        "Coupes et championnats de France.",
        "Coupe d'Europe puis Coupe du monde.",
        "Championnats du monde et Jeux olympiques."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--telemark": {
    "jeu": [
      "En télémark, seule la pointe de la chaussure est fixée : le talon reste libre.",
      "Pour tourner, on fléchit le genou arrière vers le sol, dans une position très reconnaissable.",
      "Le pied avant change à chaque virage.",
      "On pratique sur piste, hors piste ou en randonnée.",
      "En course, le parcours ajoute un saut et un grand virage relevé aux portes de géant."
    ],
    "toBuy": [
      "Fixations et chaussures de télémark",
      "Casque et masque",
      "Skis (ou location)"
    ],
    "provided": [
      "Encadrement par les moniteurs du club"
    ],
    "bienfaits": [
      "Force des jambes",
      "Équilibre",
      "Souplesse",
      "Élégance du geste"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence carte neige, cotisation au club, forfaits et déplacements en station : c'est le gros du budget. Le matériel de télémark se trouve moins facilement en location."
    },
    "niveaux": [
      "Skieurs déjà à l'aise en alpin.",
      "Ados et adultes.",
      "Pratique loisir ou compétition."
    ],
    "progression": {
      "marches": [
        "Courses de club.",
        "Coupes et championnats de France.",
        "Coupe du monde et championnats du monde de télémark."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--randonnee-nordique": {
    "jeu": [
      "On se balade sur la neige avec des skis de fond plus larges, souvent à écailles pour monter sans glisser.",
      "On sort des pistes tracées, en forêt ou sur les plateaux.",
      "Sorties à la journée ou en itinérance sur plusieurs jours.",
      "On apprend à lire le terrain, la météo et la carte.",
      "Le sac à dos contient de quoi boire, manger et se couvrir."
    ],
    "toBuy": [
      "Skis de randonnée nordique et chaussures",
      "Bâtons",
      "Sac à dos",
      "Vêtements chauds en couches"
    ],
    "provided": [
      "Sorties encadrées par le club",
      "Itinéraires préparés"
    ],
    "bienfaits": [
      "Endurance douce",
      "Orientation",
      "Plein air au calme",
      "Convivialité"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation et matériel (ou location). Pas de forfait de remontées."
    },
    "niveaux": [
      "Ados, adultes et seniors.",
      "Débutants bienvenus sur les itinéraires faciles.",
      "Itinérance pour les plus expérimentés."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Pas de compétition : on progresse vers des itinéraires plus longs et plus sauvages."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      }
    ]
  },
  "ski--ski-sur-herbe": {
    "jeu": [
      "On skie sur des pentes herbeuses avec des skis courts montés sur chenilles ou sur roulettes.",
      "Les disciplines reprennent celles de l'alpin : slalom, géant, super-G.",
      "Les skis à chenilles vont vite : la technique de virage doit être précise.",
      "Casque et protections sont indispensables, car l'herbe ne pardonne pas les chutes.",
      "C'est une pratique d'été, souvent en complément du ski alpin."
    ],
    "toBuy": [
      "Casque",
      "Protections (genoux, coudes, dos)",
      "Gants",
      "Skis à chenilles (souvent prêtés par le club)"
    ],
    "provided": [
      "Skis à chenilles de prêt",
      "Piquets de slalom"
    ],
    "bienfaits": [
      "Force des jambes",
      "Équilibre",
      "Réflexes",
      "Technique de virage"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation et protections. Les skis à chenilles sont souvent prêtés par le club."
    },
    "niveaux": [
      "Ados et adultes déjà skieurs.",
      "Pratique d'été, sur des pentes aménagées.",
      "Pratique loisir ou compétition."
    ],
    "progression": {
      "marches": [
        "Courses de club.",
        "Compétitions nationales.",
        "Coupe du monde de ski sur herbe."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--saut-a-ski": {
    "jeu": [
      "Le sauteur prend de la vitesse sur la piste d'élan.",
      "Il décolle au bout de la table, en se projetant vers l'avant.",
      "En vol, il ouvre ses skis en V et reste penché sur eux pour planer.",
      "Il se réceptionne en position de télémark, un pied devant l'autre.",
      "La note combine la distance et le style ; le point K sert de repère de distance."
    ],
    "toBuy": [
      "Combinaison de saut",
      "Casque",
      "Skis et chaussures de saut (souvent prêtés)"
    ],
    "provided": [
      "Tremplins du club, du plus petit au plus grand",
      "Matériel de saut de prêt pour débuter"
    ],
    "bienfaits": [
      "Courage",
      "Gainage",
      "Concentration",
      "Maîtrise de son corps"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence et cotisation. Le matériel spécifique est en général prêté au début."
    },
    "niveaux": [
      "Enfants, sur de petits tremplins d'abord.",
      "Progression tremplin par tremplin.",
      "Peu de clubs en France : il faut un tremplin à proximité."
    ],
    "progression": {
      "marches": [
        "Concours de club sur petits tremplins.",
        "Compétitions régionales et nationales.",
        "Coupe continentale.",
        "Coupe du monde, championnats du monde et Jeux olympiques."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--combine-nordique": {
    "jeu": [
      "Le combiné nordique enchaîne un saut à ski et une course de ski de fond.",
      "Le saut vient en premier.",
      "Les points du saut sont convertis en secondes d'écart pour la course.",
      "Le meilleur sauteur part en tête, les autres partent en décalé derrière lui.",
      "Le premier à franchir la ligne d'arrivée gagne."
    ],
    "toBuy": [
      "Matériel de fond (skating)",
      "Combinaison et casque de saut"
    ],
    "provided": [
      "Tremplins du club",
      "Matériel de saut de prêt pour débuter"
    ],
    "bienfaits": [
      "Endurance",
      "Courage",
      "Polyvalence",
      "Maîtrise de soi"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation et matériel de fond ; le matériel de saut est souvent prêté au début."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Il faut aimer à la fois sauter et courir.",
      "Peu de clubs en France : il faut un tremplin à proximité."
    ],
    "progression": {
      "marches": [
        "Compétitions de club et régionales.",
        "Compétitions nationales.",
        "Coupe continentale.",
        "Coupe du monde, championnats du monde et Jeux olympiques."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--ski-de-vitesse": {
    "jeu": [
      "On descend une pente très raide, tout droit, sans virage.",
      "Le skieur se ramasse en position d'œuf pour fendre l'air.",
      "La vitesse est mesurée sur une zone chronométrée, au bas de la partie raide.",
      "Après la mesure, une longue zone plus plate sert à freiner.",
      "Combinaison, casque et skis sont pensés pour l'aérodynamisme."
    ],
    "toBuy": [
      "Casque",
      "Combinaison de course",
      "Protection dorsale"
    ],
    "provided": [
      "Encadrement par le club",
      "Pistes et chronométrage des courses"
    ],
    "bienfaits": [
      "Gainage",
      "Courage",
      "Concentration",
      "Maîtrise de soi"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence carte neige, cotisation, forfaits et un équipement spécifique qui monte en gamme avec la vitesse."
    },
    "niveaux": [
      "Bons skieurs alpins uniquement.",
      "Catégories jeunes et adultes.",
      "On monte en vitesse course après course."
    ],
    "progression": {
      "marches": [
        "Courses de promotion.",
        "Coupe de France.",
        "Championnats de France.",
        "Courses FIS et Coupe du monde."
      ]
    },
    "sources": [
      {
        "label": "FFS : règlement du ski de vitesse",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--biathlon-running": {
    "jeu": [
      "On remplace le ski par la course à pied, sur des boucles courtes.",
      "Entre deux boucles, on passe au pas de tir.",
      "On tire à la carabine laser ou optique, ou à air comprimé selon les épreuves.",
      "On vise cinq cibles, couché ou debout.",
      "Chaque cible manquée se paie d'une boucle de pénalité."
    ],
    "toBuy": [
      "Chaussures de running",
      "Tenue de course"
    ],
    "provided": [
      "Carabines laser et cibles",
      "Encadrement par le club"
    ],
    "bienfaits": [
      "Endurance",
      "Concentration",
      "Gestion du souffle",
      "Plaisir du défi"
    ],
    "budget": {
      "niveau": 1,
      "texte": "Licence et cotisation. Les carabines sont fournies par le club."
    },
    "niveaux": [
      "Enfants, ados et adultes.",
      "Catégories d'âge identiques à celles du biathlon.",
      "Pratique loisir ou compétition, toute l'année."
    ],
    "progression": {
      "marches": [
        "Animations et courses de club.",
        "Courses régionales et nationales."
      ]
    },
    "sources": [
      {
        "label": "FFS : règlement du biathlon running",
        "url": "https://ffs.fr/reglements/"
      }
    ]
  },
  "ski--hors-piste-freeride": {
    "jeu": [
      "On skie hors des pistes balisées, en poudreuse ou en terrain varié.",
      "Avant de s'engager, on observe la pente et on évalue le risque d'avalanche.",
      "Chacun porte un détecteur de victimes d'avalanche, une pelle et une sonde, et sait s'en servir.",
      "Dans les pentes, on descend un par un, en se regroupant à l'abri.",
      "Les sorties sont encadrées par des professionnels ou des cadres formés."
    ],
    "toBuy": [
      "Détecteur de victimes d'avalanche, pelle et sonde",
      "Casque",
      "Sac à dos",
      "Skis larges (ou location)"
    ],
    "provided": [
      "Encadrement",
      "Formation à la neige et aux avalanches (nivologie)"
    ],
    "bienfaits": [
      "Technique en toutes neiges",
      "Lecture du terrain",
      "Gestion du risque",
      "Sensations"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence carte neige, cotisation au club, forfaits et déplacements en station : c'est le gros du budget. Le matériel de sécurité avalanche s'ajoute."
    },
    "niveaux": [
      "Skieurs confirmés, ados et adultes.",
      "Formation progressive à la sécurité.",
      "Compétitions notées par des juges pour les meilleurs."
    ],
    "progression": {
      "marches": [
        "Sorties encadrées en club.",
        "Compétitions de freeride régionales et juniors.",
        "Freeride World Tour pour l'élite."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      },
      {
        "label": "Fédération internationale de ski (FIS)",
        "url": "https://www.fis-ski.com"
      }
    ]
  },
  "ski--ski-forme": {
    "jeu": [
      "Des sorties en petits groupes de même niveau.",
      "Le moniteur du club donne des exercices techniques pour progresser.",
      "Échauffement et conseils de préparation physique.",
      "On skie à son rythme, avec des pauses pour récupérer.",
      "Pas de chrono ni de classement."
    ],
    "toBuy": [
      "Casque",
      "Masque",
      "Tenue chaude",
      "Skis (ou location)"
    ],
    "provided": [
      "Encadrement par les moniteurs du club"
    ],
    "bienfaits": [
      "Technique",
      "Condition physique",
      "Plaisir de skier",
      "Convivialité"
    ],
    "budget": {
      "niveau": 3,
      "texte": "Licence carte neige, cotisation au club, forfaits et déplacements en station : c'est le gros du budget."
    },
    "niveaux": [
      "Adultes de tous niveaux.",
      "Groupes formés selon le niveau.",
      "Idéal pour progresser sans compétition."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "On progresse de groupe en groupe, vers des pistes plus difficiles."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      }
    ]
  },
  "ski--ski-sante": {
    "jeu": [
      "Des séances adaptées sur pistes faciles ou en ski de fond.",
      "L'encadrement est assuré par des éducateurs formés au sport santé.",
      "L'intensité est réglée sur chaque participant.",
      "Pauses régulières pour récupérer.",
      "L'objectif : bouger en sécurité et retrouver le plaisir de la glisse."
    ],
    "toBuy": [
      "Tenue chaude",
      "Casque",
      "Skis (ou location)"
    ],
    "provided": [
      "Encadrement formé au sport santé",
      "Matériel adapté selon les clubs"
    ],
    "bienfaits": [
      "Équilibre",
      "Souffle",
      "Bien-être",
      "Lien social"
    ],
    "budget": {
      "niveau": 2,
      "texte": "Licence, cotisation et accès aux pistes. Le ski de fond coûte moins cher que l'alpin."
    },
    "niveaux": [
      "Adultes et seniors, y compris avec une maladie chronique, sur avis médical.",
      "Pratique douce et encadrée.",
      "Débutants bienvenus."
    ],
    "progression": {
      "marches": [],
      "libre": true,
      "aCote": [
        "Pas de compétition : on progresse à son rythme."
      ]
    },
    "sources": [
      {
        "label": "Fédération française de ski : règlements des compétitions",
        "url": "https://ffs.fr/reglements/"
      }
    ]
  },
};
