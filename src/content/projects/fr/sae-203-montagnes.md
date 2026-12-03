---
# Dates et rôle à confirmer par Lucas (déduits du rapport : SAÉ du 2e semestre, projet individuel).
title: Les Montagnes, catalogue des sommets du monde
summary: Un site dynamique en PHP et MySQL pour parcourir 40 sommets de 30 pays, les rechercher et les gérer.
role: Conception, base de données et développement (projet individuel)
start: '2026-03'
end: '2026-06'
tools: [PHP, MySQL, HTML, CSS]
links:
  - label: Voir le site
    url: https://sae203.mmi25d06.mmi-troyes.fr
  - label: Vidéo du test de sécurité
    url: https://youtu.be/mkKVjiQfMCY
cover: ../images/sae-203-accueil.jpg
coverAlt: Page d'accueil du site Les Montagnes, un sommet enneigé sous le titre « Les sommets du monde ».
category: university
featured: true
order: 1
---

## Contexte

La SAÉ 203 du BUT MMI demande de concevoir un site dynamique adossé à une base de données. J'ai choisi les montagnes célèbres du monde : un catalogue que l'on parcourt, une recherche qui filtre les résultats, et un espace privé pour gérer les données.

Contrainte du TD : aucune librairie JavaScript externe (ni jQuery, ni DataTables) et un CSS entièrement écrit à la main.

## Rôle

J'ai mené le projet de bout en bout : analyse du besoin, modélisation des données, développement PHP et SQL, intégration, puis tests (validité, performance, sécurité).

## Démarche

**Une identité qui évoque la montagne.** Un bleu nuit (#1a3a5c) pour la navigation, comme le ciel alpin, un bleu glacier (#4a7fa5) en secondaire, un doré (#c9a84c) pour les accents, comme les sommets au soleil, et un blanc neige (#f0f4f8) pour le fond. La police Georgia apporte un ton classique et lisible.

**Des données modélisées avant le code.** Dictionnaire des données, MCD puis MLD : deux tables, MONTAGNES (nom, altitude, massif, année de première ascension, photo, description) et PAYS (nom, continent, description), reliées par une relation 1,1 – 0,N. Une montagne est dans un seul pays, un pays peut en compter plusieurs.

![Modèle conceptuel des données : les tables MONTAGNES et PAYS reliées par la relation « situer ».](../images/sae-203-mcd.png)

**Les pages.** Un catalogue en tableau (photo, altitude, massif, première ascension, pays), une recherche par nom, pays et massif, et un espace privé pour ajouter, modifier et supprimer les montagnes et les pays.

![Le catalogue : chaque sommet avec sa photo, son altitude, son massif, sa première ascension et son pays.](../images/sae-203-catalogue.jpg)

**Un formulaire sécurisé en trois temps.** La saisie est nettoyée (`filter_var` avec `FILTER_SANITIZE_SPECIAL_CHARS`), puis validée : vide, elle renvoie au formulaire avec un message d'erreur. Elle est enfin échappée à l'affichage (`htmlspecialchars`, `ENT_QUOTES`, UTF-8). Testé avec une injection de script : aucune fenêtre ne s'ouvre.

![Le formulaire de recherche : nom de la montagne, pays et massif.](../images/sae-203-recherche.jpg)

## Résultat

Le site est en ligne avec 40 sommets dans 30 pays. Les quatre pages publiques passent le validateur du W3C sans erreur ni avertissement.

Lighthouse : 100 en performance sur ordinateur (92 sur téléphone), 100 en accessibilité, 91 en SEO et 78 en bonnes pratiques.
