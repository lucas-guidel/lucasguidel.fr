# Ajouter ou modifier un projet

Un projet = deux fichiers Markdown au même nom, un par langue :

- `fr/mon-projet.md` -> `/projets/mon-projet/`
- `en/mon-projet.md` -> `/en/projects/mon-projet/`

## En-tête (vérifié au build : une erreur indique le champ fautif)

| Champ      | Obligatoire | Exemple                                                                   |
| ---------- | ----------- | ------------------------------------------------------------------------- |
| `title`    | oui         | `Refonte du site de l'IUT`                                                |
| `summary`  | oui         | une phrase, ce que fait le projet                                         |
| `role`     | oui         | `Conception et développement`                                             |
| `start`    | oui         | `'2026-01'` (entre guillemets)                                            |
| `end`      | non         | absent = projet en cours                                                  |
| `tools`    | non         | `[Figma, Astro]`                                                          |
| `links`    | non         | voir ci-dessous                                                           |
| `cover`    | non         | `../images/mon-projet.jpg`                                                |
| `coverAlt` | si `cover`  | description de l'image                                                    |
| `category` | oui         | `university` (SAÉ, cours), `professional` (stage, commande) ou `personal` |
| `featured` | non         | `true` = à la une sur l'accueil                                           |
| `order`    | non         | `1` = affiché en premier (et ordre précédent / suivant)                   |
| `template` | non         | `true` = marqué « Modèle »                                                |

```yaml
links:
  - label: Voir le site
    url: https://exemple.fr
  - label: Code sur GitHub
    url: https://github.com/lucas-guidel/projet
  - label: Charte graphique (PDF)
    url: /documents/mon-projet/charte.pdf
```

Un livrable (PDF) va dans `public/documents/<projet>/` et se lie par son chemin, qui commence par `/`. Avant de le publier : aucun nom de camarade, ni dans les pages ni dans les propriétés du fichier (auteur).

## Corps : l'étude de cas

Sous l'en-tête, en Markdown, quatre sections : `## Contexte`, `## Rôle`, `## Démarche`, `## Résultat`.

## Images

Toutes les images vont dans `images/` (dossier commun aux deux langues) :

- couverture : `cover: ../images/mon-projet.jpg`
- dans le texte : `![description de l'image](../images/mon-projet-maquette.jpg)`

Astro les convertit en AVIF / WebP et les redimensionne au build.
Pour retirer un modèle : supprimer ses deux fichiers.
