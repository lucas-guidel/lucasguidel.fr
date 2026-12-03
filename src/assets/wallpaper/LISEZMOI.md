# Fond d'écran

Dépose ici une ou plusieurs images (`.jpg`, `.png`, `.webp` ou `.avif`), optimisées
automatiquement (AVIF + WebP, plusieurs tailles) :

- la première (ordre alphabétique des noms de fichier) est la photo par défaut, et la photo fixe
  sur mobile ;
- à partir de deux images, le fond « Carrousel » apparaît dans Réglages (fond par défaut sur
  ordinateur) : il les fait défiler en fondu, une toutes les 5 secondes, dans un ordre aléatoire.
  Préfixe les fichiers (`01-…`, `02-…`) pour choisir la première.
- Nom affiché dans Réglages : `LABELS` dans `src/data/wallpaper.ts` (sinon tiré du nom de fichier).
- Sans image, le fond par défaut est « Nuit », et « Photo » / « Carrousel » disparaissent.

Règles :

- Thème : végétal (forêt, jungle, feuillage), pour l'identité noir et vert du site.

- Droits : uniquement des images à toi, ou sous une licence qui permet de les publier (Unsplash,
  Pexels…). Jamais les fonds d'écran d'Apple : ils sont protégés.
- Taille conseillée : 3840 x 2160 px au moins, sujet centré (l'image est recadrée pour remplir
  l'écran, en paysage sur ordinateur et en portrait sur téléphone).
- Après le changement, vérifier la lisibilité du texte sur le verre, en thème sombre et clair :
  si un fond est très clair, foncer `--glass-tint` dans `src/styles/tokens.css`.
- Les fonds dessinés (« Nuit », « Aube ») sont les tokens `--wallpaper-*` du même fichier.
