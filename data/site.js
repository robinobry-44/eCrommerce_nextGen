/* ==========================================================================
   RÉGLAGES GLOBAUX DU SITE
   Les textes peuvent contenir des balises simples : <strong>, <em>, <br>.
   ========================================================================== */

window.SITE = {
  nom: "#eCROmmerce NextGen",
  nomCourt: "eCROmmerce NextGen", // utilisé dans les <title> et les données structurées
  description: "eCROmmerce NextGen met en lumière la nouvelle génération du CRO et du e-commerce : parcours, méthodes, outils et convictions de ses talents.",

  // Accueil
  accroche: "Leurs parcours, leurs méthodes, leurs convictions.",
  // Mention « Nouveau + nom du dernier talent » sous le bouton du hero. false = seulement les photos (Robin, 2026-12-28). Mettre true pour la réafficher.
  heroNouveau: false,
  // « Top 3 du moment » (offres) : slugs choisis à la main par Robin, dans l'ordre d'affichage (2026-12-28).
  // Une offre archivée est retirée et remplacée par la sélection automatique (entreprise identifiée + logo, CRO d'abord). Liste vide [] = tout automatique.
  top3Offres: ["welyft-consultant-data-optimisation-cro", "balenciaga-stage-e-merchandiser", "viseo-stage-business-analyst-cro"],
  // Bandeau qui défile sous le hero : entreprises des talents (ajoutées automatiquement) + celles-ci (interviews à venir, parcours)
  entreprisesEnPlus: ["Zara", "Cofidis", "Croix-Rouge", "Fitness Park"],
  // Bloc « Ce qui les fait avancer » : pictos des tuiles Outils et Contenus (images dans images/logos/).
  // Outils et contenus cités dans des interviews pas encore en ligne : affichés « en avance de phase ».
  ressourcesAccueil: {
    outils: [["Figma", "figma"], ["Air360", "air360"], ["Contentsquare", "contentsquare"], ["Wingify (VWO)", "vwo"], ["Piano Analytics", "piano"]],
    contenus: [["Génération IA, la newsletter de Flint", "generationia"]]
  },
  baseline: "La nouvelle génération du CRO & e-commerce.",
  sousTitre: "Découvrez les parcours, méthodes et convictions des talents qui font bouger le digital commerce.",
  projetCourt: "Des conversations sans filtre sur leur parcours, leurs réussites, leurs échecs, leurs inspirations et leur vision du e-commerce de demain.",
  promoActuelle: "2026",

  // Adresse publique du site (sans / final) : canoniques, sitemap, aperçus LinkedIn, JSON-LD.
  url: "https://ecrommerce-nextgen.fr",

  // Communauté WhatsApp : false = masquée partout (menu, page, boutons) tant qu'elle n'est pas lancée
  communaute: false,
  // Adresse qui reçoit les propositions de talents (page « Proposer un talent »)
  email: "robin@ecrommerce-nextgen.fr",
  web3formsKey: "2bd7f372-6dee-46ad-928b-586ef01bc966",                   // clé d'accès Web3Forms (https://web3forms.com) : « Proposer un talent » en un clic, reçu par email. Vide = repli sur Tally.
  tally: "X5DGZe",                     // formulaire Tally « Proposer un talent » (https://tally.so/r/X5DGZe)

  // Lien d'invitation du groupe WhatsApp
  whatsapp: "https://chat.whatsapp.com/",
  // Mesure d'audience Umami (sans cookies). Laisser "" pour désactiver.
  umami: "54d4c03c-91d7-4ef1-9fe1-42edb0d71b9d",

  // Newsletter Buttondown : bloc d'inscription affiché en bas de chaque page. Mettre action: "" pour le masquer.
  newsletter: {
    // Pour l'instant (choix de Robin, 2026-12-07) : les emails de la liste d'attente arrivent via Web3Forms (même clé que « Proposer un talent »),
    // sans connexion à Buttondown ni email de confirmation. Pour repasser sur Buttondown : via: "" et remettre l'action ci-dessous.
    via: "web3forms",
    action: "",   // ancien : "https://buttondown.com/api/emails/embed-subscribe/RobinCRO"
    referral: "https://buttondown.com/refer/RobinCRO",
    surtitre: "Newsletter · bientôt",
    titre: "La newsletter arrive bientôt",
    texteCourt: "Inscris-toi pour recevoir le premier numéro et les nouveaux portraits.",
    texte: "Elle n'est pas encore lancée. Inscris-toi sur la liste d'attente pour recevoir le premier numéro et les nouveaux portraits de la Next Gen.",
    bouton: "Rejoindre la liste d'attente",
    merci: "C'est noté, tu es sur la liste d'attente ! Tu recevras le premier numéro dès son lancement."
  },

  liens: {
    linkedin: "https://www.linkedin.com/in/robinaubry",       // profil de l'auteur
    proposerTalent: "https://www.linkedin.com/in/robinaubry"  // bouton « Proposer un talent »
  },

  // Afficher les profils marqués  exemple: true  (mettre false avant la mise en production)
  afficherExemples: false,

  // Recherche + filtres de la page Talents : désactivés tant qu'il y a peu de profils (Robin, 2026-12-07). Mettre true pour les réafficher.
  filtresTalents: false,

  // Filtres de la page Talents (seules les expertises réellement présentes s'affichent)
  expertises: ["CRO", "E-commerce", "UX", "Product", "Data", "Experimentation"],

  // Une page /outils/[slug]/ n'est créée que si l'outil est cité par au moins N talents
  seuilPageOutil: 2,

  footer: {
    signature: "Derrière le micro :",                // suivi du nom de l'auteur, lié à son LinkedIn
    gauche: "#eCROmmerce NextGen — une série de Robin Aubry, CRO · UX · E-commerce @ Air360",
    droite: "#Stay Tuned · prochain portrait à venir…"
  },

  // Page À propos
  apropos: {
    citation: "« Moi, tu ne me parles pas d'<span class=\"pink\">âge</span>. »",
    citationAuteur: "K. Mbappé",
    pourquoi: [
      "<strong>Parce que dans le CRO comme dans l'e-commerce, l'important, ce n'est pas l'âge. C'est ce qu'on a à raconter, à apprendre et à apporter.</strong>",
      "C'est l'état d'esprit de ce format. Avec une ambition simple : <span class=\"hl\">mettre en lumière les talents du CRO et de l'e-commerce.</span>",
      "Une idée qui a germé depuis longtemps et qui voit enfin le jour grâce à une génération de <strong>P'tits CRO(co)</strong> prête à se jeter à l'eau pour partager leur expérience, leur vision et leurs partis pris autour de l'e-commerce, du digital, de la data et de l'IA."
    ],
    pourquoiSujets: ["E-commerce", "Digital", "Data", "IA"], // pastilles sous « L'origine » (À propos)
    maintenant: [
      "Ils sont en pleine <strong>CRO</strong>issance. Ils arrivent dans un e-commerce en pleine transformation.",
      "À l'heure où l'IA redéfinit nos façons de travailler, nos outils et nos process, ils sont peut-être les mieux placés pour repenser les pratiques et imaginer celles de demain.",
      "Il faudra donc compter avec eux. Et c'est précisément pour cela que j'ai envie de leur donner la parole dès aujourd'hui."
    ],
    maintenantCitation: "« La valeur n'attend point le nombre des années. »",
    maintenantAuteur: "P. Corneille, Le Cid",
    format: [
      { titre: "Leur parcours", texte: "Formation, premières expériences, bifurcations." },
      { titre: "Le déclic CRO / e-com", texte: "Ce qui les a fait basculer dans le métier." },
      { titre: "Succès… et échecs", texte: "Les tests gagnants, et ceux qui ont le plus appris." },
      { titre: "Inspirations & toolbox", texte: "Leurs mentors, leurs outils du quotidien." },
      { titre: "L'e-commerce de demain", texte: "Leur vision, leurs partis pris, leur hot take." }
    ],
    // À VALIDER : critères de sélection
    quiEst: [
      "Des talents du CRO et de l'e-commerce, côté annonceur comme côté agence.",
      "Le critère n'est pas l'âge : c'est ce qu'ils ont à raconter, à apprendre et à apporter.",
      "Ils partagent sans filtre leur parcours, leurs réussites, leurs échecs et leur vision de l'e-commerce de demain."
    ],
    auteur: {
      nom: "Robin Aubry",
      titre: "CRO · UX · E-commerce @ Air360",
      poste: "EMEA Partnerships Manager",
      entreprise: "Air360",
      bio: "Il aide les marques à optimiser leur expérience digitale et à augmenter leurs conversions. Auteur de #eCROmmerce NextGen.",
      lieu: "Nantes, France",
      photo: "images/robin-aubry.jpg",
      tags: ["CRO", "UX", "E-commerce", "Partenariats"],
      parcours: [
        { titre: "Air360 · UX Analytics for CRO", detail: "EMEA Partnerships Manager" },
        { titre: "Elevate", detail: "Manager CRO" },
        { titre: "Santéclair", detail: "Responsable Growth & Web analyse" },
        { titre: "Lidl", detail: "Head of Media & Digital" },
        { titre: "Time for the Planet", detail: "" },
        { titre: "Rouen Business School", detail: "Master en Management" }
      ]
    }
  },

  // Témoignages : ne s'affichent qu'à partir de 3 vrais témoignages. Jamais de faux social proof.
  // Format : { citation: "…", nom: "Prénom Nom", role: "Poste @ Entreprise" }
  temoignages: [],

  // ALIAS : regroupe les variantes d'un même nom (casse ignorée). Variante → nom officiel.
  alias: {
    "inditex (zara)": "Inditex",
    "ab tasty": "Wingify (ex AB Tasty)",
    "abtasty": "Wingify (ex AB Tasty)",
    "wingify (ab tasty)": "Wingify (ex AB Tasty)",
    "GA4": "Google Analytics",
    "google analytics 4": "Google Analytics",
    "clarity": "Microsoft Clarity",
    "showroomprive": "Showroomprivé",
    "showroomprive.com": "Showroomprivé",
    "showroomprivé.com": "Showroomprivé",
    "content square": "Contentsquare",
    "looker": "Looker Studio",
    "ecommerce": "E-commerce",
    "e-com": "E-commerce",
    "experimentation": "Experimentation",
    "a/b testing": "Experimentation"
  },

  // Catégorie affichée sous chaque outil dans les toolbox (nom officiel → catégorie)
  categoriesOutils: {
    "Wingify (ex AB Tasty)": "Experimentation",
    "Kameleoon": "Experimentation",
    "Microsoft Clarity": "Experience Analytics",
    "Contentsquare": "Experience Analytics",
    "Hotjar": "Experience Analytics",
    "Piano Analytics": "Web Analytics",
    "Google Analytics": "Web Analytics",
    "Amplitude": "Product Analytics",
    "IBM Cognos": "Business Intelligence",
    "Looker Studio": "Reporting",
    "Figma": "Design",
    "Maze": "User Research",
    "Shopify": "Plateforme e-commerce",
    "Welyft A/B Tests Identifier": "Veille A/B tests",
    "Confluence": "Documentation",
    "Jira": "Gestion de projet",
    "Air360": "Experience Analytics",
    "Lovable": "IA · Design",
    "Claude Design": "IA · Design",
    "Power BI": "Business Intelligence",
    "Excel": "Tableur",
    "Similarweb": "Veille concurrentielle",
    "RICE": "Matrice de priorisation",
    "PIE": "Matrice de priorisation",
    "IA": "Intelligence artificielle",
    "Son téléphone": "Mobile",
    "Simulateur de téléphone": "Extension Chrome"
  },

  // LOGOS LOCAUX : nom officiel (outil, école ou entreprise) → fichier images/logos/<fichier>.webp. Prioritaires sur les logos récupérés par domaine.
  logosMedaillon: ["cofidis", "welyft", "sport2000", "inditex"], // versions recentrées (-med.webp) pour les médaillons des cartes talents
  logosLocaux: {
    "Google Analytics": "google-analytics",
    "KEDGE": "kedge",
    "ISCID-CO": "iscid-co",
    "Power BI": "power-bi",
    "Excel": "excel",
    "EM Strasbourg": "em-strasbourg",
    "BSB Lyon": "bsb",
    "Orange": "orange",
    "Croix-Rouge française": "croix-rouge",
    "Cewe": "cewe",
    "Sport 2000": "sport2000",
    "Inditex": "inditex",
    "Decathlon Pro": "decathlon-pro",
    "Welyft": "welyft",
    "Converteo": "converteo",
    "SDLV": "sdlv",
    "Boost Conversion": "boost-conversion",
    "Women in Experimentation": "women-in-experimentation",
    "IAE de Lille": "iae-lille",
    "Showroomprivé": "showroomprive",
    "Sisley": "sisley",
    "IUT de Quimper": "iut-quimper",
    "Avans Hogeschool": "avans",
    "Auchan": "auchan",
    "Normandise Petfood": "normandise-petfood",
    "Balenciaga": "balenciaga",
    "VISEO": "viseo",
    "Swapn": "swapn",
    "BWH Hotel Group": "bwh-hotel-group",
    "Lycée Ozanam Lille": "lycee-ozanam",
    "CEPRECO": "cepreco",
    "Bonduelle": "bonduelle",
    "Cofidis": "cofidis",
    "IA": "ia",
    "Université Catholique de Lille": "ucl",
    "Son téléphone": "mobile",
    "E-commerce de cosmétique naturelle": "cosmetique-naturelle",
    "Secteur culturel": "secteur-culturel",
    "Université Bordeaux Montaigne": "bordeaux-montaigne",
    "Wingify (ex AB Tasty)": "wingify",
    "ENCG Casablanca": "encg-casablanca",
    "Simulateur de téléphone": "simulateur-telephone",
    "Corania": "corania",
    "de Bussac Multimedia": "de-bussac",
    "Ingeniance": "ingeniance",
    "Personaliz": "personaliz",
    "Automobile Club de l'Ouest": "automobile-club-ouest",
    "Maison Kome": "maison-kome",
    "Yellow Korner": "yellow-korner",
    "Teract": "teract",
    "Snvintage": "snvintage",
    "Ensemble": "ensemble"
  },

  // LOGOS : nom officiel (outil OU entreprise) → nom de domaine (logo récupéré automatiquement). Sinon : initiales.
  logos: {
    "Google Tag Manager": "tagmanager.google.com",
    "BigQuery": "cloud.google.com",
    "Commanders Act": "commandersact.com",
    "Piwik": "piwik.pro",
    "Salesforce Commerce Cloud": "salesforce.com",
    "Sport 2000": "sport2000.fr",
    "Microsoft Clarity": "clarity.microsoft.com",
    "Piano Analytics": "piano.io",
    "IBM Cognos": "ibm.com",
    "Welyft A/B Tests Identifier": "welyft.com",
    "Contentsquare": "contentsquare.com",
    "Kameleoon": "kameleoon.com",
    "Google Analytics": "analytics.google.com",
    "Hotjar": "hotjar.com",
    "Looker Studio": "lookerstudio.google.com",
    "Figma": "figma.com",
    "Maze": "maze.co",
    "Shopify": "shopify.com",
    "Amplitude": "amplitude.com",
    "Showroomprivé": "showroomprive.com",
    "Confluence": "atlassian.com",
    "Jira": "atlassian.com",
    "Cewe": "cewe.fr",
    "Croix-Rouge française": "croix-rouge.fr",
    "Orange": "orange.fr",
    "Air360": "air360.io",
    "EM Strasbourg": "em-strasbourg.com",
    "BSB Lyon": "bsb-education.com",
    "KEDGE": "kedge.edu",
    "EMLV": "emlv.fr",
    "GO Sport": "go-sport.com",
    "Fitness Park": "fitnesspark.fr",
    "Intersport": "intersport.fr",
    "Decathlon Pro": "decathlonpro.fr",
    "Welyft": "welyft.com",
    "Cofidis": "cofidis.fr",
    "Bonduelle": "bonduelle.com",
    "Sisley": "sisley-paris.com",
    "Skema": "skema.edu",
    "IAE de Lille": "iae.univ-lille.fr",
    "Oreegami": "oreegami.com",
    "Université Bordeaux Montaigne": "u-bordeaux-montaigne.fr",
    "Université Catholique de Lille": "univ-catholille.fr",
    "Lovable": "lovable.dev",
    "Claude Design": "claude.ai",
    "Inditex": "inditex.com",
    "Zara": "zara.com",
    "Power BI": "powerbi.microsoft.com",
    "Excel": "microsoft.com",
    "Similarweb": "similarweb.com"
  }
};
