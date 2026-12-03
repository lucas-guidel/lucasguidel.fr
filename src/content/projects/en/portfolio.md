---
title: This portfolio, a glass desktop
summary: My portfolio designed as a computer desktop, where each section is an app that opens in its own window, in French and English.
role: Scoping, art direction and development (personal project)
start: '2026-04'
tools: [Astro, TypeScript, CSS, Web Animations, Web Audio, axe-core, GitHub Actions]
links:
  - label: Source code on GitHub
    url: https://github.com/lucas-guidel/lucasguidel.fr
cover: ../images/portfolio-bureau.jpg
coverAlt: The portfolio desktop, with glass widgets on the left, icons on the right and the dock at the bottom, over a photo of a wooded valley.
category: personal
order: 3
---

## Context

I'm looking for an internship. My portfolio is often the first thing a recruiter sees of my work: within seconds, it has to show that I design and that I code, without looking like every other portfolio out there.

## Role

A personal project I ran alone from start to finish: scoping, art direction, development, accessibility and performance testing, deployment.

## Process

**Three versions before the right one.** The first, in spring 2026, imitated a PS2 game menu: a city at night on video and a pixel font everywhere. Testing showed two dead ends: the font became unreadable as soon as there were several paragraphs, and the scene locked at 1920 × 1080 broke on phones. Above all, the site talked about my world before talking about my skills. In November, I started over by defining the audience first (recruiters, tutors, agencies), then the style. A second version was built, then replaced before launch by the current idea.

**A desktop rather than a page.** The site borrows the codes of a computer: a menu bar, a dock, widgets. Each section is an app in a window you can drag around, and several can be open at once. Projects is a file manager, Contact a "New message" window, About a contact card. On phones, the desktop becomes a home screen and an app opens full screen. One rule guides the art direction: glass carries navigation and controls, while content sits on a more opaque layer, readable whatever the wallpaper. And only things that work: no fake menus, no terminal, no fake boot screen.

**A hand-written window manager.** Each app remains a real static page: a direct link, good search indexing, and a site that works without JavaScript. With JavaScript, a click loads the page, extracts its window and adds it to the desktop without a reload; the address follows the front window and the browser's back button closes it. No animation library: browser APIs are enough (Web Animations for the window springing out of the dock, Pointer Events, Popover, `<dialog>`).

**For everyone, on every device.** An accessibility panel sets text size, contrast, motion, transparency and link underlines. The site can be driven from the keyboard (Escape closes the front window, Cmd or Ctrl + K opens search). Glass is expensive to render: when the device struggles, the site switches to a lighter quality on its own. Light and dark themes, seven accent colours, sounds synthesised without a single file, and a small game, Vine, hidden on the desktop.

**An error log.** Every fixed mistake goes into it, with the rule that prevents it from happening again: over forty entries so far. It's what made me drop the first version.

## Outcome

A bilingual static site, deployed by GitHub Actions. The axe-core audit finds no accessibility errors, in light and dark themes alike, and no page overflows the screen, from 320 px wide up to desktop.

What I take away: test readability and the phone layout from the very first mockup, and pin down the goal before the style.
