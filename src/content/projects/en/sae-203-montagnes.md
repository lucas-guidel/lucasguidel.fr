---
title: Les Montagnes, a catalogue of the world's peaks
summary: A dynamic PHP and MySQL website to browse, search and manage 40 peaks across 30 countries.
role: Design, database and development (solo project)
start: '2026-03'
end: '2026-06'
tools: [PHP, MySQL, HTML, CSS]
links:
  - label: Visit the website
    url: https://sae203.mmi25d06.mmi-troyes.fr
  - label: Security test video
    url: https://youtu.be/mkKVjiQfMCY
cover: ../images/sae-203-accueil.jpg
coverAlt: Home page of Les Montagnes, a snowy peak under the title "Les sommets du monde".
category: university
featured: true
order: 1
---

## Context

SAÉ 203 (a BUT MMI project module) asks for a dynamic website backed by a database. I chose the world's famous mountains: a catalogue to browse, a search that filters results, and a private area to manage the data.

Course constraint: no external JavaScript library (no jQuery, no DataTables), and hand-written CSS only.

## Role

I ran the project end to end: needs analysis, data modelling, PHP and SQL development, front-end integration, then testing (validity, performance, security).

## Process

**An identity that feels like the mountains.** Night blue (#1a3a5c) for navigation, like an alpine sky, glacier blue (#4a7fa5) as a secondary colour, gold (#c9a84c) for accents, like summits in the sun, and snow white (#f0f4f8) for the background. Georgia gives a classic, readable tone.

**Data modelled before code.** A data dictionary, then the conceptual and logical models: two tables, MONTAGNES (name, altitude, range, year of first ascent, photo, description) and PAYS (name, continent, description), linked one-to-many. Each mountain is in one country; a country can have several mountains.

![Conceptual data model: the MONTAGNES and PAYS tables linked by the "located in" relationship.](../images/sae-203-mcd.png)

**The pages.** A catalogue table (photo, altitude, range, first ascent, country), a search by name, country and range, and a private area to add, edit and delete mountains and countries.

![The catalogue: each peak with its photo, altitude, range, first ascent and country.](../images/sae-203-catalogue.jpg)

**A form secured in three steps.** Input is sanitised (`filter_var` with `FILTER_SANITIZE_SPECIAL_CHARS`), then validated: if empty, the user goes back to the form with an error message. Finally it is escaped on output (`htmlspecialchars`, `ENT_QUOTES`, UTF-8). Tested with a script injection: no pop-up appears.

![The search form: mountain name, country and range.](../images/sae-203-recherche.jpg)

## Outcome

The website is live with 40 peaks across 30 countries. All four public pages pass the W3C validator with no errors or warnings.

Lighthouse: 100 for performance on desktop (92 on mobile), 100 for accessibility, 91 for SEO and 78 for best practices.
