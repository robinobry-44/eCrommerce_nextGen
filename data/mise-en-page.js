/* ==========================================================================
   MISE EN PAGE ÉDITORIALE DES PORTRAITS (facultatif)
   Aucun texte nouveau : tout est repris tel quel des réponses de l'interview.

   Par talent (clé = slug) :
     fusions : { "Section source": "Section cible" }  → la réponse source est ajoutée
               à la section cible au lieu de faire un bloc de plus (« Libre antenne »).
     blocs   : { "Nom de la section": { extrait, mots } }
        extrait : phrase (ou morceau de phrase) reprise mot pour mot de la réponse,
                  affichée en grand, hors tuile, juste après le bloc (respiration).
        mots    : liste d'expressions reprises mot pour mot, soulignées dans le texte.
   Le build avertit si une phrase n'est pas retrouvée dans la réponse.
   ========================================================================== */
window.MISE_EN_PAGE = {
  "antoine-vera": {
    blocs: {
      "declic": { mots: ["un simple test A/B ou la suppression d'une friction pouvait générer plus d'impact qu'une campagne marketing"] },
      "conseil": { mots: ["plus on est capable de dialoguer avec les devs, les analystes et les équipes contenu, plus on devient utile"] }
    }
  },
  "caroline-hoang": {
    blocs: {
      "declic": { mots: ["À chaque étape, j'ai cherché à aller un peu plus loin"] },
      "Sa plus belle réussite": { mots: ["c'est la rigueur de l'hypothèse, du ciblage et de l'analyse qui a tout fait"], extrait: "l'idée n'était pas révolutionnaire : c'est la rigueur de l'hypothèse, du ciblage et de l'analyse qui a tout fait" },
      "Sa plus grande découverte": { extrait: "c'est l'intuition qui génère les meilleures hypothèses, et la data te dit si tu avais raison" },
      "Son plus gros challenge": { mots: ["passer de la donnée brute à une hypothèse pertinente"] },
      "La tendance qui l'enthousiasme": { mots: ["deux personnes sur la même page peuvent avoir des besoins psychologiques très différents"] },
      "Ce qu'elle aimerait changer": { mots: ["les meilleurs programmes CRO sont ceux qui s'inscrivent dans la durée"] }
    }
  },
  "salome-klein": {
    blocs: {
      "declic": { mots: ["Le vrai déclic s'est fait pendant mon stage chez Orange"] },
      "La leçon apprise sur le tas": { mots: ["mon plus grand levier d'autonomie et de rapidité"] },
      "Sa plus belle réussite": { mots: ["j'ai formé les équipes pour inscrire le réflexe data dans la culture interne"] },
      "L'erreur qui lui a le plus appris": { extrait: "faire du volume ne servait à rien sans un cadrage strict", mots: ["aucun test ne part sans croiser plusieurs sources de données, poser une vraie hypothèse et passer par une grille de priorisation"] },
      "Sa plus grande surprise": { extrait: "ce ne sont ni nos intuitions ni les avis des différentes parties prenantes qui gagnent, ce sont toujours les utilisateurs" },
      "Sa définition du CRO": { mots: ["mieux connaître nos utilisateurs"] },
      "Son plus gros challenge": { mots: ["croiser systématiquement data quantitative et qualitative"] },
      "Sa stack": { mots: ["la data quanti dit ce qui se passe, mais le qualitatif et les session replays donnent le pourquoi"] },
      "Sa secret sauce": { mots: ["analyser les échecs des autres et les siens"] },
      "Sa hot take": { extrait: "Mieux vaut invalider une mauvaise idée en A/B test en deux semaines que d'impacter le chiffre d'affaires pendant six mois après un déploiement aveugle." },
      "Libre antenne": { extrait: "Le CRO est un sport d'équipe." }
    }
  },
  "lisa-kolodziejczak": {
    blocs: {
      "Ses inspirations": { masquer: true, extrait: "toujours me challenger, aller chercher l'extra mile pour rester ambitieuse et toujours apprendre" },
      "Son parcours": { mots: ["Je recommande à tout le monde de passer par l'agence"], extrait: "Je recommande l'agence, ça permet vraiment de monter en compétence rapidement et de développer une curiosité, une exigence et une adaptabilité très fortes", reformule: true },
      "Son plus gros challenge": { mots: ["souvent, les équipes sont très silotées"] },
      "La tendance qui l'enthousiasme": { mots: ["se dégager du temps"] },
      "conseil": { mots: ["toujours aller chercher l'inconfort"] }
    }
  },
  "baptiste-bugnicourt": {
    blocs: {
      "Son profil hybride": { mots: ["faire le pont entre les enjeux stratégiques et opérationnels"] },
      "declic": { mots: ["C'est véritablement sur le terrain, en plongeant les mains dans le e-commerce, que j'ai eu le déclic final"] },
      "La leçon apprise sur le tas": { mots: ["en toute autonomie"] },
      "Sa plus belle réussite": { mots: ["la liberté d'imaginer et de concevoir les différents parcours client"] },
      "Sa plus grande surprise": { extrait: "il ne faut pas avoir d'a priori sur les résultats que peuvent donner des petites variations de parcours, car ce sont souvent elles qui provoquent les plus gros gains" },
      "Sa définition du CRO": { mots: ["connaissance client"] },
      "Son plus gros challenge": { mots: ["il y a toujours une part d'instinct personnel"] },
      "La tendance qui l'enthousiasme": { mots: ["savoir si ça marche vraiment ou si c'est juste beau sur le papier"] },
      "L'e-commerce dans 3 ans": { extrait: "Est-ce que demain on devra tout imaginer pour une lecture par les machines ?" },
      "Sa secret sauce": { mots: ["il faut être un caméléon"] }
    }
  },
  "chaza-shqeif": {
    fusions: { "Le CRO, un travail d'atelier": "Sa définition du CRO" },
    blocs: {
      "Ses inspirations": { masquer: true, reformule: true, extrait: "Parmi mes ressources, les réseaux sociaux : c'est important de savoir ce qui se dit sur votre secteur. Et par-dessus tout, les avis clients de votre propre site : c'est la ressource la plus précieuse" },
      "Son parcours": { mots: ["Ce métier m'a appris à mettre le public au centre"] },
      "declic": { extrait: "Je n'ai pas changé de valeurs, j'ai changé d'outils." },
      "La leçon apprise sur le tas": { mots: ["chacun avec ses mots et ses priorités"] },
      "Sa plus belle réussite": { mots: ["+2 % de CA par visite"] },
      "Son plus gros défi": { mots: ["+5 % de passage au paiement"] },
      "Un échec qui l'a fait grandir": { extrait: "Un test perdant qui change la direction du programme vaut plus qu'un test gagnant à +0,5 %." },
      "Sa définition du CRO": { mots: ["trouver où le parcours casse, pour qui, et comment le réparer", "le CRO, c'est du sur-mesure"] },
      "Le mythe à déconstruire": { mots: ["Une bonne pratique, c'est ce qui a marché chez quelqu'un d'autre."] },
      "Sa secret sauce": { mots: ["tenir un carnet de tests"] },
      "Sans filtre": { mots: ["Beau ne veut pas dire clair."] },
      "conseil": { mots: ["ce sont des mines d'or"] }
    }
  },
  "laurine-perris": {
    blocs: {
      "Son parcours": { mots: ["j'avais justement apprécié cette diversité d'expériences"] },
      "Son plus gros challenge": { mots: ["Ce sont vraiment les process qui permettent de garder le cap"] },
      "La tendance qui l'enthousiasme": { mots: ["Les process deviennent encore plus importants qu'avant."] },
      "conseil": { mots: ["se tenir à jour en continu"] }
    }
  },
  "fahd-gueddi": {
    fusions: { "Le CRO, au croisement des disciplines": "mindset" },
    blocs: {
      "Son parcours": { mots: ["double approche : comprendre les enjeux marketing tout en apprenant à exploiter la donnée"] },
      "La leçon apprise sur le tas": { extrait: "un chiffre, à lui seul, ne suffit pas pour tirer une conclusion" },
      "Son plus gros défi": { mots: ["croiser différentes sources de données"] },
      "Ce que ça lui a appris": { mots: ["ne pas tirer de conclusions trop rapidement à partir d'un seul indicateur"] },
      "Sa plus grande surprise": { extrait: "chaque détail compte et qu'il faut toujours chercher à comprendre l'utilisateur avant de proposer une optimisation" },
      "Sa définition du CRO": { mots: ["démarche d'amélioration continue"] },
      "Son plus gros challenge": { mots: ["Un test négatif n'est pas forcément un échec"] },
      "Ses frameworks": { mots: ["lois de Gestalt, les principes de Bastien et Scapin, ainsi que la méthode LIFT"] },
      "Sa stack": { extrait: "l'intérêt n'est pas d'avoir le plus d'outils possible, mais de savoir les combiner pour passer de l'observation à l'analyse, puis à l'action" },
      "Le mythe à déconstruire": { mots: ["une optimisation ne doit jamais reposer uniquement sur une intuition"] },
      "Sans filtre": { mots: ["Un bon taux de conversion ne signifie pas forcément que l'expérience est bonne."], extrait: "derrière chaque chiffre, il y a un utilisateur avec un comportement et des attentes" },
      "L'IA, on en fait trop ?": { mots: ["elle ne remplace ni la réflexion humaine ni la compréhension du business"] },
      "conseil": { mots: ["savoir poser les bonnes questions"] },
      "Son hack pour progresser": { mots: ["chaque résultat est une occasion d'apprendre"] }
    }
  },
  "enora-guillemot": {
    blocs: {
      "declic": { mots: ["j'aimais jongler entre plusieurs projets, et que l'agence était le bon format pour moi"] },
      "Sa plus belle réussite": { mots: ["installer une vraie culture du CRO dans l'entreprise"] },
      "Son projet le plus challengeant": { mots: ["structurer mes idées, garder un esprit critique et savoir raconter une histoire"] },
      "Son plus gros challenge": { mots: ["la priorisation des expériences"] },
      "Ses inspirations": { masquer: true, extrait: "Je recommande à 100 % la newsletter Wetalk by Welyft !" },
      "La tendance qui l'enthousiasme": { mots: ["L'IA exécute, l'humain imagine et valide."] },
      "Le mythe à déconstruire": { mots: ["Un test perdant nous dit ce qui ne fonctionne pas pour les utilisateurs"] },
      "conseil": { mots: ["bien comprendre l'écosystème dans lequel on travaille"] }
    }
  }
};
