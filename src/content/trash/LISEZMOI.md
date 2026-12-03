# Corbeille (fichiers « clins d'œil »)

Un fichier jeté = un fichier Markdown par langue, même nom de fichier :
`trash/fr/<nom>.md` et `trash/en/<nom>.md`. Ils s'affichent dans l'appli Corbeille, par ordre
croissant de `order`.

```yaml
---
name: 'logo_final_v12_VRAIMENT_final.fig' # nom affiché ; l'extension s'affiche sur l'icône
deleted: '2026-11-29' # AAAA-MM-JJ, entre guillemets : date où il a été « jeté »
order: 1
---
Le texte de l'aperçu (Markdown): une ou deux phrases, avec humour, mais vraies.
```

Le visiteur peut vider la corbeille : les fichiers reviennent à sa visite suivante.
