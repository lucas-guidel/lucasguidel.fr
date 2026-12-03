---
title: The Last Signal, réserver une nuit d'escape game
summary: Le site de réservation d'un escape game de nuit, codé en PHP sans CMS pour une agence événementielle fictive.
role: Développement back-end et mise en ligne (groupe de cinq)
start: '2026-06'
end: '2026-06'
tools: [PHP, MySQL, HTML, CSS, JavaScript, WordPress]
links:
  - label: Voir le site
    url: https://sae202.mmi25d02.mmi-troyes.fr
cover: ../images/sae-202-accueil.jpg
coverAlt: Page d'accueil du site The Last Signal, le logo blanc et rouge sur une tour de contrôle la nuit, avec les boutons « Réserver ma session » et « Découvrir le concept ».
category: university
order: 2
---

## Contexte

La SAÉ 202 demande de monter, en groupe de cinq et en trois semaines, une agence événementielle fictive et son événement sur le thème « exploration, sauvetage » : un jeu en soirée ou la nuit, de 10 à 60 participants, avec repas et hébergement sur place. Chaque semaine a ses livrables : identité de l'agence, benchmark et personas, plan marketing et budget, plan de communication, teaser vidéo, puis un pitch devant un jury.

Notre agence, FM Interactive, a imaginé The Last Signal : une nuit entière, de 18 h à 8 h, pour infiltrer une station de recherche abandonnée et retrouver une scientifique disparue, de 10 à 16 joueurs.

## Rôle

J'étais au pôle développement avec un autre étudiant. J'ai mis en place l'architecture MVC, la base de données (utilisateurs, équipes, réservations, scores, commentaires) et ses requêtes, l'inscription et la connexion sécurisées et le back-office. La dernière semaine, j'ai assuré les tests, les corrections et la mise en ligne. Au pitch, j'ai présenté la solution.

## Démarche

**Un portail de mission plutôt qu'une vitrine.** La consigne demandait un site d'agence sous WordPress, mis en ligne dès la première semaine avec les pages des membres et le planning. Pour l'événement, nous avons fait un autre choix : un site codé sur mesure en PHP, sans CMS. Plus long à construire, il nous laissait la main sur le code, la sécurité et l'ambiance : fond presque noir, accent rouge, texte en police monospace façon terminal.

**Une architecture MVC.** Un seul point d'entrée reçoit les adresses et les confie au bon contrôleur, qui interroge le modèle puis affiche la vue. Les comptes, les équipes, les réservations, les scores et les avis vivent dans une base MySQL.

**La sécurité dès le départ.** Requêtes préparées avec PDO contre l'injection SQL, échappement de tout ce qui s'affiche, mots de passe hashés, réservation réservée aux joueurs connectés, back-office protégé deux fois (par le serveur, puis par un contrôle administrateur dans l'application), et le site servi en HTTPS.

![Le formulaire de connexion de l'espace membre, dans l'identité sombre du site.](../images/sae-202-connexion.jpg)

**Un site pensé pour une cible internationale.** Accueil avec le teaser en fond, concept, infos et tarifs, règles, classement, FAQ, bon cadeau, contact, et une version anglaise. Le prix se calcule en direct selon la saison, le jour et la taille du groupe, un compte à rebours mène à la prochaine nuit et le billet s'imprime après la réservation.

## Résultat

Le site est toujours en ligne. Le projet a été présenté au jury lors d'un pitch de cinq minutes, le 18 juin 2026.
