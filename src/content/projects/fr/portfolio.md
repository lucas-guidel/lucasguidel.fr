---
title: Ce portfolio, un bureau de verre
summary: Mon portfolio pensé comme un bureau d'ordinateur, où chaque rubrique est une appli qui s'ouvre dans sa fenêtre, en français et en anglais.
role: Cadrage, direction artistique et développement (projet personnel)
start: '2026-04'
tools: [Astro, TypeScript, CSS, Web Animations, Web Audio, axe-core, GitHub Actions]
links:
  - label: Code source sur GitHub
    url: https://github.com/lucas-guidel/lucasguidel.fr
cover: ../images/portfolio-bureau.jpg
coverAlt: Le bureau du portfolio, avec ses widgets en verre à gauche, ses icônes à droite et le dock en bas, sur une photo de vallée boisée.
category: personal
order: 3
---

## Contexte

Je cherche un stage. Mon portfolio est souvent la première chose qu'un recruteur voit de mon travail : il doit montrer en quelques secondes que je conçois et que je code, sans ressembler aux portfolios que l'on croise partout.

## Rôle

Projet personnel, mené seul de bout en bout : cadrage, direction artistique, développement, tests d'accessibilité et de performance, mise en ligne.

## Démarche

**Trois versions avant la bonne.** La première, au printemps 2026, imitait un menu de jeu PS2 : une ville de nuit en vidéo et une police pixel partout. Les tests ont montré deux impasses : la police devenait illisible dès qu'il y avait plusieurs paragraphes, et la scène figée en 1920 × 1080 cassait l'affichage sur téléphone. Surtout, le site parlait de mon univers avant de parler de mes compétences. En novembre, j'ai tout repris en définissant d'abord la cible (recruteurs, tuteurs, agences), puis le style. Une deuxième version a été construite, puis remplacée avant sa mise en ligne par l'idée actuelle.

**Un bureau plutôt qu'une page.** Le site reprend les codes d'un ordinateur : une barre de menus, un dock, des widgets. Chaque rubrique est une appli dans une fenêtre que l'on déplace, et plusieurs peuvent être ouvertes à la fois. Projets est un gestionnaire de fichiers, Contact une fenêtre « Nouveau message », À propos une fiche de contact. Sur téléphone, le bureau devient un écran d'accueil et une appli s'ouvre en plein écran. Une règle guide la direction artistique : le verre porte la navigation et les contrôles, le contenu repose sur une couche plus opaque, lisible quel que soit le fond d'écran. Et seulement des éléments qui marchent : pas de faux menus, pas de terminal, pas de faux démarrage.

**Un gestionnaire de fenêtres écrit à la main.** Chaque appli reste une vraie page statique : un lien direct, un bon référencement, et un site utilisable sans JavaScript. Avec JavaScript, un clic charge la page, en extrait la fenêtre et l'ajoute au bureau sans rechargement ; l'adresse suit la fenêtre de devant et le retour du navigateur la ferme. Pas de bibliothèque d'animation : les API du navigateur suffisent (Web Animations pour la fenêtre qui jaillit du dock, Pointer Events, Popover, `<dialog>`).

**Pour tout le monde, sur tous les appareils.** Un panneau d'accessibilité règle la taille du texte, le contraste, les animations, la transparence et le soulignement des liens. Le site se pilote au clavier (Échap ferme la fenêtre de devant, Cmd ou Ctrl + K ouvre la recherche). Le verre coûte cher à afficher : quand l'appareil peine, le site passe de lui-même en qualité allégée. Thèmes clair et sombre, sept couleurs d'accent, des sons synthétisés sans aucun fichier, et un petit jeu, Liane, caché sur le bureau.

**Un journal d'erreurs.** Chaque erreur corrigée y est notée avec la règle qui évite de la refaire : plus de quarante entrées à ce jour. C'est lui qui m'a fait abandonner la première version.

## Résultat

Un site statique bilingue, mis en ligne par GitHub Actions. L'audit axe-core ne relève aucune erreur d'accessibilité, en thème clair comme en thème sombre, et aucune page ne déborde de l'écran, de 320 px de large jusqu'à l'ordinateur.

Ce que j'en retiens : tester la lisibilité et l'affichage sur téléphone dès la première maquette, et cadrer l'objectif avant le style.
