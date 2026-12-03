# Écrire une note (appli Notes)

Une note = un fichier Markdown par langue, même nom de fichier :
`notes/fr/<nom>.md` et `notes/en/<nom>.md`. Les notes sont triées de la plus récente à la plus
ancienne, la note épinglée en tête (elle s'ouvre en premier). Sous la liste, le groupe
« Informations légales » affiche les textes de `content/legal/` (mentions légales, confidentialité) :
ils se modifient là-bas, pas ici.

```yaml
---
title: Ce que j'apprends en ce moment
date: '2026-11-16' # AAAA-MM-JJ, entre guillemets
template: false # true = affichée « Modèle »
---
Le texte de la note, en Markdown (paragraphes, listes, liens).
```

L'idée : une veille courte et datée (ce que tu apprends, ce qui t'a plu), pas des articles.
