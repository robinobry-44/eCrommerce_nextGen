# Pilotage Premier job : procédure « applique mes choix »

Page de pilotage : https://claude.ai/artifact/DLpe77AzqnNTPcCVmhGHuK (base ArtifactData : collections `offres` et `releves`).
Tâche planifiée « Sélection hebdo Premier job », lundi 7 h 47 (Paris).

## Fonctionnement
1. Le lundi, la tâche cherche et revérifie les offres, prépare la branche `selection-AAAA-MM-JJ` (offres proposées seulement, aucun archivage) et remplit la page. Elle ne publie rien.
2. Robin décide offre par offre dans la page (champ `decision`, valable pour le relevé `decisionPour`) et peut ajouter une note (`noteRobin`), par exemple le texte d'une annonce illisible.
3. Quand Robin écrit « applique mes choix », Claude applique les décisions du dernier relevé, puis publie.

## Décisions possibles (par statut)
- `proposee` : `go` = garder l'offre sur la branche ; `non` = la retirer de la branche ; sans décision = la retirer de cette publication (elle reste proposée le lundi suivant).
- `ok` (revérifiée) : `go` = rien ; `archiver` = `archivee: true`.
- `non-verifiee` : `ouverte` = rien (Robin l'a vérifiée) ; `archiver` = `archivee: true`.
- `illisible` : `texte` = lire le texte collé dans `noteRobin` et, si l'offre est pertinente, l'ajouter avec sa fiche complète (règles de l'en-tête de data/jobs.js, uniquement à partir de ce texte) ; `ignorer` = rien.
- `a-archiver` : `go` = `archivee: true` ; `garder` = rien.
- `archivee` : `reactiver` = retirer `archivee`.
- `ecartee` : `reconsiderer` = lire la note et traiter comme une nouvelle offre.

Les notes de Robin précisent ou corrigent ces décisions.

## Règles qui ne changent pas
- Ne jamais supprimer de data/jobs.js une offre déjà publiée sur main. Seules les offres proposées et pas encore publiées peuvent être retirées de la branche.
- Archiver uniquement sur décision de Robin ou preuve explicite (pourvue, fermée, disparue).

## Étapes d'application
1. Lire `releves` (le plus récent) et `offres` ; ne prendre que les décisions dont `decisionPour` = date du relevé.
2. Se placer sur la branche du relevé, à jour avec main ; appliquer les décisions dans data/jobs.js, `majLe` = date du jour.
3. `node build.js` sans avertissement ; le nombre d'offres publiées sur main ne doit pas diminuer ; chaque `dist/premier-job/<slug>/index.html` existe.
4. Commit, push de la branche, fusion dans main, push (« applique mes choix » vaut validation de la publication).
5. Mettre à jour la page : `appliqueLe` = date du relevé sur chaque offre traitée, statut à jour (offre ajoutée → `ok`, offre archivée → `archivee`, offre retirée → `ecartee`), et sur le relevé `applique: true`, `publie: true`.
6. Résumer à Robin ce qui a changé sur le site.
