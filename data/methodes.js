/* ==========================================================================
   MÉTHODES & FRAMEWORKS (section de la page Ressources + une page par fiche)

   Les notions citées par les talents qui ne sont pas des outils.
   Chaque fiche génère /ressources/methodes/[slug]/ et une carte dans Ressources.

   type        "framework", "méthode" ou "principe"
   definition  deux phrases, compréhensibles hors contexte (reprises par Google et les IA)
   exemple     cas d'école rédigé par NextGen, jamais attribué à un talent : « cas » = blocs titrés, « suite » = encadré final
   motifs      mots exacts des interviews : la première occurrence devient un lien vers la fiche
   outil       nom utilisé dans les « outils » d'un talent (la notion quitte alors la liste des outils)
   sources     références de vérification, pour nous : elles ne sont pas affichées sur le site
   citePar     talents qui citent la notion. Les extraits sont repris mot pour mot : le build avertit sinon.
   ========================================================================== */

window.METHODES = {
  nom: "Méthodes & frameworks",
  fiches: [
    {
      slug: "rice",
      nom: "RICE",
      titre: "La méthode de priorisation RICE",
      titreSeo: "Méthode RICE : définition, calcul et exemple CRO",
      type: "framework",
      maj: "2026-12-28",
      resume: "Classer ses tests selon leur portée, leur impact, la confiance et l'effort.",
      definition: "RICE est un framework de priorisation qui note chaque idée selon quatre critères : Reach (portée), Impact, Confidence (confiance) et Effort. Le score s'obtient en multipliant les trois premiers, puis en divisant par l'effort : plus il est élevé, plus l'idée promet d'impact pour le temps investi.",
      formule: "Score RICE = (Reach × Impact × Confidence) ÷ Effort",
      origine: "RICE a été mis au point par l'équipe produit d'Intercom et présenté par Sean McBride sur le blog de l'entreprise. Pensé pour des projets produit, il s'applique aussi à une backlog de tests.",
      utilite: [
        "Une backlog d'A/B tests se remplit vite, et chaque équipe pense que son idée passe en premier. RICE pose les mêmes questions à toutes les idées et rend l'arbitrage discutable, chiffres à l'appui.",
        "Le score reste une estimation. Une dépendance technique ou une obligation légale peut justifier de faire passer une idée moins bien notée."
      ],
      pointsTitre: "Les quatre critères",
      points: [
        { titre: "Reach (portée)", texte: "Combien de personnes seront touchées sur une période donnée, par exemple un trimestre." },
        { titre: "Impact", texte: "L'effet attendu sur chaque personne, noté de 0,25 (minime) à 3 (massif)." },
        { titre: "Confidence (confiance)", texte: "La solidité des preuves : 100 % (élevée), 80 % (moyenne) ou 50 % (faible)." },
        { titre: "Effort", texte: "Le temps de travail nécessaire, toutes équipes confondues, en mois-personne." }
      ],
      exemple: {
        titre: "Deux tests en concurrence sur un site e-commerce",
        cas: [
          { titre: "Test A : afficher les délais de livraison sur la fiche produit", texte: "40 000 visiteurs par trimestre, impact 1, confiance 80 %, effort 0,5 mois.", score: "Score : 64 000" },
          { titre: "Test B : refondre le checkout", texte: "12 000 visiteurs par trimestre, impact 2, confiance 50 %, effort 3 mois.", score: "Score : 4 000" }
        ],
        suite: { titre: "Résultat", texte: "Le test A passe devant. Le test B n'est pas abandonné : une analyse du tunnel peut augmenter la confiance, et un découpage en étapes peut réduire l'effort." }
      },
      motifs: ["matrice de priorisation (RICE)"],
      outil: "RICE",
      citePar: [
        { slug: "enora-guillemot", extraits: ["J'utilise une matrice de priorisation (RICE). Chaque test est évalué sur plusieurs critères : reach, impact, confidence et effort (dev & design). On voit tout de suite quels tests ont le plus de potentiel."] }
      ],
      sources: [
        { titre: "RICE: Simple prioritization for product managers", auteur: "Sean McBride, Intercom", url: "https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/" }
      ]
    },
    {
      slug: "ice",
      nom: "ICE",
      titre: "La méthode de priorisation ICE",
      titreSeo: "Méthode ICE : définition, calcul et exemple CRO",
      type: "framework",
      maj: "2026-12-28",
      resume: "Trier vite ses idées de tests selon l'impact, la confiance et la facilité.",
      definition: "ICE est un framework de priorisation qui note chaque idée de 1 à 10 selon trois critères : Impact, Confidence (confiance) et Ease (facilité). Les trois notes sont multipliées : plus le score est élevé, plus l'idée mérite d'être testée tôt.",
      formule: "Score ICE = Impact × Confidence × Ease",
      origine: "La méthode a été popularisée par Sean Ellis, à qui l'on doit aussi le terme « growth hacking ».",
      utilite: [
        "ICE sert à trier rapidement une longue liste d'idées, sans calculer le trafic concerné par chacune. C'est sa différence avec RICE, qui ajoute la portée (Reach) et divise par l'effort.",
        "Les notes restent subjectives : deux personnes peuvent évaluer la même idée très différemment. Mieux vaut définir ensemble ce que vaut un 3 ou un 8, et appuyer la confiance sur des données."
      ],
      pointsTitre: "Les trois critères",
      points: [
        { titre: "Impact", texte: "L'effet attendu sur l'indicateur visé, si l'idée fonctionne." },
        { titre: "Confidence (confiance)", texte: "À quel point on est sûr d'obtenir cet effet, preuves à l'appui." },
        { titre: "Ease (facilité)", texte: "La simplicité de mise en place : plus c'est simple, plus la note est haute." }
      ],
      exemple: {
        titre: "Deux idées pour la version mobile d'un site",
        cas: [
          { titre: "Idée A : garder le bouton d'ajout au panier visible au défilement", texte: "Impact 5, confiance 6, facilité 9.", score: "Score : 270" },
          { titre: "Idée B : repenser tout le menu", texte: "Impact 8, confiance 5, facilité 3.", score: "Score : 120" }
        ],
        suite: { titre: "Résultat", texte: "L'idée A passe en premier. L'idée B a plus d'impact potentiel : on peut la garder pour plus tard et renforcer la confiance avec des tests utilisateurs." }
      },
      motifs: ["méthode type ICE"],
      citePar: [
        { slug: "salome-klein", extraits: ["Pour éviter les choix à l'affect, je m'appuie sur une méthode type ICE et un protocole simple : croiser systématiquement data quantitative et qualitative avant de valider une hypothèse."] }
      ],
      sources: [
        { titre: "ICE Scoring Model", auteur: "ProductPlan", url: "https://www.productplan.com/glossary/ice-scoring-model" }
      ]
    },
    {
      slug: "pie",
      nom: "PIE",
      titre: "La matrice de priorisation PIE",
      titreSeo: "Matrice PIE : définition, calcul et exemple CRO",
      type: "framework",
      maj: "2026-12-28",
      resume: "Choisir où tester en premier selon le potentiel, l'importance et la facilité.",
      definition: "La matrice PIE est un framework de priorisation qui note chaque page ou idée de test de 1 à 10 selon trois critères : Potential (potentiel), Importance et Ease (facilité). Le score est la moyenne des trois notes : il indique par où commencer ses optimisations.",
      formule: "Score PIE = (Potential + Importance + Ease) ÷ 3",
      origine: "Elle a été créée par Chris Goward chez WiderFunnel, comme la méthode LIFT.",
      utilite: [
        "PIE est utile au début d'un programme de tests, quand il faut choisir sur quelles pages concentrer ses efforts. L'importance tient compte du trafic et de sa valeur, ce qui évite d'optimiser une page que presque personne ne voit.",
        "Le potentiel est le critère le plus délicat à noter. Il gagne à s'appuyer sur la data, les retours clients et un audit de la page plutôt que sur une impression."
      ],
      pointsTitre: "Les trois critères",
      points: [
        { titre: "Potential (potentiel)", texte: "La marge d'amélioration de la page ou de l'élément." },
        { titre: "Importance", texte: "Le volume de trafic concerné et sa valeur pour l'entreprise." },
        { titre: "Ease (facilité)", texte: "La simplicité du test, côté technique comme côté organisation." }
      ],
      exemple: {
        titre: "Fiche produit ou page FAQ ?",
        cas: [
          { titre: "Fiche produit", texte: "Potentiel 7, importance 9, facilité 5.", score: "Score : 7" },
          { titre: "Page FAQ", texte: "Potentiel 8, importance 2, facilité 8.", score: "Score : 6" }
        ],
        suite: { titre: "Résultat", texte: "La FAQ est plus facile à améliorer, mais peu de visiteurs la consultent avant d'acheter. La fiche produit passe en premier." }
      },
      motifs: ["matrice PIE"],
      outil: "PIE",
      citePar: [
        { slug: "fahd-gueddi", extraits: ["Côté méthodologie, je garderais la matrice PIE pour prioriser les optimisations."] }
      ],
      sources: [
        { titre: "PIE framework", auteur: "Growth Method", url: "https://growthmethod.com/pie-framework/" }
      ]
    },
    {
      slug: "lift",
      nom: "Méthode LIFT",
      titre: "La méthode LIFT",
      titreSeo: "Méthode LIFT : définition et 6 facteurs de conversion",
      type: "méthode",
      maj: "2026-12-28",
      resume: "Passer une page au crible de six facteurs qui aident ou freinent la conversion.",
      definition: "La méthode LIFT (ou modèle LIFT) analyse une page à travers six facteurs de conversion : proposition de valeur, pertinence, clarté, urgence, anxiété et distraction. La proposition de valeur fixe le potentiel de la page ; la pertinence, la clarté et l'urgence l'augmentent, tandis que l'anxiété et la distraction le réduisent.",
      origine: "Le modèle LIFT a été présenté en 2009 par Chris Goward, fondateur de l'agence d'optimisation WiderFunnel.",
      utilite: [
        "LIFT donne une grille de lecture commune pour un audit de page. Au lieu de lister des avis, on rattache chaque problème repéré à un facteur, puis on le transforme en hypothèse de test.",
        "La grille aide à formuler des hypothèses, pas à les valider : il faut ensuite la data et le test pour trancher."
      ],
      pointsTitre: "Les six facteurs",
      points: [
        { titre: "Proposition de valeur", texte: "Ce que le visiteur gagne, comparé à ce que cela lui coûte. C'est le cœur du modèle." },
        { titre: "Pertinence", texte: "La page correspond-elle à ce que le visiteur attendait en cliquant ?" },
        { titre: "Clarté", texte: "L'offre et l'action attendue se comprennent-elles tout de suite ?" },
        { titre: "Urgence", texte: "Y a-t-il une raison d'agir maintenant plutôt que plus tard ?" },
        { titre: "Anxiété (frein)", texte: "Qu'est-ce qui peut faire douter : paiement, retours, manque de confiance ?" },
        { titre: "Distraction (frein)", texte: "Quels éléments détournent de l'action principale ?" }
      ],
      exemple: {
        titre: "Une page d'atterrissage pour une publicité « -20 % sur les sneakers »",
        cas: [
          { titre: "Pertinence", texte: "La page n'affiche pas la promotion annoncée." },
          { titre: "Anxiété", texte: "Les conditions de retour sont introuvables." },
          { titre: "Distraction", texte: "Un carrousel met en avant une autre collection." }
        ],
        suite: { titre: "Hypothèse à tester", texte: "Si la promotion est rappelée en haut de page et les retours gratuits affichés près du bouton, davantage de visiteurs ajouteront une paire au panier, car ils retrouvent l'offre et hésitent moins." }
      },
      motifs: ["méthode LIFT"],
      citePar: [
        { slug: "fahd-gueddi", extraits: ["Je m'appuie notamment sur des articles scientifiques, des principes d'ergonomie et de psychologie cognitive comme les lois de Gestalt, les principes de Bastien et Scapin, ainsi que la méthode LIFT.", "Ces méthodes me permettent de structurer mes réflexions, de construire des hypothèses solides et de mieux justifier mes recommandations auprès des équipes."] }
      ],
      sources: [
        { titre: "The LIFT Model", auteur: "Conversion", url: "https://www.conversion.com/framework/the-lift-model/" }
      ]
    },
    {
      slug: "lois-de-gestalt",
      nom: "Lois de la Gestalt",
      titre: "Les lois de la Gestalt",
      titreSeo: "Lois de la Gestalt : définition et exemples en UX",
      type: "principe",
      maj: "2026-12-28",
      resume: "Comprendre comment l'œil regroupe les éléments d'une page.",
      definition: "Les lois de la Gestalt décrivent la façon dont nous regroupons spontanément des éléments visuels en ensembles cohérents, selon leur proximité, leur ressemblance ou leur alignement. En UX, elles aident à organiser une interface pour que sa structure se comprenne d'un coup d'œil.",
      origine: "Elles viennent de la psychologie de la forme (« Gestalt » signifie « forme » en allemand), développée au début du XXe siècle par Max Wertheimer, Kurt Koffka et Wolfgang Köhler.",
      utilite: [
        "Un visiteur parcourt une page avant de la lire. Si le prix, la livraison et le bouton d'achat semblent appartenir à des blocs différents, il doit faire l'effort de les relier.",
        "Ces lois aident à expliquer pourquoi une page paraît confuse, et à proposer une correction de mise en page argumentée plutôt qu'une préférence esthétique."
      ],
      pointsTitre: "Les principes les plus utiles en interface",
      points: [
        { titre: "Proximité", texte: "Des éléments proches sont perçus comme liés." },
        { titre: "Similarité", texte: "Des éléments de même forme, taille ou couleur semblent avoir la même fonction." },
        { titre: "Région commune", texte: "Des éléments placés dans un même cadre forment un groupe." },
        { titre: "Continuité", texte: "L'œil suit naturellement une ligne ou un alignement." },
        { titre: "Clôture", texte: "Nous complétons mentalement une forme incomplète." },
        { titre: "Figure et fond", texte: "Nous distinguons un élément principal de son arrière-plan." }
      ],
      exemple: {
        titre: "Un formulaire de livraison de douze champs",
        cas: [
          { titre: "Avant : un seul bloc", texte: "Les douze champs se suivent sans séparation et paraissent longs à remplir." },
          { titre: "Après : trois groupes espacés", texte: "Coordonnées, adresse, mode de livraison : ils se lisent comme trois petites étapes." }
        ],
        suite: { titre: "Ce qui a changé", texte: "Le nombre de champs est le même : seule la proximité a été utilisée. C'est une hypothèse simple à tester sur un checkout." }
      },
      motifs: ["lois de Gestalt"],
      citePar: [
        { slug: "fahd-gueddi", extraits: ["Je m'appuie notamment sur des articles scientifiques, des principes d'ergonomie et de psychologie cognitive comme les lois de Gestalt, les principes de Bastien et Scapin, ainsi que la méthode LIFT.", "Ces méthodes me permettent de structurer mes réflexions, de construire des hypothèses solides et de mieux justifier mes recommandations auprès des équipes."] }
      ],
      sources: [
        { titre: "Proximity Principle in Visual Design", auteur: "Nielsen Norman Group", url: "https://www.nngroup.com/articles/gestalt-proximity/" },
        { titre: "The Gestalt Principles", auteur: "Interaction Design Foundation", url: "https://ixdf.org/literature/topics/gestalt-principles" }
      ]
    },
    {
      slug: "criteres-bastien-scapin",
      nom: "Critères de Bastien et Scapin",
      titre: "Les critères de Bastien et Scapin",
      titreSeo: "Critères de Bastien et Scapin : définition et exemple",
      type: "principe",
      maj: "2026-12-28",
      resume: "Évaluer l'ergonomie d'une interface avec huit critères.",
      definition: "Les critères de Bastien et Scapin sont une grille de huit critères ergonomiques qui sert à évaluer la qualité d'une interface. Ils permettent de repérer ce qui gêne l'utilisateur, du manque de guidage à la mauvaise gestion des erreurs, sans attendre un test utilisateur.",
      origine: "Ils ont été établis par les chercheurs Christian Bastien et Dominique Scapin et publiés en 1993 dans un rapport de l'Inria, l'institut français de recherche en informatique.",
      utilite: [
        "En audit UX, la grille évite d'oublier un sujet et donne un vocabulaire précis pour décrire un point de friction. Dire « il manque un feedback immédiat » est plus facile à corriger que « ce n'est pas clair ».",
        "Elle complète l'analyse de données : la data montre où les visiteurs abandonnent, les critères aident à formuler pourquoi."
      ],
      pointsTitre: "Les huit critères",
      points: [
        { titre: "Guidage", texte: "Orienter l'utilisateur et lui montrer l'effet de ses actions." },
        { titre: "Charge de travail", texte: "Limiter ce qu'il doit lire, retenir et saisir." },
        { titre: "Contrôle explicite", texte: "Le laisser décider et garder la main sur ce qui se passe." },
        { titre: "Adaptabilité", texte: "S'ajuster au contexte, aux besoins et au niveau d'expérience." },
        { titre: "Gestion des erreurs", texte: "Les éviter, les expliquer et aider à les corriger." },
        { titre: "Homogénéité et cohérence", texte: "Garder les mêmes choix de conception dans les mêmes contextes." },
        { titre: "Signifiance des codes", texte: "Utiliser des mots, icônes et abréviations qui correspondent à ce qu'ils désignent." },
        { titre: "Compatibilité", texte: "S'accorder avec les habitudes et les tâches de l'utilisateur." }
      ],
      exemple: {
        titre: "Un code promo refusé dans le panier",
        intro: "Le site affiche « Erreur » en haut de page et vide le champ. Trois critères sont en cause.",
        cas: [
          { titre: "Gestion des erreurs", texte: "La raison du refus n'est pas donnée." },
          { titre: "Guidage", texte: "Le message est loin du champ concerné." },
          { titre: "Charge de travail", texte: "Il faut ressaisir le code." }
        ],
        suite: { titre: "Correction à tester", texte: "Garder le code saisi et afficher juste en dessous « Ce code a expiré » ou « Valable à partir de 50 € d'achat »." }
      },
      motifs: ["principes de Bastien et Scapin"],
      citePar: [
        { slug: "fahd-gueddi", extraits: ["Je m'appuie notamment sur des articles scientifiques, des principes d'ergonomie et de psychologie cognitive comme les lois de Gestalt, les principes de Bastien et Scapin, ainsi que la méthode LIFT.", "Ces méthodes me permettent de structurer mes réflexions, de construire des hypothèses solides et de mieux justifier mes recommandations auprès des équipes."] }
      ],
      sources: [
        { titre: "Critères ergonomiques pour l'évaluation d'interfaces utilisateurs (rapport RT-0156, 1993)", auteur: "Christian Bastien et Dominique Scapin, Inria", url: "https://inria.hal.science/inria-00070012v1" }
      ]
    }
  ]
};
