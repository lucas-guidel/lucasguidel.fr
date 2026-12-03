---
title: Hunter × Hunter, un site PHP et un projet cadré en équipe
summary: Un site PHP qui présente 70 personnages d'un manga, et en équipe, le cadrage complet d'un projet web fictif.
role: Développement du site (individuel), intégration front dans l'équipe projet (groupe de quatre)
start: '2026-01'
end: '2026-02'
tools: [PHP, HTML, CSS, JavaScript, DataTables, GanttProject, Canva]
links:
  - label: Voir le site
    url: http://sae105.mmi25d06.mmi-troyes.fr
  - label: Plan de projet, SAÉ 106 (PDF)
    url: /documents/sae-105-hunter-x-hunter/plan-de-projet.pdf
cover: ../images/sae-105-wbs.jpg
coverAlt: L'organigramme des tâches du projet, en six branches, de la rédaction jusqu'à l'après-livraison.
category: university
order: 4
---

## Contexte

Deux SAÉ du premier semestre, menées en même temps. Pour la SAÉ 105, chacun développait son propre site en PHP sur un thème libre : j'ai choisi le manga Hunter × Hunter. Pour la SAÉ 106, en équipe de quatre, nous devions cadrer un projet web de bout en bout : un site de recensement des chauves-souris commandé par l'Office français de la biodiversité.

## Rôle

Seul sur le site : conception, données, développement et style. Dans l'équipe projet, je tenais le rôle d'intégrateur front.

## Démarche

**Des données avant les pages.** J'ai d'abord recensé 70 personnages dans un tableur (rôle, première apparition, type de Nen, statut, voix française et japonaise), puis je les ai exportés en JSON. PHP lit ce fichier et construit un tableau que l'on peut trier, filtrer et paginer, en français.

**Des formulaires qui vérifient tout.** La galerie accepte l'envoi d'images, mais seulement des JPEG de moins de 200 Ko : le type est contrôlé deux fois, puis le fichier est renommé. Le formulaire de contact valide l'adresse e-mail, envoie le message et un accusé de réception à l'expéditeur.

**Une structure réutilisable.** En-tête et pied de page inclus sur les six pages, la page courante repérée automatiquement dans le menu, et une interface sombre avec un accent vert.

**Le projet en équipe.** Une charte de projet (objectifs SMART, indicateurs, budget sur cinq ans), un organigramme des tâches en six branches, un diagramme de Gantt de 42 tâches réparties entre quatre rôles (chef de projet, graphiste, intégrateur front, développeur back) et une matrice de douze risques.

## Résultat

Un site PHP complet de six pages, et un dossier de cadrage qui m'a appris à découper un projet en tâches assez petites pour être suivies.
