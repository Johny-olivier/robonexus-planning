# RoboNexus 2027 — Planning de préparation

Site statique de consultation du planning de préparation au **RoboNexus World Championship 2027** (Tactical Capture the Flag, KFUPM, Dhahran, 20–22 mars 2027).

Le site répond à neuf questions : quoi préparer, quelle stratégie choisir, quel robot concevoir, quels composants sélectionner, comment développer le système intelligent, qui fait quoi, quel calendrier, quel budget, et quels résultats avant chaque échéance. La première échéance structurante est la **vidéo d'évaluation** (28 décembre 2026 – 7 janvier 2027).

## Ouvrir le site

En ligne (GitHub Pages) : **https://johny-olivier.github.io/robonexus-planning/**

Ou en local : double-clique sur **`index.html`**. Aucune installation, aucun serveur, aucune connexion internet : les polices sont incluses dans `fonts/` et le site fonctionne en `file://` dans tout navigateur récent.

## Publier sur GitHub Pages

Le site est servi depuis la racine du dépôt, branche `main` (fichier `.nojekyll` présent pour désactiver Jekyll). Après chaque modification :

```bash
git add -A && git commit -m "feat: description du changement" && git push
```

GitHub Pages régénère le site en quelques secondes.

## Navigation

Six sections, accessibles par la barre horizontale en haut de page (menu compact sur mobile) :

1. **Vue d'ensemble** — l'équipe, les grandes étapes, le storyboard de la vidéo d'évaluation et les points à confirmer.
2. **Stratégie** — les trois stratégies (A Banquier fiable, B Raid, C Forteresse) comparées, puis la décision collective du 27 décembre.
3. **Robot et composants** — mécanique et CAD, étude et sélection des composants (famille par famille), budget et approvisionnement.
4. **Système intelligent** — le sous-projet logiciel : audit du dépôt `fosa-solution`, navigation, perception, communication, algorithme stratégique, intégration.
5. **Planning** — les 31 tâches par phase chronologique, avec recherche et filtre par responsable.
6. **Budget** — budget minimal, recommandé et amélioré pour les deux robots (estimations à vérifier).

Dans le planning, chaque tâche se déplie : étapes à faire, résultat attendu, préalables (cliquables), responsable, relecture et ressources utiles. Les liens `#task-T08` ouvrent directement la tâche correspondante.

## Contenu du dossier

```text
robonexus-planning/
├── index.html          Structure et textes des six sections
├── css/
│   ├── styles.css      Design (fond chaud, navigation horizontale, responsive)
│   └── print.css       Impression / enregistrement PDF
├── js/
│   ├── plan-data.js    Les données du planning (phases et 31 tâches) — source unique à modifier
│   └── main.js         Rendu du planning, recherche, filtres, navigation, impression
├── fonts/              Bricolage Grotesque et Instrument Sans (licence SIL OFL)
└── README.md
```

## Modifier une tâche ou une date

Tout le planning vit dans **`js/plan-data.js`** — c'est le seul fichier à éditer pour changer le contenu du planning. Aucune compilation : rouvre ensuite `index.html`.

- **Les phases** sont dans `phases` : nom (`n`), dates (`s`/`e`), phrase d'introduction (`intro`) et résultats attendus (`results`).
- **Chaque tâche** a les champs suivants :

```js
{ id:"T08", phase:2, t:"Étudier et sélectionner moteurs, drivers et roues",
  own:"Edinah",            // responsable : Johny, Mpiaro, Edinah ou Équipe
  collab:"Mpiaro (roues)", rev:"Johny",
  s:"2026-12-28", e:"2027-01-02",   // dates ISO (début, échéance)
  prio:"haute",             // critique, haute, moyenne ou basse
  steps:["..."],            // étapes courtes
  deliv:["..."],            // résultats attendus
  dep:"T05,T06",            // préalables (ids séparés par des virgules, "" si aucun)
  refs:[["Libellé","https://…"]]  // ressources (liens internes #… acceptés)
}
```

- `phase` rattache la tâche à une phase (1 à 5). Le planning la trie ensuite par échéance.
- Pour ajouter une tâche : choisis un id libre (`T32`, …) et ajoute l'objet dans `tasks`. Elle apparaîtra automatiquement dans sa phase.
- Les textes des autres sections (stratégie, robot, système intelligent, budget) sont directement dans `index.html`.

## Imprimer

Bouton **Imprimer** en haut de page, ou Ctrl+P : les tâches se déplient automatiquement, la navigation et la barre de recherche sont masquées, et chaque section commence sur une nouvelle page.

## Notes

- Les montants du budget sont des **estimations** (taux de planification : 1 USD = 4 450 MGA), pas des devis confirmés. Ils seront remplacés par les prix vérifiés au fil des études de composants.
- HTML5, CSS3, JavaScript natif uniquement : aucun CDN, aucun backend, aucune base de données.
