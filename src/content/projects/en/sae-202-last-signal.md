---
title: The Last Signal, booking a night-long escape game
summary: The booking website for a night-time escape game, coded in PHP without a CMS for a fictional events agency.
role: Back-end development and deployment (team of five)
start: '2026-06'
end: '2026-06'
tools: [PHP, MySQL, HTML, CSS, JavaScript, WordPress]
links:
  - label: Visit the website
    url: https://sae202.mmi25d02.mmi-troyes.fr
cover: ../images/sae-202-accueil.jpg
coverAlt: Home page of The Last Signal website, the white and red logo over a control tower at night, with the "Réserver ma session" and "Découvrir le concept" buttons.
category: university
order: 2
---

## Context

SAÉ 202 (a BUT MMI project module) asks a team of five to build, in three weeks, a fictional events agency and its event on the theme "exploration, rescue": an evening or night-time game for 10 to 60 participants, with meals and accommodation on site. Each week has its deliverables: agency identity, benchmark and personas, marketing plan and budget, communication plan, video teaser, then a pitch to a jury.

Our agency, FM Interactive, came up with The Last Signal: a whole night, from 6 pm to 8 am, to infiltrate an abandoned research station and find a missing scientist, for 10 to 16 players.

## Role

I was in the development team with another student. I set up the MVC architecture, the database (users, teams, bookings, scores, reviews) and its queries, secure sign-up and log-in, and the back office. In the last week, I handled testing, fixes and deployment. During the pitch, I presented the solution.

## Process

**A mission portal rather than a showcase.** The brief asked for an agency website on WordPress, online from the first week with team member pages and a schedule. For the event itself, we made a different choice: a custom site coded in PHP, without a CMS. Slower to build, it gave us control over the code, security and atmosphere: an almost black background, a red accent, and terminal-style monospace text.

**An MVC architecture.** A single entry point receives every address and hands it to the right controller, which queries the model and then renders the view. Accounts, teams, bookings, scores and reviews live in a MySQL database.

**Security from day one.** Prepared statements with PDO against SQL injection, escaping of everything displayed, hashed passwords, booking restricted to logged-in players, a back office protected twice (by the server, then by an admin check in the application), and the site served over HTTPS.

![The member log-in form, in the site's dark identity.](../images/sae-202-connexion.jpg)

**A site built for an international audience.** A home page with the teaser playing in the background, concept, practical info and prices, rules, leaderboard, FAQ, gift card, contact, and an English version. The price updates live according to season, day and group size, a countdown leads to the next night, and the ticket can be printed after booking.

## Outcome

The site is still online. The project was presented to the jury in a five-minute pitch on 18 June 2026.
