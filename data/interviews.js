/* ==========================================================================
   TALENTS — le seul fichier à modifier pour ajouter un profil.
   Un objet = une personne (et son interview). Tout le site se met à jour
   automatiquement : accueil, Talents à la une, page Talents, recherche, filtres,
   fiche, Talents similaires, toolbox de la Promo, mur des mots, sitemap, llms.txt.

   ► POUR AJOUTER UN PROFIL
     1. Copiez le MODÈLE ci-dessous (de { à },) et collez-le dans la liste.
     2. Remplissez les champs. "" ou [] = champ vide : rien ne s'affiche.
     3. Déposez le portrait dans images/interviews/[slug].webp (ou .jpg).
     4. Lancez  node build.js  (ou poussez sur GitHub).

   ► RÈGLE ÉDITORIALE : ne rien inventer. Chaque citation, outil, usage,
     méthode ou opinion doit venir de l'interview. Les synthèses rédigées
     par NextGen sont marquées  synthese: true  et signalées comme telles.

   ► MODÈLE (à copier)

  {
    slug: "prenom-nom",              // OBLIGATOIRE · unique, minuscules, tirets. URL : /talents/prenom-nom/
    nom: "Prénom Nom",               // OBLIGATOIRE
    poste: "CRO Analyst",            // OBLIGATOIRE
    entreprise: "Entreprise",        // OBLIGATOIRE, sauf si entrepriseMasquee: true
    entrepriseMasquee: false,        // true = le talent ne nomme pas son employeur actuel : entreprise = libellé générique (ex. "Maison de Haute Joaillerie") ou "", jamais dans le défilé ni en donnée structurée
    typeProfil: "annonceur",         // "annonceur" ou "agence"
    metier: "cro",                   // facultatif · page Premier job : "cro" · "analytics" · "ux" · "ecommerce"
    secteur: "Retail sport",         // facultatif
    date: "2026-10-15",              // OBLIGATOIRE · date de publication AAAA-MM-JJ
    dateMiseAJour: "",               // facultatif · si l'interview est corrigée
    promo: "2026",                   // facultatif · sinon : année de publication
    numero: 0,                       // facultatif · NEXTGEN #XX. Sinon : ordre chronologique
    featured: false,                 // true = mis en avant en tête de l'accueil
    photo: "images/interviews/prenom-nom.webp", // portrait principal (4:5 conseillé). Sinon : initiales
    photos: [],                      // portraits secondaires (le 1er apparaît au survol des cards)
    lienLinkedin: "https://www.linkedin.com/in/...",
    exemple: false,                  // true = badge « Profil d'exemple »

    expertises: ["CRO", "Data"],     // 1 à 4. Servent aux filtres (voir SITE.expertises)
    citation: "La phrase la plus forte, mot pour mot.", // citation principale (hero, Featured, citation XXL)
    accroche: "Autre phrase réelle de l'interview.",    // facultatif · description / survol
    intro: "50 à 60 mots : qui est la personne, son parcours en une phrase, sa conviction.",

    careerPath: [                    // facultatif · timeline visuelle
      { etape: "École", type: "formation" },
      { etape: "Entreprise A", type: "experience" },
      { etape: "Entreprise actuelle", type: "experience", detail: "Poste", phase: "Premier emploi" }
    ],                               // phase (facultatif) : libellé souligné sous les étapes ; par défaut Formation, Stage, Alternance ou Emploi

    // Réponses, regroupées par section. Sections reconnues :
    //   "parcours" → question = intitulé court, reponse = texte ou ["…", "…"]
    //   "declic"   → reponse = texte
    //   "mindset"  → titre = la phrase fétiche, auteur = qui l'a dite, reponse = explication
    //   "conseil"  → titre = le conseil en une phrase, reponse = développement
    //   "hottake"  → question, oui / ouiContexte, non / nonContexte
    // Tout autre nom de section s'affiche comme un bloc question / réponse.
    // titreSection (facultatif) = titre H2 explicite, ex. "Comment Léa est arrivée dans le CRO".
    reponses: [
      { section: "declic", titreSection: "", question: "Comment es-tu arrivé(e) au CRO ?", reponse: "…" }
    ],

    marques: ["Entreprise A"],       // entreprises citées (l'entreprise actuelle est comptée d'office)
    outils: [{ nom: "AB Tasty", usage: "Ce que la personne en fait, selon l'interview" }], // → Inspirations « Toolbox » (relation : utilise)
    // Personnes citées → page Inspirations « People to Follow ».
    // relation : "inspired_by" (défaut) · "follows" · "recommends" · "mentor" · "mentions"
    // Respectez la nuance de l'interview : ne mettez "mentor" que si la personne le dit.
    mentors: [{ nom: "Prénom Nom", relation: "inspired_by", expertise: "CRO · Experimentation", organisation: "", citation: "Pourquoi cette personne l'inspire.", lienLinkedin: "", photo: "" }],
    // Contenus cités → page Inspirations « Read · Watch · Listen ».
    // type : "book" · "podcast" · "newsletter" · "video" · "website" · "media"
    // relation : "recommends" · "follows" · "mentions" (défaut). Ne jamais écrire "recommends" si la personne cite simplement.
    ressources: [{ titre: "Titre", type: "book", auteur: "", lien: "", image: "", raison: "Ce qu'en dit la personne.", relation: "mentions" }],
    sujets: ["IA"],                  // « Sur son radar » : sujets réellement abordés
    methode: null,                   // { titre: "…", synthese: true, etapes: [{ titre: "…", texte: "…" }] }
    aRetenir: null,                  // { synthese: true, points: [{ titre: "…", texte: "…" }] }
    motsCles: ["Data"]               // « Le CRO sans … ». Le 1er = le mot de la fin
  },

   ========================================================================== */

window.INTERVIEWS = [
  {
    slug: "antoine-vera",
    metier: "ecommerce",                 // famille de métier (page Premier job) : cro · analytics · ux · ecommerce
    nom: "Antoine Vera",
    poste: "E-Commerce & CRO Project Manager",
    entreprise: "Sport 2000",
    typeProfil: "annonceur",
    secteur: "Retail sport",
    date: "2026-09-18",
    promo: "2026",
    numero: 1,
    featured: true,
    photo: "images/interviews/antoine-vera.jpg",
    photos: [],
    lienLinkedin: "https://www.linkedin.com/in/antoine-v-6950341a4/",
    expertises: ["CRO", "E-commerce", "Experimentation", "Data"],
    citation: "Le CRO est un métier de couture plus qu'un métier d'outil.",
    accroche: "Un simple test A/B ou la suppression d'une friction peut générer plus d'impact qu'une campagne marketing.",
    intro: "Antoine Vera est E-Commerce & CRO Project Manager chez Sport 2000. Après STAPS et KEDGE, il a fait tout son parcours dans le retail sportif, de GO Sport à Intersport. Il est venu au CRO en voyant le poids du parcours digital sur la performance, en ligne comme en magasin. Pour lui, l'outil ne fait pas la méthode.",
    careerPath: [
      { etape: "STAPS", type: "formation" },
      { etape: "KEDGE", type: "formation" },
      { etape: "GO Sport", type: "experience" },
      { etape: "Fitness Park", type: "experience" },
      { etape: "Intersport", type: "experience" },
      { etape: "Sport 2000", type: "experience", detail: "E-Commerce & CRO Project Manager" }
    ],
    reponses: [
      { section: "parcours", question: "Formation", reponse: ["STAPS", "KEDGE"] },
      { section: "parcours", question: "Expériences", reponse: ["GO Sport", "Fitness Park", "Intersport", "E-Commerce & CRO Project Manager · Sport 2000"] },
      { section: "declic", titreSection: "Comment Antoine est arrivé dans le CRO", question: "Comment es-tu arrivé au CRO ?", reponse: "En voyant à quel point le parcours client digital influençait directement la performance en magasin comme en ligne, j'ai compris que le vrai levier de croissance ne se jouait plus uniquement sur le produit ou le prix, mais sur l'expérience et l'optimisation continue du tunnel de conversion. La prise de conscience qu'un simple test A/B ou la suppression d'une friction pouvait générer plus d'impact qu'une campagne marketing m'a naturellement orienté vers le CRO et l'e-commerce." },
      { section: "mindset", question: "Ta phrase fétiche ?", titre: "Un grand pouvoir implique de grandes responsabilités", auteur: "Ben Parker", reponse: "Quand on a accès à la donnée et au pouvoir de modifier l'expérience de milliers d'utilisateurs, on a la responsabilité de le faire avec rigueur." },
      { section: "conseil", titreSection: "Pourquoi Antoine considère le CRO comme un métier de couture", question: "Ton conseil à un junior ?", titre: "Le CRO est un métier de couture plus qu'un métier d'outil.", reponse: "Ne pas se focaliser uniquement sur la maîtrise d'un outil et ne pas avoir peur des sujets techniques annexes car le CRO touche à tout, et plus on est capable de dialoguer avec les devs, les analystes et les équipes contenu, plus on devient utile." },
      { section: "hottake", titreSection: "Comment Antoine voit l'impact de l'IA sur le e-commerce", question: "Franchement, on n'en fait pas trop avec l'IA ?", ouiContexte: "sur la communication autour de l'IA", oui: "Clairement, il y a un effet de mode où chaque livrable doit désormais porter l'étiquette « AI » pour paraître légitime.", nonContexte: "sur l'usage concret", non: "Des sujets comme le GEO ne sont pas du buzz, ce sont des changements structurels dans la façon dont les utilisateurs découvrent et choisissent un produit." }
    ],
    marques: ["Sport 2000", "GO Sport", "Fitness Park", "Intersport"],
    outils: [
      { nom: "AB Tasty", usage: "Conception, déploiement et pilotage des tests A/B" },
      { nom: "Welyft A/B Tests Identifier", usage: "Veille et inspiration : repérage des tests chez d'autres sites" },
      { nom: "Microsoft Clarity", usage: "Heatmaps et session replays pour valider les frictions" },
      { nom: "Piano Analytics", usage: "Analyses data business plus poussées" },
      { nom: "IBM Cognos", usage: "Analyses data business plus poussées" }
    ],
    mentors: [
      { nom: "Sébastien Tortu", expertise: "CRO · Experimentation", organisation: "Boost Conversion", citation: "Une référence pour la méthodologie CRO et l'A/B testing en France, avec des contenus très orientés pratique et cas concrets.", lienLinkedin: "https://www.linkedin.com/in/sebastientortu/", photo: "images/inspirations/sebastien-tortu.jpg" },
      { nom: "Florent Kiecken", expertise: "E-commerce · Growth", organisation: "La Cargaison", citation: "Pour une vision plus large du e-commerce et de la croissance, complémentaire à l'approche pure CRO.", lienLinkedin: "https://www.linkedin.com/in/florent-kiecken/", photo: "images/inspirations/florent-kiecken.jpg" }
    ],
    sujets: ["IA", "GEO"],
    aRetenir: {
      synthese: true,
      points: [
        { titre: "Le CRO est transversal.", texte: "Data, UX, tech et business doivent travailler ensemble." },
        { titre: "Une intuition n'est pas une preuve.", texte: "La mesure permet de confronter les convictions aux comportements réels." },
        { titre: "Les outils ne font pas la méthode.", texte: "Ils servent une démarche d'observation, d'expérimentation et d'apprentissage." }
      ]
    },
    motsCles: ["Data"]
  },
  {
    slug: "caroline-hoang",
    metier: "cro",                 // famille de métier (page Premier job) : cro · analytics · ux · ecommerce
    nom: "Caroline Hoang",
    poste: "Chargée de CRO",
    entreprise: "Showroomprivé",
    typeProfil: "annonceur",
    secteur: "E-commerce",
    date: "2026-09-29",
    promo: "2026",
    numero: 2,
    featured: true,
    photo: "images/interviews/caroline-hoang.jpg",
    photos: [],
    lienLinkedin: "https://www.linkedin.com/in/caroline-hoang7/",
    expertises: ["CRO", "Experimentation", "Data"],
    citation: "Le CRO, c'est l'art de transformer la curiosité en conviction.",
    accroche: "C'est l'intuition qui génère les meilleures hypothèses, la data te dit si tu avais raison.",
    intro: "Caroline Hoang est chargée de CRO en alternance chez Showroomprivé, après un parcours commerce, digital puis data, avec un Master à l'EMLV. Deux mois après son arrivée, un test de social proof sur l'univers Voyages a fait bondir les transactions par session sur mobile. Sa conviction : le CRO est un investissement stratégique, pas une collection de quick wins.",
    careerPath: [
      { etape: "BTS Commerce International", type: "formation" },
      { etape: "Bachelor Design & Digital Marketing", type: "formation" },
      { etape: "EMLV", type: "formation", detail: "Master Digital Marketing & Data Analytics" },
      { etape: "Showroomprivé", type: "experience", detail: "Chargée de CRO en alternance" }
    ],
    reponses: [
      { section: "parcours", question: "Formation", reponse: ["BTS Commerce International", "Bachelor Design & Digital Marketing", "Master Digital Marketing & Data Analytics · EMLV"] },
      { section: "parcours", question: "Expérience", reponse: ["Chargée de CRO en alternance · Showroomprivé (2 ans)"] },
      { section: "declic", titreSection: "Comment Caroline est arrivée dans le CRO", question: "Quel a été ton parcours ?", reponse: "Mon chemin est assez atypique : j'ai démarré avec un BTS Commerce International, puis j'ai enchaîné avec un Bachelor en Design & Digital Marketing avant d'intégrer l'EMLV pour un Master en Digital Marketing & Data Analytics. À chaque étape, j'ai cherché à aller un peu plus loin : d'abord comprendre le commerce, puis le digital, puis la data." },
      { section: "Sa plus belle réussite", titreSection: "Le test de social proof qui a lancé Caroline", question: "Ta plus belle réussite ?", reponse: "Deux mois après mon arrivée chez Showroomprivé, j'ai travaillé sur un test de social proof sur l'univers Voyages. L'idée : afficher en temps réel le nombre de personnes consultant une offre, « X personnes consultent actuellement cette offre ». Une des variantes a généré une forte hausse des transactions par session sur web mobile. Ce que je retiens surtout, c'est que l'idée n'était pas révolutionnaire : c'est la rigueur de l'hypothèse, du ciblage et de l'analyse qui a tout fait." },
      { section: "Sa plus grande découverte", titreSection: "Pourquoi Caroline mise sur l'intuition autant que sur la data", question: "Ta plus grande découverte ?", reponse: "Beaucoup pensent que le CRO, c'est juste faire parler les chiffres. En réalité, c'est l'intuition qui génère les meilleures hypothèses, et la data te dit si tu avais raison. Les deux sont donc indispensables !" },
      { section: "Son plus gros challenge", titreSection: "Le défi des insights actionnables", question: "Le plus gros challenge du CRO ?", reponse: "Générer des insights vraiment actionnables. On a souvent beaucoup de données, mais passer de la donnée brute à une hypothèse pertinente demande du recul, de l'empathie et une vraie culture produit." },
      { section: "La tendance qui l'enthousiasme", titreSection: "Pourquoi Caroline s'intéresse à la personnalisation émotionnelle", question: "La tendance qui t'enthousiasme le plus ?", reponse: "La personnalisation émotionnelle : l'idée d'adapter l'expérience selon le profil émotionnel de l'utilisateur. On y touche déjà chez Showroomprivé avec l'Emotion AI (EAI). C'est fascinant de voir que deux personnes sur la même page peuvent avoir des besoins psychologiques très différents." },
      { section: "Le mythe à déconstruire", titreSection: "Le CRO, ce n'est pas que des tests A/B", question: "Ce que tout le monde croit mais qui est faux ?", reponse: "Que le CRO, c'est des tests A/B. En réalité, derrière chaque test, il y a une vraie question sur le comportement humain." },
      { section: "Ce qu'elle aimerait changer", titreSection: "Le CRO, un investissement stratégique", question: "Si tu pouvais changer une chose ?", reponse: "Que le CRO soit perçu comme un investissement stratégique et non comme un outil de « quick win ». Pour moi, les meilleurs programmes CRO sont ceux qui s'inscrivent dans la durée et dans une culture de l'apprentissage continu." },
      { section: "Et demain ?", titreSection: "Où Caroline se voit dans 3 à 5 ans", question: "Où te vois-tu dans 3 à 5 ans ?", reponse: "Je me vois CRO Manager ou Growth Manager, avec une vraie expertise en personnalisation et en data. Le luxe m'attire beaucoup, et LVMH en particulier : je pense que le CRO a un rôle énorme à jouer dans un secteur où chaque détail de l'expérience utilisateur compte." }
    ],
    marques: ["Showroomprivé"],
    outils: [
      { nom: "AB Tasty", usage: "Conception et pilotage des tests A/B" },
      { nom: "Confluence", usage: "Documenter et partager la connaissance" },
      { nom: "Jira", usage: "Suivi des tests et des projets" }
    ],
    mentors: [
      { nom: "Laurent Babicz de Salettes", relation: "mentor", expertise: "", organisation: "Showroomprivé", citation: "Mon tuteur en alternance chez Showroomprivé. C'est lui qui m'a introduit au monde du CRO et qui a cru en moi dès le départ !", lienLinkedin: "https://www.linkedin.com/in/laurentbabiczdesalettes/", photo: "images/inspirations/laurent-babicz-de-salettes.jpg" }
    ],
    sujets: ["Personnalisation", "Emotion AI"],
    aRetenir: {
      synthese: true,
      points: [
        { titre: "La rigueur fait le résultat.", texte: "Une idée simple peut produire un gros impact si l'hypothèse, le ciblage et l'analyse sont solides." },
        { titre: "Intuition et data vont ensemble.", texte: "L'intuition génère les hypothèses, la data les valide ou les infirme." },
        { titre: "Le CRO se pense dans la durée.", texte: "Un programme CRO est un investissement stratégique fondé sur l'apprentissage continu." }
      ]
    },
    motsCles: ["Curiosité"]
  },
  {
    slug: "salome-klein",
    metier: "analytics",                 // famille de métier (page Premier job) : cro · analytics · ux · ecommerce
    nom: "Salomé Klein",
    poste: "CRO & Web Analyst",
    entreprise: "Cewe",
    typeProfil: "annonceur",
    secteur: "E-commerce",
    date: "2026-10-04",
    promo: "2026",
    numero: 3,
    featured: true,
    photo: "images/interviews/salome-klein.jpg",
    photos: [],
    lienLinkedin: "https://www.linkedin.com/in/salomeklein/",
    expertises: ["CRO", "Experimentation", "Data", "UX"],
    citation: "Moins de certitudes, plus d'expérimentations.",
    accroche: "La data te donne la piste, mais l'empathie humaine donne la solution.",
    intro: "Salomé Klein est CRO & Web Analyst chez Cewe. Passée par l'EM Strasbourg et BSB Lyon, puis par Orange et la Croix-Rouge française, elle a appris qu'aucun test ne vaut sans cadrage : data quantitative et qualitative croisées, vraie hypothèse, grille de priorisation. Sa conviction : le CRO est un sport d'équipe.",
    careerPath: [
      { etape: "EM Strasbourg", type: "formation", detail: "Bachelor Affaires Internationales" },
      { etape: "BSB Lyon", type: "formation", detail: "Master Digital Project Management" },
      { etape: "Orange", type: "experience", detail: "Stage" },
      { etape: "Croix-Rouge française", type: "experience", detail: "Digital Analyst & CRO", phase: "Premier emploi" },
      { etape: "Cewe", type: "experience", detail: "CRO & Web Analyst", phase: "Premier emploi" }
    ],
    reponses: [
      { section: "parcours", question: "Formation", reponse: ["Bachelor Affaires Internationales · EM Strasbourg", "Master Digital Project Management · BSB Lyon"] },
      { section: "parcours", question: "Expériences", reponse: ["Stage · Orange", "Digital Analyst & CRO · Croix-Rouge française", "CRO & Web Analyst · Cewe"] },
      { section: "declic", titreSection: "Comment Salomé est arrivée dans le CRO", question: "Quel a été ton déclic ?", reponse: "J'ai un parcours assez classique en école de commerce, avec des formations assez généralistes où on touche un peu à tout, mais c'est là-bas que j'ai découvert l'UX/UI et la notion de parcours utilisateur. Le vrai déclic s'est fait pendant mon stage chez Orange, grâce à une maître de stage formidable qui m'a directement propulsée sur de gros sujets. On m'a confié la refonte et le déploiement du projet Datorama : du cadrage des besoins métiers jusqu'à l'intégration des flux de données multi-leviers (Meta, Search…) et la création de dashboards. C'est en voyant l'impact direct de ces analyses sur la performance et le parcours des utilisateurs que j'ai eu le déclic." },
      { section: "La leçon apprise sur le tas", titreSection: "Pourquoi Salomé code ses propres tests A/B", question: "Quelle compétence as-tu apprise sur le tas ?", reponse: "L'intégration technique (JS / CSS). En sortant d'école, je pensais me concentrer sur l'analyse et la stratégie. Mais savoir coder mes propres tests A/B et paramétrer le tracking est vite devenu mon plus grand levier d'autonomie et de rapidité." },
      { section: "Sa plus belle réussite", titreSection: "Évangéliser le CRO à la Croix-Rouge française", question: "Ta plus belle réussite ?", reponse: "Sans hésiter, l'évangélisation du CRO à la Croix-Rouge française. La démarche existait, mais mon passage a permis de structurer une méthode. On a grandi ensemble : je me suis formée et j'ai formé les équipes pour inscrire le réflexe data dans la culture interne. C'est devenu une norme d'analyser les chiffres et d'isoler les points de friction, grâce à une manager et une équipe incroyables. Dans un autre style, participer à la migration de Croix-Rouge Compétence vers le site principal m'a appris à piloter en transversal et à faire le pont entre le produit, le marketing, les équipes métiers et les agences." },
      { section: "L'erreur qui lui a le plus appris", titreSection: "Pourquoi le volume de tests ne suffit pas", question: "L'erreur qui t'a le plus appris ?", reponse: "Au début de mon expérience chez Cewe, emportée par l'envie de bien faire, j'ai voulu enchaîner un maximum de tests A/B très vite. Problème : beaucoup sont sortis « neutres », sans rien nous apprendre sur nos utilisateurs. J'ai compris que faire du volume ne servait à rien sans un cadrage strict. Aujourd'hui, aucun test ne part sans croiser plusieurs sources de données, poser une vraie hypothèse et passer par une grille de priorisation." },
      { section: "Sa plus grande surprise", titreSection: "Pourquoi nos certitudes sont souvent fausses", question: "Ta plus grande surprise depuis que tu fais du CRO ?", reponse: "Constater à quel point nos certitudes sont souvent fausses. On arrive tous avec des a priori sur ce qui va marcher, mais la donnée vient systématiquement nous prendre à contre-pied. C'est ce qui fait la beauté du métier : ce ne sont ni nos intuitions ni les avis des différentes parties prenantes qui gagnent, ce sont toujours les utilisateurs." },
      { section: "Sa définition du CRO", titreSection: "Le CRO, un outil pour connaître ses utilisateurs", question: "Quelle est ta définition du CRO ?", reponse: "Le CRO est avant tout un outil fantastique pour mieux connaître nos utilisateurs. La performance business reste l'objectif, mais la vraie valeur réside dans la connaissance client. Un test négatif n'est jamais un échec : c'est une donnée précieuse qui affine notre compréhension et évite de mauvaises décisions à grande échelle. C'est le croisement parfait entre la sensibilité UX et la rigueur de la data." },
      { section: "Son plus gros challenge", titreSection: "Le défi de la priorisation", question: "Le plus gros challenge du CRO ?", reponse: "Clairement la priorisation. Des idées, on en a des dizaines, mais isoler la bonne opportunité parmi tout le bruit ambiant, c'est ce qui transforme une feuille de route subie en stratégie rentable. Pour éviter les choix à l'affect, je m'appuie sur une méthode type ICE et un protocole simple : croiser systématiquement data quantitative et qualitative avant de valider une hypothèse." },
      { section: "Sa stack", titreSection: "Pourquoi l'UX Analytics est indispensable selon Salomé", question: "Quels outils utilises-tu au quotidien ?", reponse: "Ma stack est ultra complète, et l'IA est devenue un outil fantastique pour accélérer la recherche UX et l'idéation. Mais l'indispensable reste une solution d'UX Analytics : la data quanti dit ce qui se passe, mais le qualitatif et les session replays donnent le pourquoi. C'est le seul moyen d'isoler les vraies frictions et de sortir des hypothèses qui font mouche." },
      { section: "Ses inspirations", titreSection: "Qui inspire Salomé", question: "Qui t'inspire ?", reponse: "Je pense à l'ensemble des personnes que j'ai pu croiser tout au long de mon parcours : mes managers, mes collègues et les équipes en agence. Et je dois avouer qu'il y a un vrai fit avec les experts d'Air360 ! Pour progresser, le mot d'ordre c'est la curiosité, surtout dans le digital où tout évolue ultra vite : lire des livres ou des livres blancs, participer à des webinars et à des journées dédiées au CRO ou au digital, faire une veille active sur LinkedIn en suivant les experts du secteur." },
      { section: "mindset", question: "Ta philosophie au quotidien ?", titre: "Sans donnée, vous n'êtes qu'une personne de plus avec une opinion.", auteur: "W. Edwards Deming", reponse: "Ça rappelle de garder de l'humilité face aux certitudes et de toujours laisser le dernier mot à l'utilisateur." },
      { section: "Ses KPIs", titreSection: "Les KPIs que Salomé regarde (et ceux qu'elle évite)", question: "Ton KPI préféré, le plus négligé, le plus mal utilisé ?", reponse: ["Mon préféré, c'est le RPV : ça mesure la vraie création de valeur, pas juste une vente isolée.", "La métrique trop souvent négligée, c'est le taux d'engagement UX (interactions réelles, scroll qualifié), qui révèle les frictions très tôt.", "Et le plus mal utilisé reste le taux de conversion global : il ne veut rien dire sans segmentation par source ou intention."] },
      { section: "Le mythe à déconstruire", titreSection: "Pourquoi un bon taux de conversion ne fait pas tout", question: "Le mythe à déconstruire ?", reponse: "Croire qu'un bon taux de conversion fait tout. Optimiser une étape pour faire grimper un chiffre à court terme, c'est facile, mais si ça détruit la valeur client, l'expérience globale ou génère des retours, c'est perdant." },
      { section: "La tendance qui l'enthousiasme", titreSection: "L'IA générative au service de la recherche UX", question: "La tendance qui t'enthousiasme le plus ?", reponse: "L'arrivée de l'IA générative appliquée à la recherche UX et à la personnalisation. Pouvoir modéliser des comportements ou analyser de la donnée qualitative à grande échelle sans perdre en finesse, c'est un vrai booster pour nous concentrer sur la stratégie." },
      { section: "L'e-commerce dans 3 ans", titreSection: "Vers un e-commerce hyper-personnalisé et prédictif", question: "Comment vois-tu l'e-commerce dans 3 ans ?", reponse: "Je vois un e-commerce encore plus hyper-personnalisé et prédictif. On sortira enfin du parcours linéaire classique : l'expérience s'adaptera en temps réel au contexte, à l'intention et au comportement d'achat précis de chaque utilisateur." },
      { section: "Ce qu'elle changerait", titreSection: "La qualité des hypothèses avant le volume de tests", question: "Si tu pouvais changer une chose dans l'industrie ?", reponse: "Arrêter la course au volume de tests pour privilégier la qualité des hypothèses. Moins de « test pour tester », plus de valeur réelle apportée aux utilisateurs." },
      { section: "conseil", titreSection: "Le conseil de Salomé pour se lancer", question: "Ton conseil à quelqu'un qui veut se lancer ?", titre: "Ne reste pas enfermé dans tes chiffres.", reponse: "Va parler aux équipes support, écoute des appels clients, regarde des session replays. La data te donne la piste, mais l'empathie humaine donne la solution." },
      { section: "Sa secret sauce", titreSection: "Croiser quanti et quali, systématiquement", question: "Ta secret sauce au quotidien ?", reponse: "Le croisement systématique data quanti + qualitatif avant de valider la moindre hypothèse. Je ne lance jamais un test basé uniquement sur du ressenti ou une seule métrique. Et mon hack le plus efficace pour progresser vite : analyser les échecs des autres et les siens. Décortiquer les A/B tests qui ont échoué ou donné un résultat contre-intuitif apprend dix fois plus sur le comportement humain que n'importe quelle success story sur LinkedIn." },
      { section: "Sa hot take", titreSection: "Un test négatif, c'est un échec ?", question: "Ta hot take ?", reponse: "Tout le monde croit qu'un test négatif est un échec, alors que c'est parfois la meilleure donnée de l'année. Mieux vaut invalider une mauvaise idée en A/B test en deux semaines que d'impacter le chiffre d'affaires pendant six mois après un déploiement aveugle." },
      { section: "Si elle appuyait sur reset", titreSection: "En finir avec la culture du HiPPO", question: "Si tu pouvais appuyer sur « reset » ?", reponse: "Je supprimerais la culture du « HiPPO » (la décision prise au feeling du plus haut salaire de la table). Je forcerais chaque décision produit à s'appuyer sur une hypothèse testée et documentée." },
      { section: "Ce que personne n'ose dire", titreSection: "Faire du CRO pour dire qu'on en fait", question: "Ce que personne n'ose dire ?", reponse: "Beaucoup d'entreprises font du CRO pour dire qu'elles en font, sans jamais donner aux équipes les moyens ou l'autonomie d'appliquer les résultats. On accumule les tests, mais les vrais changements bloquent en recette." },
      { section: "Waouh ou aïe ?", titreSection: "Le risque d'uniformisation du e-commerce", question: "Face au futur du digital : waouh ou aïe ?", reponse: "« Waouh » pour la vitesse d'innovation, mais « aïe » face au risque d'uniformisation : si tout le monde utilise les mêmes outils et les mêmes recettes, tous les sites e-commerce vont finir par se ressembler." },
      { section: "hottake", question: "L'IA, on en fait trop ?", ouiContexte: "sur la hype", oui: "Trop de hype sur l'automatisation magique qui remplacerait la réflexion.", nonContexte: "sur l'usage concret", non: "Pas assez d'usage pragmatique pour faire sauter les tâches répétitives et libérer du temps d'analyse UX. L'IA reste un copilote, pas le pilote." },
      { section: "Et demain ?", titreSection: "Où Salomé se voit dans 3 à 5 ans", question: "Où te vois-tu dans 3 à 5 ans ?", reponse: "Je me vois en cabinet de conseil ou en agence pour accompagner des clients variés et diffuser cette culture data CRO à plus grande échelle. J'aimerais relever des défis plus poussés sur la personnalisation et l'intégration de l'IA pour automatiser la recherche UX. Pour passer au niveau d'après, j'aimerais développer mes compétences en Product Management et en stratégie d'expérimentation globale : structurer des programmes CRO complexes à l'échelle d'une organisation, piloter des équipes transversales et lier encore plus directement nos tests aux enjeux financiers et business. Côté entreprise, une structure avec une forte culture produit et data (ou, soyons honnêtes, un éditeur d'outils d'UX Analytics ambitieux comme Air360 ! 😉)." },
      { section: "Libre antenne", titreSection: "Le CRO, un sport d'équipe", question: "Un dernier mot ?", reponse: "Le CRO est un sport d'équipe. On peut avoir la meilleure stack technique et la donnée la plus propre du monde : si on n'embarque pas les designers, les développeurs et les équipes produit dans la démarche, les insights restent au placard. La vraie victoire en CRO, ce n'est pas juste de réussir un A/B test, c'est d'amener toute une entreprise à se poser les bonnes questions, à tester ses hypothèses et à placer l'expérience utilisateur au cœur de chaque décision business." }
    ],
    marques: ["Cewe", "Croix-Rouge française", "Orange"],
    outils: [{ nom: "Air360", usage: "UX Analytics : le qualitatif et les session replays donnent le pourquoi des frictions" }],
    mentors: [],
    ressources: [{ titre: "Don't Make Me Think", type: "book", auteur: "Steve Krug", lien: "", image: "images/inspirations/dont-make-me-think.jpg", raison: "Je conseille de lire « Don't Make Me Think » de Steve Krug ou des livres blancs.", relation: "recommends" }],
    sujets: ["IA", "Personnalisation", "Recherche UX", "Priorisation"],
    methode: { titre: "Le protocole de Salomé avant chaque test", synthese: true, etapes: [{ titre: "Croiser les sources", texte: "Data quantitative et qualitative (session replays, appels clients, équipes support) avant toute hypothèse." }, { titre: "Poser une vraie hypothèse", texte: "Jamais de test basé uniquement sur du ressenti ou une seule métrique." }, { titre: "Prioriser", texte: "Passer chaque idée dans une grille de priorisation type ICE pour éviter les choix à l'affect." }, { titre: "Apprendre de chaque résultat", texte: "Un test négatif n'est jamais un échec : c'est une donnée qui évite une mauvaise décision à grande échelle." }] },
    aRetenir: { synthese: true, points: [{ titre: "La qualité avant le volume.", texte: "Moins de tests pour tester, plus d'hypothèses solides et priorisées." }, { titre: "Le quanti dit quoi, le quali dit pourquoi.", texte: "Croiser les deux est le seul moyen d'isoler les vraies frictions." }, { titre: "Le CRO est un sport d'équipe.", texte: "Sans designers, développeurs et équipes produit embarqués, les insights restent au placard." }] },
    motsCles: ["Apprentissage"]
  },
  {
    slug: "lisa-kolodziejczak",
    metier: "ux",
    nom: "Lisa Kolodziejczak",
    poste: "UX Product Designer",
    entreprise: "Maison de Haute Joaillerie",
    chez: "dans une",                    // « UX Product Designer dans une Maison de Haute Joaillerie »
    entrepriseMasquee: true,             // Lisa ne nomme pas sa Maison actuelle (validé par Robin le 2026-12-04) : libellé générique affiché, absent du défilé de l'accueil, sans logo ni donnée structurée
    typeProfil: "annonceur",
    secteur: "Luxe",
    date: "2026-12-04",                  // À CONFIRMER par Robin (date de publication)
    promo: "2026",
    numero: 4,
    featured: true,
    photo: "images/interviews/lisa-kolodziejczak.jpg",
    photos: [],
    lienLinkedin: "https://www.linkedin.com/in/lisa-kolodziejczak-5a7361184/",
    expertises: ["UX", "CRO", "Data"],
    citation: "Le meilleur hack, c'est de toujours aller chercher l'inconfort.",
    accroche: "On ne peut pas optimiser et créer des variations impactantes sans l'UX et la user research.",
    intro: "Lisa Kolodziejczak est UX Product Designer dans une Maison de Haute Joaillerie. Passée par la web analyse et le CRO chez Decathlon Pro, puis par l'agence chez Welyft, elle garde un réflexe data driven et l'utilisateur au centre. Elle teste aujourd'hui les générateurs de design IA pour se consacrer à la recherche utilisateur. Sa conviction : pas de CRO sans UX.",
    careerPath: [
      { etape: "Decathlon Pro", type: "experience", detail: "Web analyste & chargée de CRO", phase: "Premier emploi" },
      { etape: "Welyft", type: "experience", detail: "Agence data marketing · CDI", phase: "Agence" },
      { etape: "Maison de Haute Joaillerie", type: "experience", detail: "UX Product Designer · CDI", phase: "Aujourd'hui" }
    ],
    reponses: [
      { section: "parcours", question: "Expériences", reponse: ["Web analyste / chargée de CRO · Decathlon Pro", "Agence data marketing · Welyft (CDI)", "UX Product Designer · Maison de Haute Joaillerie (CDI)"] },
      { section: "Son parcours", titreSection: "Du CRO à l'UX : le parcours de Lisa", question: "Ton parcours ?", reponse: "J'ai commencé en tant que web analyste / chargée de CRO chez Decathlon Pro (filiale BtoB de Decathlon). Cette première expérience m'a permis d'acquérir directement un mindset data driven et de toujours placer l'utilisateur au centre de mes réflexions. Quelles sont ses frictions, ses besoins, ses motivations : mon objectif est de toujours me mettre à la place de l'utilisateur. J'ai ensuite rejoint Welyft, une agence spécialisée en data marketing, experte de l'expérience digitale, de la data à l'expérimentation. Travailler pour des clients différents, avec des organisations et des enjeux différents, a été super formateur. Je recommande à tout le monde de passer par l'agence : ça permet vraiment de monter en compétence rapidement et de développer une curiosité, une exigence et une adaptabilité très fortes. Aujourd'hui, j'ai l'opportunité de développer une nouvelle expertise en tant qu'UX Product Designer au sein d'une Maison de Haute Joaillerie." },
      { section: "Ce qu'elle a appris", titreSection: "Pourquoi Lisa se remet toujours en question", question: "Tes succès et apprentissages ?", reponse: "Toujours se remettre en question et être ouvert d'esprit : chacun a un point de vue, une expérience différente, et c'est super enrichissant de confronter son avis et ses connaissances avec d'autres personnes pour toujours apprendre et se challenger." },
      { section: "Son plus gros challenge", titreSection: "Le défi des équipes en silos", question: "Le plus gros challenge que tu observes ?", reponse: "Le plus gros challenge que j'observe, c'est le maillage des différentes expertises pour créer des expériences digitales ambitieuses : souvent, les équipes sont très silotées entre les experts data, CRO, UX, les équipes business ou encore les équipes tech. Créer une organisation résolument tournée vers l'expérience digitale, data driven, tout en alliant la vision business, est souvent compliqué." },
      { section: "Ses inspirations", titreSection: "Pourquoi Lisa se nourrit de contenus sur son secteur", question: "Qu'est-ce qui t'inspire ?", reponse: "Ma philosophie de travail, c'est vraiment de toujours me challenger, aller chercher l'extra mile pour rester ambitieuse et toujours apprendre. Pour les contenus, je consomme beaucoup de contenus secteur (le Journal du Luxe, le podcast de Pauline Laigneau & co pour ma part) : je trouve ça important de se nourrir aussi concernant son secteur d'activité at large. Souvent, quand on travaille dans le digital, on pense plus hard skills, et c'est important, mais prendre de la hauteur permet aussi de nourrir ses réflexions, de penser différemment son métier et de mieux comprendre les enjeux business de son entreprise." },
      { section: "La tendance qui l'enthousiasme", titreSection: "Les générateurs de design IA pour libérer du temps", question: "Ce qui t'intéresse en ce moment ?", reponse: "Ce que je trouve super intéressant en ce moment, c'est de tester les AI design generators. Je suis passée côté UX depuis quelques mois et, pour être honnête, être une pro de Figma et faire de la prod pure de wireframes et de prototypes, ce n'est pas vraiment ce qui m'intéresse dans mon métier. Ce qui m'anime, c'est plutôt de concevoir et d'imaginer des UX intéressantes : se dégager du temps en passant par Lovable ou Claude Design est donc super intéressant pour approfondir la user research, comprendre la stratégie avec les équipes business, réfléchir à l'ensemble des enjeux, etc." },
      { section: "conseil", titreSection: "Le conseil de Lisa pour progresser vite", question: "Ton meilleur hack ?", titre: "Va chercher l'inconfort.", reponse: "Le meilleur hack, c'est de toujours aller chercher l'inconfort : si on est à l'aise, c'est qu'on maîtrise. Allez chercher des projets, des missions sur lesquels vous savez que vous serez challengés et que vous allez découvrir de nouvelles choses. Ça permet d'apprendre super vite ! Deuxième hack bonus : ce qui est assez important dans le monde pro au global, c'est le relationnel. C'est super important de s'intéresser aux gens, de poser des questions à des personnes d'autres équipes (vos interlocuteurs ou non) : ça nourrit votre réflexion, ça vous permet de sortir de votre prisme et de votre réalité, et de comprendre aussi les enjeux des autres métiers." },
      { section: "Libre antenne", titreSection: "Pourquoi le CRO ne va pas sans l'UX", question: "Le CRO sans quoi, ce n'est plus du CRO ?", reponse: "Le CRO sans l'UX, ce n'est plus du CRO : on ne peut pas optimiser et créer des variations impactantes sans l'UX et la user research." }
    ],
    marques: ["Decathlon Pro", "Welyft"],
    outils: [
      { nom: "Lovable", usage: "Tester les AI design generators pour se dégager du temps et approfondir la user research" },
      { nom: "Claude Design", usage: "Tester les AI design generators pour se dégager du temps et approfondir la user research" }
    ],
    mentors: [],
    ressources: [
      { titre: "Le podcast de Pauline Laigneau", type: "podcast", auteur: "Pauline Laigneau", lien: "https://soundcloud.com/pauline-laigneau", image: "images/logos/pauline.webp", raison: "Je consomme beaucoup de contenus secteur : je trouve ça important de se nourrir aussi concernant son secteur d'activité at large.", relation: "follows" },
      { titre: "Journal du Luxe", type: "media", auteur: "", lien: "https://www.journalduluxe.fr/fr/", image: "images/logos/journal-du-luxe.webp", raison: "Prendre de la hauteur permet de nourrir ses réflexions et de mieux comprendre les enjeux business de son entreprise.", relation: "follows" }
    ],
    sujets: ["IA", "Recherche utilisateur", "Organisation", "Luxe"],
    methode: null,
    aRetenir: { synthese: true, points: [{ titre: "Aller chercher l'inconfort.", texte: "Les missions où l'on sait qu'on sera challengé sont celles qui font apprendre le plus vite." }, { titre: "Casser les silos.", texte: "Le vrai défi : faire travailler ensemble data, CRO, UX, business et tech." }, { titre: "Pas de CRO sans UX.", texte: "Sans UX ni user research, pas de variations vraiment impactantes." }] },
    motsCles: ["UX"]
  },
  {
    slug: "baptiste-bugnicourt",
    metier: "cro",
    nom: "Baptiste Bugnicourt",
    poste: "Responsable CRO",            // validé par Robin le 2026-12-04
    entreprise: "Cofidis",
    typeProfil: "annonceur",
    secteur: "Crédit & assurance",
    date: "2026-12-04",                  // À CONFIRMER par Robin (date de publication)
    promo: "2026",
    numero: 6,                           // décalé : Chaza est #05 dans le post LinkedIn
    featured: true,
    photo: "images/interviews/baptiste-bugnicourt.jpg",
    photos: [],
    lienLinkedin: "https://www.linkedin.com/in/baptiste-bugnicourt/",
    expertises: ["CRO", "Experimentation", "Data", "UX"],
    citation: "L'IA doit rester un accélérateur opérationnel, pas un cache-misère stratégique.",
    accroche: "Il ne faut pas avoir d'a priori sur les résultats que peuvent donner des petites variations de parcours.",
    intro: "Baptiste pilote le CRO des parcours de suivi de la demande de crédit chez Cofidis. Son profil hybride, technique, commerce puis digital, consolidé par une alternance chez Bonduelle, l'aide à parler le même langage que les équipes tech et business. Sa conviction : un test gagnant doit partir vite en production.",
    careerPath: [
      { etape: "Lycée Ozanam Lille", type: "formation", detail: "BTS Systèmes Numériques" },
      { etape: "CEPRECO", type: "formation", detail: "Licence en développement commercial" },
      { etape: "Université Catholique de Lille", type: "formation", detail: "Master Marketing Digital" },
      { etape: "Bonduelle", type: "experience", detail: "Assistant chef de projet digital", phase: "Alternance" },
      { etape: "Cofidis", type: "experience", detail: "CRO des parcours de demande de crédit", phase: "Aujourd'hui" }
    ],
    reponses: [
      { section: "parcours", question: "Formation", reponse: ["BTS Systèmes Numériques · Lycée Ozanam Lille", "Licence en développement commercial · CEPRECO", "Master Marketing Digital · Université Catholique de Lille"] },
      { section: "parcours", question: "Expériences", reponse: ["Assistant chef de projet digital en alternance · Bonduelle", "CRO des parcours de demande de crédit · Cofidis"] },
      { section: "Son profil hybride", titreSection: "Technique, commerce, digital : le triptyque de Baptiste", question: "Ton parcours et ta formation ?", reponse: "Mon parcours est un profil hybride, qui fait ma force aujourd'hui. La technique : un BTS Systèmes Numériques. L'objectif initial était une école d'ingénieur, mais j'en ai surtout tiré un bagage technique (bases de données, architecture web) qui m'est souvent utile aujourd'hui. Le business : une licence en développement commercial pour comprendre la négociation et les leviers de croissance des ventes. Le digital : un Master en Marketing Digital à l'Université Catholique de Lille, le vrai tremplin, mêlant théorie marketing et socle technique (SEO, e-commerce, acquisition). Le résultat ? Ce triptyque technique, commerce, digital, consolidé par mon alternance chez Bonduelle, me permet aujourd'hui de faire le pont entre les enjeux stratégiques et opérationnels, et de parler le même langage que toutes les parties prenantes, qu'elles soient tech ou business." },
      { section: "declic", titreSection: "Comment Baptiste est arrivé dans le digital", question: "Quel a été ton déclic ?", reponse: "J'ai toujours eu une vraie passion pour l'innovation et les nouvelles technologies. Mais le vrai déclic s'est fait en deux étapes. L'intuition : lors de recherches personnelles, j'ai découvert le marketing digital. Quand j'ai trouvé le Master de la « Catho », j'ai tout de suite senti que c'était ma voie. La confirmation : mon alternance. C'est véritablement sur le terrain, en plongeant les mains dans le e-commerce, que j'ai eu le déclic final et que j'ai su que j'étais exactement là où je devais être." },
      { section: "La leçon apprise sur le tas", titreSection: "Pourquoi Baptiste s'est formé à la web analyse", question: "Quelle compétence as-tu apprise sur le tas ?", reponse: "La web analyse. J'avais été formé sur GA en master, mais je n'étais pas vraiment prêt à utiliser un logiciel différent et des données très spécifiques à Cofidis et au crédit. Au fil des années, j'ai observé et appris des experts analytics. Ça me passionne. Aujourd'hui, je suis capable en toute autonomie de récupérer les données nécessaires, de faire des graphs et de construire des dashboards au service du CRO." },
      { section: "Sa plus belle réussite", titreSection: "Le suivi de la demande de crédit chez Cofidis", question: "Ta plus belle réussite ?", reponse: "Avoir contribué au développement d'une fonctionnalité ultra stratégique chez Cofidis : le suivi de la demande de crédit. J'ai eu la liberté d'imaginer et de concevoir les différents parcours client qui offrent aujourd'hui une expérience digitale performante pour suivre et compléter la demande de crédit. C'est un parcours au centre de la transformation digitale de l'entreprise, très challengeant et très suivi par les différents services. Je suis aujourd'hui en responsabilité CRO de ces parcours." },
      { section: "Sa plus grande surprise", titreSection: "Le pouvoir des petites variations", question: "Ta plus grande surprise depuis que tu fais du CRO ?", reponse: "Qu'il ne faut pas avoir d'a priori sur les résultats que peuvent donner des petites variations de parcours, car ce sont souvent elles qui provoquent les plus gros gains." },
      { section: "Sa définition du CRO", titreSection: "Le CRO, de la connaissance client avant tout", question: "Quelle est ta définition du CRO ?", reponse: "Quand je pense CRO, je pense à un objectif : maximiser la conversion des parcours. Mais je pense surtout à « connaissance client » et à « expérience utilisateur », qui sont des moyens. Pour atteindre mes objectifs CRO, je veux expérimenter, tester, interviewer mes clients, connaître leurs motivations mais aussi leurs freins. Une expérimentation digitale méthodique (tests utilisateurs, A/B tests, analyse de données…) et une bonne vélocité d'apprentissage sont pour moi clés." },
      { section: "Son plus gros challenge", titreSection: "Savoir quoi faire varier, et dans quel ordre", question: "Le plus gros challenge du CRO ?", reponse: "Savoir sur quels critères faire varier les parcours, le fond ? la forme ? Et savoir prioriser les axes d'expérimentation. Il faut se faire des convictions et axer ses recherches en fonction de ça. Même si on prend en compte des données chiffrées pour prouver la pertinence de nos actions, il y a toujours une part d'instinct personnel, je trouve." },
      { section: "Sa stack", titreSection: "Les outils et extensions de Baptiste", question: "Quels outils utilises-tu au quotidien ?", reponse: "Figma au quotidien, pour cartographier les parcours et les nombreuses pages qui les composent. Piano Analytics, accompagné par les web analysts : une source inépuisable d'apprentissages. AB Tasty pour des petits tests nécessitant peu de dév. Et deux extensions Chrome basiques mais indispensables : celle de Piano Analytics, qui permet d'obtenir les données d'une page en un clic (visites, taux de rebond, temps passé…), et un simulateur de téléphone pour visualiser les pages web sous un vrai format mobile, même si ça ne vaut pas un vrai test mobile. Sa fonctionnalité de capture d'écran est top pour partager aux collègues ou faire des présentations avec le mockup mobile." },
      { section: "Ses inspirations", titreSection: "Où Baptiste va chercher l'inspiration CRO", question: "Quels contenus recommandes-tu ?", reponse: "Pour progresser en culture IA, la newsletter Génération IA de Benoît Raphaël. Pour progresser en CRO, je conseillerais de suivre les responsables CRO sur LinkedIn, qui pour certains publient régulièrement sur le sujet. Autre moyen de s'inspirer : les webinaires et évènements physiques des agences et des SaaS. Ma source première reste le benchmark, au cœur de ma stratégie quotidienne : je scrute les concurrents, mais aussi tous les acteurs qui partagent les mêmes patterns digitaux. Je complète ma veille lors des événements majeurs de l'expérimentation, comme Unite (Kameleoon) ou CX Circle (Contentsquare). Je reçois les infos de Converteo, Kameleoon, AB Tasty et Contentsquare, qui permettent de s'inspirer des use cases de leurs clients." },
      { section: "La tendance qui l'enthousiasme", titreSection: "La Vibe Experimentation, à tester pour de vrai", question: "La tendance qui t'enthousiasme le plus ?", reponse: "La Vibe Experimentation (la PBX, Prompt-Based Experimentation, chez Kameleoon par exemple). Ce type d'outil permet de créer des tests directement sur son site, en échangeant avec l'IA dans une interface conversationnelle classique. Je n'utilise pas aujourd'hui ce genre d'outil, mais j'aimerais l'expérimenter et savoir si ça marche vraiment ou si c'est juste beau sur le papier." },
      { section: "L'e-commerce dans 3 ans", titreSection: "Des parcours pensés pour les humains… ou pour les agents IA ?", question: "Comment vois-tu l'e-commerce dans 3 ans ?", reponse: "Assez compliqué de me faire un avis tranché, mais j'espère qu'en tant que marketeur on travaillera toujours sur des parcours client humains… alors que les agents IA menacent le trafic humain sur les sites. Est-ce que demain on devra tout imaginer pour une lecture par les machines ? Les robots ?" },
      { section: "conseil", titreSection: "Le conseil de Baptiste pour se lancer", question: "Ton conseil à quelqu'un qui veut se lancer ?", titre: "Ne pas avoir d'a priori et se mettre à la place du client.", reponse: "Et aimer analyser les chiffres : c'est ce qui assoit sa posture, ce qui fait apprendre tous les jours." },
      { section: "Sa secret sauce", titreSection: "Être un caméléon", question: "Ta secret sauce ?", reponse: "Je dirais qu'il faut être un caméléon : s'adapter aux situations, se mettre « à la place de », s'adapter aux profils des gens avec qui on travaille, vulgariser le digital et apprendre des choses aux gens. Ça permet pour moi d'embarquer tous les interlocuteurs vers un objectif commun. Mon hack, comme dans tout : être proactif, aller voir les gens qui peuvent nous faire avancer, ceux qui ont les infos, les chiffres. Être en contact avec beaucoup de corps de métier différents enrichit vraiment l'évolution pro." },
      { section: "Waouh ou aïe ?", titreSection: "Prototyper vite sans oublier l'humain", question: "Face au futur du digital : waouh ou aïe ?", reponse: "Les deux. Waouh pour la vitesse à laquelle on peut désormais prototyper et tester des idées. Aïe si on oublie que derrière chaque session, il y a un humain avec ses doutes, ses émotions et ses contraintes réelles." },
      { section: "hottake", titreSection: "Comment Baptiste voit l'IA dans le CRO", question: "Franchement, on n'en fait pas trop avec l'IA ?", oui: "Si on en oublie que derrière chaque session, il y a un humain avec ses doutes, ses émotions et ses contraintes réelles. Demain, le défi sera de ne pas concevoir des parcours uniquement pensés pour les robots et les agents IA, au détriment de l'humain.", non: "Quand elle permet de prototyper, tester des idées plus vite et gagner en vélocité au quotidien." },
      { section: "Et demain ?", titreSection: "Où Baptiste se voit dans 3 à 5 ans", question: "Où te vois-tu dans 3 à 5 ans ?", reponse: "Je ne m'étais jamais imaginé travailler dans le crédit et l'assurance. Pourtant, aujourd'hui, j'apprécie les défis à relever dans ce secteur, ce qui ne m'empêche pas d'avoir la curiosité de découvrir autre chose. Je me verrais bien changer de secteur d'activité, dans le e-commerce, pour travailler des expériences et des problématiques client différentes. Je suis curieux et j'essaie de ne pas avoir d'a priori. J'aimerais aussi faire mes preuves afin d'avoir l'opportunité d'aller travailler à l'étranger et d'améliorer mon niveau d'anglais. Les secteurs du sport, de l'outdoor, du voyage ou des transports m'attirent particulièrement, idéalement avec une dimension écoresponsable. Étant moi-même pratiquant (marathon, trail, bivouac en autonomie, bikepacking), je connais la réalité du terrain et l'exigence que l'on attend du matériel et des parcours d'achat dans ces univers." },
      { section: "Libre antenne", titreSection: "Pourquoi un test gagnant ne doit pas dormir dans le backlog", question: "Le CRO sans quoi, ce n'est plus du CRO ?", reponse: "Le CRO sans mise en production rapide, ce n'est plus du CRO. Laisser un test gagnant dormir six mois dans un backlog, c'est se priver de gains immédiats et prendre le risque de livrer une expérience déjà périmée." }
    ],
    marques: ["Cofidis", "Bonduelle"],
    outils: [
      { nom: "Figma", usage: "Cartographier les parcours et les nombreuses pages qui les composent" },
      { nom: "Piano Analytics", usage: "Avec les web analysts, une source inépuisable d'apprentissages ; l'extension Chrome donne les données d'une page en un clic" },
      { nom: "AB Tasty", usage: "Des petits tests nécessitant peu de développement" },
      { nom: "Son téléphone", usage: "Une vision mobile / app first", horsPage: true },
      { nom: "IA", usage: "Elle l'assiste de plus en plus au quotidien" },
      { nom: "Simulateur de téléphone", usage: "Visualiser les pages web sous un vrai format mobile, même si ça ne vaut pas un vrai test mobile ; sa capture d'écran sert à partager avec les collègues ou à faire des présentations avec le mockup mobile" }
    ],
    mentors: [
      { nom: "Jérémie Cayla", relation: "mentor", expertise: "", organisation: "Bonduelle", citation: "Mon tuteur d'alternance en master, qui m'a permis de comprendre que j'avais trouvé ma voie. C'est avec lui que j'ai commencé à apprendre le rôle d'expert digital.", lienLinkedin: "", photo: "images/inspirations/jeremie-cayla.jpg" }
    ],
    ressources: [
      { titre: "Génération IA", type: "newsletter", auteur: "Benoît Raphaël", lien: "", image: "images/logos/generationia.webp", raison: "Newsletter pour progresser en culture IA.", relation: "recommends" },
      { titre: "Unite", type: "event", auteur: "Kameleoon", lien: "", image: "images/logos/unite.webp", raison: "Un événement majeur de l'expérimentation, pour compléter sa veille.", relation: "recommends" },
      { titre: "CX Circle", type: "event", auteur: "Contentsquare", lien: "", image: "images/logos/cx-circle.webp", raison: "Un événement majeur de l'expérimentation, pour compléter sa veille.", relation: "recommends" }
    ],
    sujets: ["IA", "Vibe Experimentation", "Agents IA", "Web analyse", "Priorisation"],
    methode: null,
    aRetenir: { synthese: true, points: [{ titre: "Pas d'a priori.", texte: "Ce sont souvent les petites variations de parcours qui donnent les plus gros gains." }, { titre: "Être un caméléon.", texte: "S'adapter à chaque interlocuteur et vulgariser le digital pour embarquer tout le monde." }, { titre: "Livrer vite.", texte: "Un test gagnant qui dort six mois dans un backlog, ce sont des gains perdus." }] },
    motsCles: ["Mise en production rapide"]
  },
  {
    slug: "chaza-shqeif",
    metier: "cro",
    nom: "Chaza Shqeif",
    poste: "Spécialiste CRO & Product",
    entreprise: "",
    entrepriseMasquee: true,             // Confidentialité stricte : aucun employeur, passé ou actuel, ni montant. Seule formule autorisée par Chaza : « un e-commerce de cosmétique naturelle à plusieurs millions de visiteurs par mois »
    typeProfil: "annonceur",
    secteur: "",
    date: "2026-12-04",                  // À CONFIRMER par Robin (date de publication)
    promo: "2026",
    numero: 5,                           // NextGen #05 dans le post LinkedIn de Robin
    featured: true,
    photo: "images/interviews/chaza-shqeif.jpg",
    photos: [],
    lienLinkedin: "https://fr.linkedin.com/in/chaza-shqeif",
    expertises: ["CRO", "Product", "Experimentation"],
    citation: "Je ne cherche pas un test positif. Je cherche où il est positif.",
    accroche: "Ce n'est pas parce qu'un produit est beau qu'il est compris.",
    intro: "Chaza Shqeif est spécialiste CRO & Product. Après un master en gestion de projets culturels et des années dans la culture, elle a suivi un bootcamp Product Owner, puis piloté la feuille de route CRO d'un e-commerce de cosmétique naturelle. Sa méthode « Diagnostic-First » part toujours d'un problème prouvé. Sa conviction : pas de CRO sans écoute.",
    careerPath: [
      { etape: "Université Bordeaux Montaigne", type: "formation", detail: "Master gestion de projets culturels" },
      { etape: "Secteur culturel", type: "experience", detail: "Projets culturels et associatifs", phase: "Culture", anonyme: true },
      { etape: "Oreegami", type: "formation", detail: "Bootcamp Product Owner", phase: "Reconversion" },
      { etape: "E-commerce de cosmétique naturelle", type: "experience", detail: "Product Owner & spécialiste CRO", phase: "CRO", anonyme: true }
    ],
    reponses: [
      { section: "parcours", question: "Formation", reponse: ["Master gestion de projets culturels · Université Bordeaux Montaigne", "Bootcamp Product Owner · Oreegami", "Conversion Optimization (Google), Heuristic Evaluation (CXL), GA4"] },
      { section: "parcours", question: "Expériences", reponse: ["Projets culturels et associatifs", "Product Owner & spécialiste CRO · e-commerce de cosmétique naturelle à plusieurs millions de visiteurs par mois"] },
      { section: "Son parcours", titreSection: "De la culture au CRO : le parcours de Chaza", question: "Ton parcours et ta formation ?", reponse: "Mon parcours n'est pas classique. J'ai fait un master en gestion de projets culturels à l'Université Bordeaux Montaigne, puis j'ai travaillé dans la culture. Ce métier m'a appris à mettre le public au centre, et à faire travailler ensemble des gens très différents. C'est le cœur du CRO. J'ai suivi un bootcamp Product Owner chez Oreegami. Puis je suis entrée dans un e-commerce de cosmétique naturelle à plusieurs millions de visiteurs par mois, comme Product Owner et spécialiste CRO. J'y ai construit et piloté la feuille de route CRO avec les équipes UX, e-merchandising et dev, et lancé une trentaine de tests A/B en un an et demi." },
      { section: "declic", titreSection: "Comment Chaza est arrivée dans le CRO", question: "Quel a été ton déclic ?", reponse: "Le déclic est venu quand j'ai découvert l'UX et l'agilité. J'ai eu une sensation de déjà-vu. Dans les projets culturels et associatifs, on fait la même chose : on essaie, on écoute le public, on ajuste. L'UX et l'agilité, c'est ça, avec des données en plus. Je n'ai pas changé de valeurs, j'ai changé d'outils." },
      { section: "La leçon apprise sur le tas", titreSection: "Apprendre à traduire", question: "Ce que tu as appris sur le tas ?", reponse: "Traduire. Un même test, je devais l'expliquer à l'équipe UX, à l'e-merchandising et aux dev, chacun avec ses mots et ses priorités. J'ai même appris un peu de code (HTML, CSS, JavaScript) pour mieux travailler avec les dev. En sortant d'un master culture, je ne l'aurais jamais imaginé !" },
      { section: "Sa plus belle réussite", titreSection: "Une recherche qui montre les best-sellers en image", question: "Ta réussite préférée ?", reponse: "Ma réussite préférée part d'une phrase. Les avis clients et les retours NPS répétaient : « je ne trouve pas ». Les chiffres allaient dans le même sens : peu de clics sur les suggestions de recherche, beaucoup de recherches sans résultat. Et les heatmaps montraient que les gens se jetaient sur la barre de recherche. En regardant les mots les plus cherchés, j'ai compris que les gens savaient très bien ce qu'ils voulaient : les produits phares. Le problème venait de la réponse du site. On montrait du texte. J'ai testé les best-sellers en image contre du texte : +2 % de CA par visite, et le taux de clic sur la recherche est passé d'environ 5 % à 8 %." },
      { section: "Son plus gros défi", titreSection: "Remettre de l'ordre dans le panier", question: "Le projet qui t'a le plus challengée ?", reponse: "Le panier. Il affichait trois prix en même temps, tous en gras : total, TVA, livraison. Les gens étaient perdus. J'ai remis de l'ordre dans ces prix. Et j'ai ajouté une barre qui montre combien il manque pour la livraison gratuite quand on est en dessous. Une aide pour ajouter un produit, pas une pression pour acheter. Résultat : +5 % de passage au paiement, +3 % de CA sur desktop, et un panier moyen en hausse sur tous les segments. Ce que j'en ai appris : conversion, panier moyen et fréquence d'achat sont trois leviers différents. Il faut savoir lequel on vise avant de tester." },
      { section: "Un échec qui l'a fait grandir", titreSection: "Un test perdant qui change de cap", question: "Un échec qui t'a appris ?", reponse: "On a déplacé le bouton « ajouter au panier » sur les fiches produit afin de mettre en avant la livraison. Aucun effet. Ce test nous a montré que le bouton n'était pas le problème. Les gens ne comprenaient déjà pas assez le produit pour l'acheter. Alors on a changé de cap : on a remplacé les longues descriptions par les bénéfices clés, faciles à lire. Un test perdant qui change la direction du programme vaut plus qu'un test gagnant à +0,5 %." },
      { section: "Sa plus grande surprise", titreSection: "Gagnant sur mobile, perdant sur desktop", question: "Ta plus grande surprise ?", reponse: "Le test sur la recherche. +2 % au global… mais +4 % sur mobile et −4 % sur desktop. La même idée gagnait sur un écran et perdait sur l'autre. Si on avait tout déployé, on aurait perdu de la valeur sur la moitié du trafic. On l'a déployé seulement sur mobile. Depuis, je ne cherche plus un test positif. Je cherche où il est positif." },
      { section: "Sa définition du CRO", titreSection: "Trouver où le parcours casse, et pour qui", question: "Ta définition du CRO et ses challenges ?", reponse: "Le CRO, c'est trouver où le parcours casse, pour qui, et comment le réparer. Le plus gros challenge, c'est de prioriser. On a toujours trop d'idées ! Le risque, c'est de tester ce qui est facile et rapide à mettre en place au lieu de ce qui compte pour l'entreprise. C'est pour cette raison que j'adapte ma matrice de priorisation aux objectifs visés. Le deuxième challenge, c'est l'analyse : un chiffre global peut cacher un gagnant et un perdant." },
      { section: "Ses inspirations", titreSection: "Qui inspire Chaza", question: "Qui t'inspire ?", reponse: "Lucia van den Brink. Elle a cofondé Women in Experimentation, une communauté de femmes dans l'expérimentation, et fondé The Initial. Elle enseigne aussi chez CXL, où j'ai suivi ma formation en expérimentation. Elle m'inspire parce qu'elle construit du collectif dans un métier encore très masculin. Les contenus que je recommande : CXL, la newsletter Wetalk, Nielsen Norman Group, Baymard Institute, Reforge, The Rundown AI, les réseaux sociaux (c'est important de savoir ce qui se dit sur votre secteur), et par-dessus tout : les avis clients de votre propre site, c'est la ressource la plus précieuse." },
      { section: "mindset", titreSection: "La philosophie de Chaza", titre: "Ce n'est pas parce qu'un produit est beau qu'il est compris.", auteur: "Chaza Shqeif", reponse: "Si les gens ne comprennent pas le produit, ils ne l'achètent pas. L'utilisateur doit rester au centre." },
      { section: "La tendance qui l'enthousiasme", titreSection: "L'IA pour lire les retours clients", question: "La tendance qui t'enthousiasme ?", reponse: "L'IA pour lire les retours clients. Trier des milliers d'avis et repérer les phrases qui reviennent, en quelques minutes. Avant, on n'avait pas le temps. Maintenant, on n'a plus d'excuse pour ne pas écouter." },
      { section: "L'e-commerce dans 3 ans", titreSection: "Le CRO, de « bonus » à « indispensable »", question: "L'e-commerce dans 3 ans ?", reponse: "La publicité coûte de plus en plus cher, et le GEO prend de plus en plus de place. Les marques ne pourront plus seulement acheter du trafic. Elles devront mieux convertir celui qu'elles ont déjà. Le CRO va passer de « bonus » à « indispensable »." },
      { section: "Le mythe à déconstruire", titreSection: "Le CRO n'est pas une liste de bonnes pratiques", question: "Le mythe à déconstruire ?", reponse: "« Le CRO, c'est appliquer des bonnes pratiques. » Une bonne pratique, c'est ce qui a marché chez quelqu'un d'autre. Sur un même site, la même idée peut gagner sur mobile et perdre sur desktop. Pour moi, le CRO sert d'abord à réduire les risques : vérifier une idée avant de la déployer partout." },
      { section: "Ses KPI", titreSection: "Les KPI selon Chaza : le préféré, le négligé, le mal utilisé", question: "Tes KPI ?", reponse: ["Le préféré : le CA par visite, toujours découpé par segment (mobile, desktop, première visite, clientèle fidèle…).", "Le plus négligé : le panier moyen. Le panier moyen et la fréquence d'achat sont des leviers à part entière.", "Le plus mal utilisé : le taux de conversion seul. On peut le faire monter en vendant moins cher… et perdre de l'argent."] },
      { section: "Ce qu'elle changerait", titreSection: "Une communauté CRO pour les profils intermédiaires", question: "Ce que tu changerais ?", reponse: "Il manque une vraie communauté CRO pour les profils entre junior et confirmé·e. On a passé les bases, on n'est pas encore expert·e, et c'est là qu'on a le plus de questions." },
      { section: "Et demain ?", titreSection: "Où Chaza se voit dans 3 à 5 ans", question: "Où te vois-tu dans 3 à 5 ans ?", reponse: "En freelance, aux côtés des entreprises à impact, responsables et engagées. Elles paient cher pour attirer des visiteurs, et en perdent beaucoup en route. Je veux les aider à mieux convertir le trafic qu'elles ont déjà. Pour passer au niveau d'après, je veux approfondir la discovery et la recherche utilisateur, progresser en data analytics, et apprendre le métier d'entrepreneure." },
      { section: "conseil", titreSection: "Le conseil de Chaza pour se lancer", question: "Ton conseil ?", titre: "Si vous venez d'un autre métier, ne le cachez pas.", reponse: "Moi, je viens de la culture. C'est là que j'ai appris à mettre le public au centre, et c'est devenu ma force en CRO. Et commencez par parler à vos utilisateurs et lire les avis clients, ce sont des mines d'or." },
      { section: "Sa secret sauce", titreSection: "Lire chaque résultat par segment", question: "Ta secret sauce et ton hack ?", reponse: "Je lis chaque résultat par segment avant de dire « ça marche » : mobile, desktop, nouveau visiteur, client récurrent. C'est souvent là que se cachent les vraies réponses. Mon hack pour progresser vite : tenir un carnet de tests. Pour chaque test : l'idée, le résultat, et ce que j'en ai appris. Et relire surtout les tests perdants : ils en apprennent plus que les victoires." },
      { section: "Sans filtre", titreSection: "Un beau site ne fait pas vendre", question: "Ce que tout le monde croit, et qui est faux ?", reponse: "Qu'un beau site fait vendre. Beau ne veut pas dire clair. Si les gens ne comprennent pas le produit, le plus beau design du monde ne les fera pas acheter. Et ce que personne n'ose dire : pour commencer le CRO, pas besoin d'attendre d'avoir beaucoup de moyens. Lire les avis clients, c'est gratuit. Et c'est souvent là que tout commence." },
      { section: "L'IA, on en fait trop ?", titreSection: "L'IA sans la vision à 360°", question: "L'IA, on en fait trop ?", reponse: "Un peu, oui. L'IA aide à aller plus vite : trier des avis, repérer ce qui revient, préparer des hypothèses. Mais c'est en croisant avec les chiffres, les heatmaps, les enregistrements et les objectifs qu'on vise en interne qu'on décèle un problème. L'IA, c'est un bon outil, mais n'a pas la vision à 360° qu'un humain peut avoir." },
      { section: "Le CRO, un travail d'atelier", titreSection: "Le CRO, c'est du sur-mesure", question: "Libre antenne", reponse: "J'ai une activité créative, je fais des œuvres à la main. Je vois le CRO comme un travail d'atelier. On observe la matière avant de la modeler. On fabrique ses propres outils, comme mon framework de priorisation. On retouche une œuvre plusieurs fois. Finalement le CRO, c'est du sur-mesure !" },
      { section: "Libre antenne", titreSection: "Pourquoi le CRO ne va pas sans écoute", question: "Le CRO sans quoi, ce n'est plus du CRO ?", reponse: "Le CRO sans écoute, ce n'est plus du CRO. Écouter ce que les gens disent, et regarder ce qu'ils font." }
    ],
    marques: [],
    outils: [],
    mentors: [
      { nom: "Lucia van den Brink", relation: "inspired_by", expertise: "Experimentation", organisation: "Women in Experimentation", citation: "Elle a cofondé Women in Experimentation, une communauté de femmes dans l'expérimentation, et fondé The Initial. Elle enseigne aussi chez CXL, où j'ai suivi ma formation en expérimentation. Elle m'inspire parce qu'elle construit du collectif dans un métier encore très masculin.", lienLinkedin: "", photo: "images/inspirations/lucia-van-den-brink.jpg" }
    ],
    ressources: [
      { titre: "CXL", type: "website", auteur: "", lien: "https://cxl.com/", image: "images/logos/cxl.webp", raison: "Où Chaza a suivi sa formation en expérimentation.", relation: "recommends" },
      { titre: "Wetalk", type: "newsletter", auteur: "", lien: "https://welyft.substack.com/", image: "images/logos/wetalk.webp", raison: "", relation: "recommends" },
      { titre: "Nielsen Norman Group", type: "website", auteur: "", lien: "https://www.nngroup.com/", image: "images/logos/nngroup.webp", raison: "", relation: "recommends" },
      { titre: "Baymard Institute", type: "website", auteur: "", lien: "https://baymard.com/", image: "images/logos/baymard.webp", raison: "", relation: "recommends" },
      { titre: "Reforge", type: "website", auteur: "", lien: "https://www.reforge.com/", image: "images/logos/reforge.webp", raison: "", relation: "recommends" },
      { titre: "The Rundown AI", type: "newsletter", auteur: "", lien: "https://www.therundown.ai/", image: "images/logos/rundown-ai.webp", raison: "", relation: "recommends" }
    ],
    sujets: ["Priorisation", "Segmentation", "Voix du client", "IA", "Reconversion"],
    methode: { titre: "Diagnostic-First", synthese: false, etapes: [
      { titre: "Diagnostic", texte: "Les chiffres, un audit UX, et la voix des clients (avis, verbatims). Le mieux est de prévoir un temps pour s'entretenir avec des vrais utilisateurs, c'est de l'or." },
      { titre: "Priorisation", texte: "Avec un framework de priorisation conçu selon l'objectif business et l'étape du funnel. On ne choisit pas au feeling." },
      { titre: "Test A/B", texte: "" },
      { titre: "Itération", texte: "On déploie ce qui marche, et on note ce qu'on apprend, même quand ça perd." }
    ] },
    aRetenir: { synthese: true, points: [{ titre: "Partir d'un problème prouvé.", texte: "Chiffres, audit UX et voix des clients avant toute solution." }, { titre: "Lire par segment.", texte: "Un résultat global peut cacher un gagnant sur mobile et un perdant sur desktop." }, { titre: "Assumer son parcours.", texte: "Venir d'un autre métier, comme la culture, peut devenir une force en CRO." }] },
    motsCles: ["Écoute"]
  },
  {
    slug: "laurine-perris",
    metier: "analytics",
    nom: "Laurine Perris",
    poste: "Consultante confirmée Data & Optimisation",
    entreprise: "Welyft",
    typeProfil: "agence",
    secteur: "Agence data marketing",
    date: "2026-12-04",                  // À CONFIRMER par Robin (date de publication)
    promo: "2026",
    numero: 7,                           // À CONFIRMER par Robin
    featured: true,
    photo: "images/interviews/laurine-perris.jpg", // source 200×200 : une photo plus grande serait plus nette
    photos: [],
    lienLinkedin: "https://fr.linkedin.com/in/laurine-perris-71464b174",
    expertises: ["CRO", "Data"],
    citation: "Le CRO sans méthodologie, ce n'est plus du CRO.",
    accroche: "Ce sont vraiment les process qui permettent de garder le cap.",
    intro: "Laurine Perris est consultante confirmée Data & Optimisation chez Welyft. Formée à l'IAE de Lille puis à Skema, elle a fait ses armes en alternance chez Decathlon Pro et Sisley avant de rejoindre l'agence pour approfondir le CRO et la data. Sa conviction : la rigueur des process permet de profiter de l'IA sans sacrifier la fiabilité.",
    careerPath: [
      { etape: "IAE de Lille", type: "formation", detail: "Master" },
      { etape: "Skema", type: "formation", detail: "Master spécialisé Marketing Data" },
      { etape: "Decathlon Pro", type: "experience", detail: "E-merchandiser en alternance" },
      { etape: "Sisley", type: "experience", detail: "Cheffe de projet digital analytics en alternance" },
      { etape: "Welyft", type: "experience", detail: "Consultante confirmée Data & Optimisation", phase: "Aujourd'hui" }
    ],
    reponses: [
      { section: "parcours", question: "Formation", reponse: ["Master · IAE de Lille", "Master spécialisé Marketing Data · Skema"] },
      { section: "parcours", question: "Expériences", reponse: ["E-merchandiser en alternance · Decathlon Pro", "Cheffe de projet digital analytics en alternance · Sisley", "Consultante confirmée Data & Optimisation · Welyft"] },
      { section: "Son parcours", titreSection: "De l'alternance à l'agence : le parcours de Laurine", question: "Ton parcours et ta formation ?", reponse: "J'ai fait des études liées au digital depuis ma première année post-bac, mais c'est mon master qui m'a vraiment spécialisée (IAE de Lille), puis mon master spécialisé en Marketing Data (Skema). Des années d'études que j'ai pu faire en alternance : d'abord chez Decathlon Pro en tant qu'e-merchandiser, puis chez Sisley en tant que cheffe de projet digital analytics, 2 expériences qui m'ont permis de voir des univers très différents. Puis j'ai intégré Welyft, car j'avais justement apprécié cette diversité d'expériences et je voulais surtout approfondir les sujets CRO/data." },
      { section: "Son plus gros challenge", titreSection: "Garder de la rigueur quand tout bouge", question: "Le plus gros challenge du CRO ?", reponse: "Garder de la rigueur dans un environnement qui évolue en permanence. Les outils, les contextes clients et les tendances changent vite, et il est facile de se laisser emporter par la nouveauté ou l'urgence au détriment de la qualité des décisions. Ce sont vraiment les process qui permettent de garder le cap : insights solides, hypothèses structurées, grille de priorisation, etc. Ils permettent d'intégrer le meilleur des nouveautés, comme l'IA, sans sacrifier la fiabilité des résultats ni la qualité du travail." },
      { section: "La tendance qui l'enthousiasme", titreSection: "L'IA, bien utilisée", question: "Ce qui t'enthousiasme le plus ?", reponse: "Ce qui m'enthousiasme le plus aujourd'hui, c'est l'IA. C'est le plus gros changement du secteur, et bien utilisée, elle permet d'aller plus vite sans dégrader la qualité. On gagne du temps sur des tâches à faible valeur ajoutée, ce qui en libère pour aller plus loin dans l'analyse et concentrer les efforts là où ils comptent vraiment. Mais la rigueur est essentielle, car on peut faire tout et n'importe quoi. Les process deviennent encore plus importants qu'avant." },
      { section: "conseil", titreSection: "Le conseil de Laurine pour se lancer", question: "Ton conseil pour se lancer ou évoluer ?", titre: "Rester curieux.", reponse: "Le secteur évolue vite, les pratiques aussi, et l'expérience utilisateur doit suivre. Aujourd'hui, les moyens de se former sont nombreux : webinars, articles, communautés, IA... Il ne faut pas hésiter à s'en servir, à tester et à se tenir à jour en continu." },
      { section: "Libre antenne", titreSection: "Pourquoi le CRO ne va pas sans méthodologie", question: "Le CRO sans quoi, ce n'est plus du CRO ?", reponse: "Le CRO sans méthodologie, ce n'est plus du CRO." }
    ],
    marques: ["Welyft", "Decathlon Pro", "Sisley"],
    outils: [
      { nom: "Welyft A/B Tests Identifier", usage: "« En outil, je ne peux que recommander l'extension Welyft ! »" }
    ],
    mentors: [],
    ressources: [],
    sujets: ["IA", "Process", "Priorisation"],
    methode: null,
    aRetenir: { synthese: true, points: [{ titre: "Des process pour garder le cap.", texte: "Insights solides, hypothèses structurées, grille de priorisation." }, { titre: "L'IA, avec rigueur.", texte: "Gagner du temps sur les tâches à faible valeur pour aller plus loin dans l'analyse." }, { titre: "Rester curieux.", texte: "Webinars, articles, communautés, IA : se former en continu." }] },
    motsCles: ["Méthodologie"]
  },
  {
    slug: "fahd-gueddi",
    metier: "analytics",
    nom: "Fahd Gueddi",
    poste: "CRO & E-commerce Data Analyst",
    entreprise: "Inditex (Zara)",        // champ « Entreprise » du formulaire ; il cite Zara dans ses réponses
    marque: "Zara",                      // marque employeuse mise en avant dans le JSON-LD (worksFor = Zara, parentOrganization = Inditex)
    typeProfil: "annonceur",
    secteur: "Mode",
    date: "2026-12-07",                  // À CONFIRMER par Robin (date de publication)
    promo: "2026",
    numero: 8,                           // À CONFIRMER par Robin
    featured: true,
    photo: "images/interviews/fahd-gueddi.jpg", // source 200×200 : une photo plus grande serait plus nette
    photos: [],
    lienLinkedin: "https://www.linkedin.com/in/fahd-gueddi-892023216/",
    expertises: ["CRO", "Data", "E-commerce"],
    citation: "Comprendre avant d'optimiser, tester avant de conclure.",
    accroche: "Derrière chaque chiffre, il y a un utilisateur avec un comportement et des attentes.",
    intro: "Fahd Gueddi est CRO & E-commerce Data Analyst chez Inditex. Passé par la gestion et la comptabilité, puis par l'ISCID-CO et un Mastère Spécialisé Marketing Digital & Data à KEDGE Business School, il a travaillé chez Zara sur l'optimisation du parcours de livraison et du checkout. Sa conviction : comprendre avant d'optimiser, tester avant de conclure.",
    careerPath: [
      { etape: "Gestion et comptabilité", type: "formation", detail: "Formation" },
      { etape: "ISCID-CO", type: "formation", detail: "Marketing et communication digitale" },
      { etape: "KEDGE", type: "formation", detail: "Mastère Spécialisé Marketing Digital & Data" },
      { etape: "Inditex", type: "experience", detail: "CRO & E-commerce Data Analyst · Zara", phase: "Aujourd'hui" }
    ],
    reponses: [
      { section: "parcours", question: "Formation", reponse: ["Formation en gestion et comptabilité", "Marketing et communication digitale · ISCID-CO", "Mastère Spécialisé Marketing Digital & Data · KEDGE Business School"] },
      { section: "parcours", question: "Expériences", reponse: ["Vente de t-shirts en ligne · Amazon Merch", "Optimisation de la performance e-commerce et du parcours utilisateur · Zara"] },
      { section: "Son parcours", titreSection: "De la comptabilité à la data e-commerce : le parcours de Fahd", question: "Ton parcours et ta formation ?", reponse: "Mon parcours académique a commencé par une formation en gestion et comptabilité, qui m'a permis d'acquérir de bonnes bases en analyse et en compréhension des enjeux business. J'ai ensuite progressivement orienté mon parcours vers le marketing et la communication digitale, notamment à travers mes études à l'ISCID-CO, puis mon Mastère Spécialisé en Marketing Digital & Data à KEDGE Business School. Cette évolution m'a permis de développer une double approche : comprendre les enjeux marketing tout en apprenant à exploiter la donnée pour prendre des décisions concrètes. C'est justement cette complémentarité que j'ai pu mettre en pratique dans mes expériences professionnelles, notamment chez Zara, où j'ai travaillé sur l'optimisation de la performance e-commerce et l'amélioration du parcours utilisateur." },
      { section: "declic", titreSection: "Comment Fahd est arrivé dans l'e-commerce", question: "Quel a été ton déclic ?", reponse: "Mon intérêt pour l'e-commerce a commencé assez tôt, avec une première petite expérience sur Amazon Merch, où je vendais des t-shirts en ligne. Cette expérience m'a donné envie d'en apprendre davantage sur la vente en ligne et sur les mécanismes qui influencent les décisions d'achat. Je me suis progressivement intéressé à la compréhension du comportement des consommateurs, notamment à ce qui les pousse à acheter ou, au contraire, à abandonner leur parcours." },
      { section: "La leçon apprise sur le tas", titreSection: "Un chiffre seul ne suffit pas", question: "Ce que tu as appris sur le tas ?", reponse: "J'ai appris qu'un chiffre, à lui seul, ne suffit pas pour tirer une conclusion. Il faut savoir creuser, croiser et mettre en perspective différentes sources de données : leviers marketing, performance e-commerce, performance des produits et comportement des utilisateurs. L'objectif est de comprendre ce qui se cache derrière les résultats, d'identifier les causes et de transformer les analyses en recommandations et solutions concrètes." },
      { section: "Sa plus belle réussite", titreSection: "Le parcours de livraison chez Zara", question: "Ta plus belle réussite ?", reponse: "Je dirais ma contribution à l'amélioration de la performance du parcours e-commerce chez Zara. J'ai notamment travaillé sur l'optimisation du parcours de livraison et l'identification de points de friction dans le tunnel d'achat. C'est une satisfaction de voir que des analyses et des recommandations peuvent se traduire par des améliorations concrètes de l'expérience utilisateur et de la performance business." },
      { section: "Son plus gros défi", titreSection: "Optimiser la livraison et le checkout", question: "Le projet qui t'a le plus challengé ?", reponse: "L'optimisation du parcours de livraison et du checkout a été particulièrement challengeante. Il fallait comprendre les comportements des utilisateurs, analyser différents KPI et identifier les points de friction tout en tenant compte des contraintes opérationnelles. J'ai appris à croiser différentes sources de données et à collaborer avec plusieurs interlocuteurs pour trouver des solutions pertinentes." },
      { section: "Ce que ça lui a appris", titreSection: "Ne pas conclure sur un seul indicateur", question: "Ce que ça t'a appris ?", reponse: "J'ai appris à ne pas tirer de conclusions trop rapidement à partir d'un seul indicateur. Un KPI peut révéler un problème apparent, mais il ne suffit pas toujours à en expliquer la cause. Il faut approfondir l'analyse, vérifier ses hypothèses et croiser différentes données avant de prendre une décision. Cela m'a appris à être plus rigoureux dans mon approche analytique." },
      { section: "Sa plus grande surprise", titreSection: "Chaque détail compte", question: "Ta plus grande surprise ?", reponse: "J'ai été surpris de voir à quel point de petits détails dans une expérience utilisateur peuvent influencer la performance globale d'un site e-commerce. Un élément de réassurance, une information peu claire ou une étape supplémentaire peuvent modifier le comportement d'achat. Cela m'a fait comprendre que chaque détail compte et qu'il faut toujours chercher à comprendre l'utilisateur avant de proposer une optimisation." },
      { section: "Sa définition du CRO", titreSection: "Le CRO, une démarche d'amélioration continue", question: "Quelle est ta définition du CRO ?", reponse: "Pour moi, le CRO est une démarche d'amélioration continue d'un site internet. Elle consiste à analyser les comportements des utilisateurs, identifier les points de friction et optimiser progressivement leur expérience afin d'améliorer la conversion et la performance business. Le tout en s'appuyant sur la data, les tests et une compréhension approfondie des utilisateurs." },
      { section: "Son plus gros challenge", titreSection: "Du test à l'adhésion des équipes", question: "Le plus gros challenge du CRO ?", reponse: "L'un des plus gros challenges est de réussir à transformer une idée d'optimisation en un test concret, puis d'en tirer des enseignements, quel que soit le résultat. Un test négatif n'est pas forcément un échec : il permet d'écarter une hypothèse et d'explorer d'autres pistes d'amélioration. L'autre challenge est de réussir à convaincre les différentes parties prenantes. Une idée peut sembler pertinente, mais il faut savoir la justifier avec des données, construire un argumentaire solide et démontrer sa valeur pour obtenir l'adhésion des équipes." },
      { section: "Ses frameworks", titreSection: "Gestalt, Bastien et Scapin, LIFT : les repères de Fahd", question: "T'appuies-tu sur des méthodes ?", reponse: "Oui, j'essaie de baser mes recommandations sur des éléments concrets plutôt que sur de simples intuitions. Je m'appuie notamment sur des articles scientifiques, des principes d'ergonomie et de psychologie cognitive comme les lois de Gestalt, les principes de Bastien et Scapin, ainsi que la méthode LIFT. Je complète également cette approche par une veille concurrentielle pour identifier les bonnes pratiques du marché et trouver de nouvelles pistes d'optimisation. Ces méthodes me permettent de structurer mes réflexions, de construire des hypothèses solides et de mieux justifier mes recommandations auprès des équipes." },
      { section: "Sa stack", titreSection: "De l'observation à l'action : les outils de Fahd", question: "Quels outils garderais-tu ?", reponse: "GA4 pour analyser les comportements et les parcours utilisateurs. Hotjar pour comprendre les interactions grâce aux heatmaps et aux enregistrements de sessions. Power BI pour croiser différentes sources de données et visualiser les performances. Excel pour explorer, manipuler et approfondir rapidement les données. Similarweb pour la veille concurrentielle et l'analyse des tendances de trafic. Et côté méthodologie, je garderais la matrice PIE pour prioriser les optimisations. Pour moi, l'intérêt n'est pas d'avoir le plus d'outils possible, mais de savoir les combiner pour passer de l'observation à l'analyse, puis à l'action." },
      { section: "Ses inspirations", titreSection: "Où Fahd va chercher l'inspiration", question: "Qui ou quoi t'inspire ?", reponse: ["Une intervenante lors d'un cours à KEDGE Business School m'a particulièrement marqué. Elle m'a permis d'avoir une vision beaucoup plus claire et concrète du CRO. Avant cela, le domaine me paraissait assez vaste et parfois difficile à appréhender. Son approche pédagogique m'a aidé à mieux comprendre sa logique, ses enjeux et surtout sa dimension très concrète dans l'amélioration de l'expérience utilisateur et de la performance e-commerce.", "Je m'intéresse particulièrement aux articles scientifiques et aux études portant sur les facteurs qui influencent la conversion en e-commerce : psychologie du consommateur, biais cognitifs, ergonomie et expérience utilisateur. Ce que je trouve intéressant, c'est que ces recherches s'appuient souvent sur des études empiriques et des expérimentations qui permettent de confronter les théories à des résultats observés. L'objectif est ensuite de comprendre comment appliquer ces enseignements concrètement à l'optimisation des sites e-commerce."] },
      { section: "mindset", titreSection: "La phrase qui guide Fahd", titre: "Chaque tentative te rapproche un peu plus de là où tu veux aller.", auteur: "", reponse: "" },
      { section: "La tendance qui l'enthousiasme", titreSection: "L'IA au service de la compréhension des utilisateurs", question: "La tendance qui t'enthousiasme ?", reponse: "L'utilisation de l'intelligence artificielle dans l'analyse des comportements utilisateurs et la personnalisation des expériences e-commerce. Je trouve intéressant de voir comment la Data et l'IA peuvent permettre de mieux comprendre les attentes des consommateurs et de proposer des expériences toujours plus pertinentes." },
      { section: "L'e-commerce dans 3 ans", titreSection: "Des expériences plus personnalisées, fluides et intelligentes", question: "Comment vois-tu l'e-commerce dans 3 ans ?", reponse: "Je pense que le e-commerce va évoluer vers des expériences de plus en plus personnalisées, fluides et intelligentes. L'IA prendra une place importante, aussi bien dans la recommandation de produits que dans l'accompagnement des consommateurs et l'optimisation des parcours d'achat. La compréhension du comportement utilisateur et l'exploitation de la Data resteront essentielles." },
      { section: "Le mythe à déconstruire", titreSection: "Changer la couleur d'un bouton ne suffit pas", question: "Le mythe à déconstruire ?", reponse: "On pense souvent qu'il suffit de modifier un bouton, une couleur ou un élément sur un site pour améliorer la conversion. En réalité, une optimisation ne doit jamais reposer uniquement sur une intuition. Il faut d'abord comprendre le comportement des utilisateurs, identifier un véritable point de friction, formuler une hypothèse et la tester." },
      { section: "Ses KPI", titreSection: "Le taux de conversion, mais jamais seul", question: "Ton indicateur préféré ?", reponse: ["Mon indicateur préféré reste le taux de conversion, car il permet de mesurer la capacité d'un site à transformer son trafic en clients. Cependant, je pense qu'il ne faut jamais l'analyser seul.", "Le taux d'ajout au panier et les différentes étapes du tunnel de conversion sont également essentiels pour comprendre où se situent les points de friction et identifier les opportunités d'amélioration."] },
      { section: "Ce qu'il changerait", titreSection: "Moins d'intuitions, plus de compréhension des utilisateurs", question: "Ce que tu aimerais voir changer ?", reponse: "J'aimerais voir davantage de décisions basées sur la compréhension réelle des utilisateurs plutôt que sur des intuitions ou des tendances du marché. On cherche parfois à reproduire ce que font les concurrents, alors que chaque audience et chaque parcours sont différents. Je pense qu'il faut davantage encourager l'expérimentation, le partage des apprentissages et l'amélioration continue." },
      { section: "Sans filtre", titreSection: "Un bon taux de conversion ne fait pas une bonne expérience", question: "Ce que personne n'ose dire ?", reponse: "On parle énormément de performance et de KPI, mais derrière chaque chiffre, il y a un utilisateur avec un comportement et des attentes. Un bon taux de conversion ne signifie pas forcément que l'expérience est bonne. Il faut regarder au-delà des chiffres et comprendre ce qui se passe réellement sur le parcours client." },
      { section: "Waouh ou aïe ?", titreSection: "Plutôt waouh, avec un regard critique", question: "Face au futur du digital : waouh ou aïe ?", reponse: "Plutôt « waouh », parce que les possibilités offertes par la Data et l'IA sont immenses. On va pouvoir mieux comprendre les comportements, personnaliser les expériences et prendre des décisions plus pertinentes. Mais cela demande aussi de garder un regard critique et de ne pas perdre de vue l'utilisateur." },
      { section: "L'IA, on en fait trop ?", titreSection: "L'IA ne remplace pas la réflexion humaine", question: "L'IA, on en fait trop ?", reponse: "Je pense qu'il y a parfois beaucoup d'effet de mode autour de l'IA. Elle est devenue incontournable dans les discussions, mais elle ne remplace ni la réflexion humaine ni la compréhension du business. Pour moi, c'est avant tout un outil qui permet de gagner du temps, d'aller plus loin dans l'analyse et d'explorer de nouvelles pistes. Le plus important reste de savoir pourquoi et comment on l'utilise." },
      { section: "Et demain ?", titreSection: "Où Fahd se voit dans 3 à 5 ans", question: "Où te vois-tu dans 3 à 5 ans ?", reponse: ["Dans 3 à 5 ans, j'aimerais évoluer vers un poste avec davantage de responsabilités, à la croisée de la Data, de l'E-commerce Analytics et du CRO. Je souhaite pouvoir intervenir sur toute la chaîne de valeur de la donnée : de sa collecte et son analyse avec des outils comme SQL et Python, à la création de dashboards et au pilotage de stratégies d'optimisation. Mon objectif est de prendre part aux décisions stratégiques et de transformer les données en leviers concrets de performance business.", "J'aimerais continuer à développer mon expertise en Data, notamment en analyse statistique, en création de dashboards et en exploitation des données pour répondre à des problématiques business. Je souhaite également approfondir mes compétences en CRO et en expérimentation, particulièrement sur la conception et l'analyse des tests A/B. Rejoindre un cabinet de conseil serait un véritable atout pour moi, car cela me permettrait de travailler sur des secteurs, des projets et des problématiques variés.", "Je serais particulièrement intéressé par une entreprise e-commerce dans le secteur du sport, notamment autour du football ou de la boxe, deux univers qui m'intéressent particulièrement. J'aimerais rejoindre une entreprise avec une forte culture Data et expérimentation, où le CRO est considéré comme un véritable levier stratégique de croissance."] },
      { section: "conseil", titreSection: "Le conseil de Fahd pour se lancer", question: "Ton conseil à quelqu'un qui veut se lancer ?", titre: "Rester curieux et ne pas se limiter aux outils.", reponse: "Il faut comprendre le comportement des utilisateurs, apprendre à analyser les données et surtout développer son esprit critique. Les outils s'apprennent, mais savoir poser les bonnes questions et comprendre ce qui se cache derrière les chiffres fait vraiment la différence." },
      { section: "Sa secret sauce", titreSection: "Ne jamais s'arrêter à un KPI", question: "Ta secret sauce ?", reponse: "Ma curiosité et ma capacité à creuser les chiffres. Je ne m'arrête jamais à un KPI : j'essaie de comprendre ce qui explique le résultat, de croiser différentes données et de trouver des pistes d'amélioration concrètes." },
      { section: "Son hack pour progresser", titreSection: "Pratiquer sur des cas concrets", question: "Ton hack pour progresser vite ?", reponse: "Pratiquer sur des cas concrets. Analyser régulièrement des sites e-commerce, observer les parcours utilisateurs, repérer les points de friction et imaginer des hypothèses d'amélioration. Il faut aussi apprendre à remettre en question ses propres idées et accepter que les tests ne donnent pas toujours les résultats attendus : chaque résultat est une occasion d'apprendre." },
      { section: "Le CRO, au croisement des disciplines", titreSection: "Try, fail, learn, repeat", question: "Libre antenne", reponse: "Je pense qu'il est important de rappeler que le CRO ne se limite pas à améliorer un taux de conversion. C'est une approche qui se situe à la croisée de la Data, du marketing, de l'UX et de la compréhension humaine. Ce qui me plaît particulièrement dans ce domaine, c'est qu'on apprend en permanence : chaque analyse, chaque test, même lorsqu'il ne donne pas le résultat attendu, permet de progresser. Je suis encore au début de mon parcours, mais j'ai envie de continuer à apprendre, à explorer différents secteurs et à relever de nouveaux défis. Ma devise reste simple : Try, fail, learn, repeat." },
      { section: "Libre antenne", titreSection: "Pourquoi le CRO ne va pas sans l'utilisateur ni la Data", question: "Le CRO sans quoi, ce n'est plus du CRO ?", reponse: "Le CRO sans compréhension de l'utilisateur et sans Data, ce n'est plus du CRO." }
    ],
    marques: ["Inditex", "Zara"],
    outils: [
      { nom: "Google Analytics", usage: "GA4, pour analyser les comportements et les parcours utilisateurs" },
      { nom: "Hotjar", usage: "Comprendre les interactions grâce aux heatmaps et aux enregistrements de sessions" },
      { nom: "Power BI", usage: "Croiser différentes sources de données et visualiser les performances" },
      { nom: "Excel", usage: "Explorer, manipuler et approfondir rapidement les données" },
      { nom: "Similarweb", usage: "La veille concurrentielle et l'analyse des tendances de trafic" }
    ],
    mentors: [],                         // une intervenante de KEDGE, non nommée dans ses réponses
    ressources: [],                      // il cite des articles scientifiques, sans titre précis
    sujets: ["IA", "Personnalisation", "Psychologie cognitive", "Checkout", "Priorisation"],
    methode: null,
    aRetenir: { synthese: true, points: [{ titre: "Ne jamais s'arrêter à un KPI.", texte: "Creuser, croiser les sources et chercher la cause derrière le chiffre." }, { titre: "Une hypothèse, pas une intuition.", texte: "Partir d'un vrai point de friction, formuler une hypothèse, puis tester." }, { titre: "Try, fail, learn, repeat.", texte: "Un test négatif écarte une hypothèse : c'est déjà un apprentissage." }] },
    motsCles: ["Compréhension utilisateur", "Data"]
  },
  {
    slug: "enora-guillemot",
    metier: "analytics",
    nom: "Enora Guillemot",
    poste: "Consultante confirmée Data & Optimisation",
    entreprise: "Welyft",
    typeProfil: "agence",
    secteur: "Agence data marketing",
    date: "2026-12-07",                  // À CONFIRMER par Robin (date de publication)
    promo: "2026",
    numero: 9,
    featured: true,
    photo: "images/interviews/enora-guillemot.jpg",
    photos: [],
    lienLinkedin: "https://www.linkedin.com/in/enora-guillemot-4b208517b/",
    expertises: ["CRO", "Data"],
    citation: "Le CRO sans enseignements, ce n'est plus du CRO.",
    accroche: "L'IA exécute, l'humain imagine et valide.",
    intro: "Enora Guillemot est consultante confirmée Data & Optimisation chez Welyft, où elle est entrée en alternance avant de signer en CDI. Passée par un DUT à Quimper, une année aux Pays-Bas, l'IAE de Lille (avec une alternance SEO chez Auchan) puis Skema, elle a découvert que le format agence lui correspondait. Sa conviction : un test perdant n'est jamais du temps perdu.",
    careerPath: [
      { etape: "IUT de Quimper", type: "formation", detail: "DUT Techniques de Commercialisation" },
      { etape: "Avans Hogeschool", type: "formation", detail: "DUETI, mobilité aux Pays-Bas" },
      { etape: "IAE de Lille", type: "formation", detail: "Master Marketing Direct et Digital" },
      { etape: "Auchan", type: "experience", detail: "Analyste SEO en alternance", phase: "Alternance" },
      { etape: "Skema", type: "formation", detail: "Mastère spécialisé Manager Marketing Data & Commerce Électronique" },
      { etape: "Welyft", type: "experience", detail: "Consultante confirmée Data & Optimisation", phase: "Aujourd'hui" }
    ],
    reponses: [
      { section: "parcours", question: "Formation", reponse: ["DUT Techniques de Commercialisation · IUT de Quimper", "DUETI (mobilité aux Pays-Bas) · Avans Hogeschool", "Master Marketing Direct et Digital · IAE de Lille", "Mastère spécialisé Manager Marketing Data & Commerce Électronique · Skema"] },
      { section: "parcours", question: "Expériences", reponse: ["Analyste SEO en alternance · Auchan Retail International", "Data & Optimisation Analyste en alternance puis consultante confirmée · Welyft"] },
      { section: "Son parcours", titreSection: "Du commerce au CRO, en passant par le digital", question: "Ton parcours et ta formation ?", reponse: "Ce parcours m'a préparée à mon poste actuel car il m'a permis de me diriger petit à petit vers ce domaine. J'ai commencé très large avec le commerce/marketing, puis j'ai ciblé le marketing digital, et enfin le CRO. Pour me spécialiser, j'ai fait un bac +6 avec un mastère spécialisé, en alternance chez Welyft ! Depuis, je suis toujours chez Welyft en CDI." },
      { section: "declic", titreSection: "Pourquoi Enora a choisi l'agence", question: "Quel a été ton déclic ?", reponse: "J'ai eu un déclic pendant mon alternance chez Auchan Retail International, où j'étais analyste SEO pour les différents pays du groupe. Chaque pays avait son propre site, avec ses problématiques et ses besoins d'accompagnement, et ça m'a beaucoup plu ! J'ai compris que j'aimais jongler entre plusieurs projets, et que l'agence était le bon format pour moi." },
      { section: "La compétence clé", titreSection: "Être multi-casquette", question: "Quelle compétence est la plus utile ?", reponse: "C'est le fait d'être multi-casquette ! Faire du CRO c'est bien, mais avoir des compétences en UX, tracking, dev etc est un vrai plus ! Le poste ne demande pas d'être expert dans ces domaines, mais de comprendre assez pour échanger facilement sur ces sujets." },
      { section: "Sa plus belle réussite", titreSection: "Installer une culture du CRO chez ses clients", question: "Ta plus belle réussite ?", reponse: "Ce dont je suis la plus fière, c'est d'accompagner mes clients, surtout ceux qui partent de zéro. Je les aide à construire leur roadmap d'AB tests/personnalisations, à évangéliser le sujet auprès de leurs équipes et à installer une vraie culture du CRO dans l'entreprise !" },
      { section: "Son projet le plus challengeant", titreSection: "Son premier audit : ne pas se perdre dans la masse d'informations", question: "Le projet le plus challengeant ?", reponse: "Le projet le plus challengeant, ça a été mon premier audit d'un site internet. Pour moi, c'est l'exercice le plus complexe, parce qu'il faut croiser beaucoup de sources : la data avec l'outil de web analytics, les comportements avec l'outil d'analyse UX, les verbatims quand on peut faire des tests utilisateurs, le benchmark, les recommandations... Face à cette masse d'informations, c'est très facile de se perdre et difficile de garder seulement ce qui compte. Il faut que l'ensemble ait du sens et pointe les vrais points de friction. Ce que ça m'a appris : structurer mes idées, garder un esprit critique et savoir raconter une histoire. Sans fil conducteur clair, on peut avoir toutes les informations du monde et ne pas réussir à en tirer des enseignements ni des next steps." },
      { section: "Son plus gros challenge", titreSection: "La priorisation des expériences", question: "Le plus gros challenge du CRO ?", reponse: "Le plus gros challenge que je rencontre dans mes accompagnements, c'est la priorisation des expériences. On a souvent une backlog avec de nombreux tests, poussés par différentes équipes, et chacun considère les siens comme prioritaires. Le risque, c'est de lancer des tests qui manquent d'insights data, sur un scope trop restreint pour obtenir des résultats significatifs, ou très coûteux en développement et en temps pour un impact très faible." },
      { section: "Son process", titreSection: "Prioriser avec la matrice RICE", question: "Un process pour prioriser ?", reponse: "Oui, j'utilise une matrice de priorisation (RICE). Chaque test est évalué sur plusieurs critères : reach, impact, confidence et effort (dev & design). On voit tout de suite quels tests ont le plus de potentiel." },
      { section: "Sa stack", titreSection: "Une stack complémentaire", question: "Ta stack ultime ?", reponse: "C'est compliqué de choisir, j'ai la chance de travailler avec des stacks très différents d'un client à l'autre ! Le stack idéal doit surtout être complémentaire : un outil d'A/B test, un outil de web analytics et un outil d'UX analytics. Bien utilisés ensemble, c'est un combo gagnant !" },
      { section: "Ses inspirations", titreSection: "Wetalk, la newsletter qui donne envie d'en discuter", question: "Quel contenu recommandes-tu ?", reponse: "Je recommande à 100 % la newsletter Wetalk by Welyft ! Et je le dis sans arrière-pensée promo : je la lis assidûment chaque mois. Elle couvre des sujets CRO très variés. La dernière portait sur les best practices CRO pendant la fin d'année, entre le Black Friday et les fêtes. C'est une super source d'inspiration, qui donne envie d'en discuter !" },
      { section: "La tendance qui l'enthousiasme", titreSection: "Conversion Intelligence : l'IA exécute, l'humain valide", question: "La tendance actuelle du e-commerce ?", reponse: "Je pense qu'on est en plein virage IA, et on le ressent très fort depuis quelques mois ! Pour moi, il faut absolument prendre ce virage pour ne pas se laisser distancer. À l'agence, c'est un sujet central : on porte une nouvelle vision, la Conversion Intelligence. L'IA exécute, l'humain imagine et valide. Et pour cela, on a déployé des agents spécialisés à chaque étape du cycle CRO : l'idéation, le développement, le tracking... L'objectif est de gagner du temps sur les tâches fastidieuses pour nous concentrer sur la stratégie." },
      { section: "Le mythe à déconstruire", titreSection: "Un test négatif n'est pas une perte de temps", question: "Une idée reçue que tu entends souvent ?", reponse: "Un AB test négatif n'apporte rien et c'est une perte de temps. Je ne suis pas du tout d'accord, car on en tire toujours des enseignements. Un test perdant nous dit ce qui ne fonctionne pas pour les utilisateurs, et nous permet de mieux comprendre leur comportement. Il peut nourrir nos prochaines hypothèses, et nous permet d'itérer des tests qui seront potentiellement gagnants. On a aussi tendance à oublier qu'un A/B test sert à dérisquer : il évite de lancer directement en prod une feature qui aurait fait baisser les performances." },
      { section: "conseil", titreSection: "Le conseil d'Enora pour se lancer", question: "Ton conseil à quelqu'un qui veut se lancer ?", titre: "La veille, c'est très important !", reponse: "Suivre les acteurs clés sur les réseaux, que ce soit des agences, des influenceurs ou des outils, pour ne rater aucune nouveauté. De plus en plus de personnes parlent de CRO, et bien comprendre l'écosystème dans lequel on travaille, c'est un vrai plus pour se lancer." },
      { section: "Sa secret sauce", titreSection: "Ne pas se limiter à sa roadmap de tests", question: "Ton hack ?", reponse: "J'en parlais au début : être multi-casquette, c'est un vrai plus ! Dès ma première mission tracking, j'ai débloqué un nouveau périmètre qui m'a permis de mieux appréhender les enjeux de mes AB tests. Si tu en as l'occasion, ne te limite pas à ta roadmap de tests !" },
      { section: "Waouh ou aïe ?", titreSection: "Le futur du digital : des sites vraiment personnalisés", question: "Face au futur du digital : waouh ou aïe ?", reponse: "Waouh : j'ai hâte de voir à quoi ressembleront les sites internet de demain ! On a encore beaucoup de chemin à faire avant d'avoir des sites vraiment personnalisés. Aïe : forcément, les évolutions avec l'IA font toujours un peu peur. Mais comme je le disais précédemment, il faut prendre le virage, au risque de prendre du retard !" }
    ],
    marques: ["Welyft", "Auchan"],
    outils: [],
    mentors: [],
    ressources: [
      { titre: "Wetalk", type: "newsletter", auteur: "Welyft", lien: "https://welyft.substack.com/", image: "images/logos/wetalk.webp", raison: "Je la lis assidûment chaque mois. Elle couvre des sujets CRO très variés. La dernière portait sur les best practices CRO pendant la fin d'année, entre le Black Friday et les fêtes. C'est une super source d'inspiration, qui donne envie d'en discuter !", relation: "recommends" }
    ],
    sujets: ["IA", "Conversion Intelligence", "Priorisation", "Audit"],
    methode: null,
    aRetenir: { synthese: true, points: [{ titre: "Un test perdant n'est jamais du temps perdu.", texte: "Il dit ce qui ne fonctionne pas, nourrit les hypothèses suivantes et évite une mise en production risquée." }, { titre: "Être multi-casquette.", texte: "UX, tracking, dev : comprendre assez pour échanger, et ne pas se limiter à sa roadmap de tests." }, { titre: "Prioriser pour ne pas se perdre.", texte: "Une matrice RICE et un fil conducteur clair pour garder ce qui compte." }] },
    motsCles: ["Enseignements"]
  }
];
