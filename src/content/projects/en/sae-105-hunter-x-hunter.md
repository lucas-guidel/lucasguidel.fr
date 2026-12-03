---
title: Hunter × Hunter, a PHP website and a team-scoped project
summary: A PHP website presenting 70 characters from a manga, and, as a team, the complete scoping of a fictional web project.
role: Website development (solo), front-end integration in the project team (team of four)
start: '2026-01'
end: '2026-02'
tools: [PHP, HTML, CSS, JavaScript, DataTables, GanttProject, Canva]
links:
  - label: Visit the website
    url: http://sae105.mmi25d06.mmi-troyes.fr
  - label: Project plan, SAÉ 106 (PDF, in French)
    url: /documents/sae-105-hunter-x-hunter/plan-de-projet.pdf
cover: ../images/sae-105-wbs.jpg
coverAlt: The project's work breakdown structure, in six branches, from writing to post-delivery.
category: university
order: 4
---

## Context

Two first-semester SAÉs (BUT MMI project modules), run side by side. For SAÉ 105, everyone developed their own PHP website on a theme of their choice: I picked the manga Hunter × Hunter. For SAÉ 106, as a team of four, we had to scope a web project from start to finish: a bat census website commissioned by the French Office for Biodiversity.

## Role

Solo on the website: design, data, development and styling. In the project team, I was the front-end integrator.

## Process

**Data before pages.** I first listed 70 characters in a spreadsheet (role, first appearance, Nen type, status, French and Japanese voice actors), then exported them as JSON. PHP reads that file and builds a table that can be sorted, filtered and paginated, in French.

**Forms that check everything.** The gallery accepts image uploads, but only JPEGs under 200 KB: the type is checked twice, then the file is renamed. The contact form validates the email address and sends the message along with an acknowledgement to the sender.

**A reusable structure.** A header and footer included on all six pages, the current page highlighted automatically in the menu, and a dark interface with a green accent.

**The team project.** A project charter (SMART objectives, indicators, five-year budget), a work breakdown structure in six branches, a Gantt chart of 42 tasks spread across four roles (project manager, graphic designer, front-end integrator, back-end developer) and a matrix of twelve risks.

## Outcome

A complete six-page PHP website, and a scoping file that taught me to break a project down into tasks small enough to track.
