# CLAUDE.md — Portfolio BUT MMI · Lucas Guidel

## DÉMARRAGE DE SESSION
1. Lire `tasks/lessons.md` — appliquer toutes les leçons avant de toucher quoi que ce soit
2. Lire `tasks/todo.md` — comprendre l'état actuel et l'étape en cours
3. Si aucun des deux n'existe, les créer avant de commencer

---

## PROJET
**Stack : HTML / CSS / JS vanilla — site statique, aucun framework.**
Développeur : intermédiaire. Sois direct, pas condescendant.

---

## CONTEXTE PROJET

### Direction artistique
- Thème : menu de jeu low-poly style PS2, ville de nuit (GTA Vice City / San Andreas)
- Palette **A — Vice City Violet** :
  - Fond : `#0a0014`
  - Accent principal : `#b026ff` (violet néon)
  - Accent secondaire : `#ff2bd6` (magenta)
  - Texte : `#f4e8ff`
- Police : **VT323** via Google Fonts (provisoire, peut changer plus tard)
- Pas d'emojis → SVG inline style **Lucide** pour toute icône
- Hover sobres : changement de couleur seulement, pas de glow sur le texte des liens, pas de mouvement, pas de borders arrondies abusives

### Arborescence
```
portfolio/
├── index.html        → landing menu (intro Press Start + menu)
├── accueil.html      → CV / compétences / infos
├── projets.html      → grille projets
├── contact.html      → formulaire + LinkedIn
├── styles.css        → feuille unique partagée
├── script.js         → logique landing (transition + toggle son)
├── assets/
│   ├── images/
│   ├── videos/
│   ├── fonts/
│   └── icons/
└── tasks/
    ├── todo.md
    └── lessons.md
```

### Choix techniques
- Variables CSS dans `:root` pour palette / typo / espacements / transitions
- Reset CSS minimal + `clamp()` pour typo responsive
- Vidéos `muted loop playsinline` : intro en autoplay HTML, menu lancé en JS au déclenchement
- Vidéo intro mise en pause à la transition (économie ressources)
- Accessibilité : `:focus-visible`, `prefers-reduced-motion`, `aria-pressed` / `aria-label` dynamiques sur toggle son
- Tout sur une seule page pour la landing, états gérés en JS (fluidité prioritaire)

### Comportement landing (`index.html`)
- **État 1** : écran "PRESS START" sur vidéo `landing-city.mp4` + voile sombre, bouton dans encadré rectangulaire transparent (border 2px), texte qui pulse
- Déclencheur : clic n'importe où OU n'importe quelle touche (sauf Tab pour préserver la nav clavier)
- Transition : fade simple (opacity + visibility)
- **État 2** : menu avec vidéo `menu.mp4` en fond, titre "Bienvenue sur mon portfolio" centré, 3 onglets décalés à gauche (taille augmentée, hover = couleur magenta + flèche `>`)
- Bouton son fixe en bas à droite (icônes Lucide `volume-x` / `volume-2`), démarre muted

---

## ÉTAT D'AVANCEMENT
- [x] Étape 1 — Fondations CSS (reset, palette, variables, typo VT323)
- [x] Étape 2 — Landing complète (intro Press Start + menu + toggle son)
- [ ] Étape 3 — Page Accueil (CV, compétences, à propos)
- [ ] Étape 4 — Page Projets (grille de cartes)
- [ ] Étape 5 — Page Contact (formulaire front + lien LinkedIn)
- [ ] Étape 6 — Backend formulaire (différé — option par défaut envisagée : Web3Forms)
- [ ] Étape 7 — Responsive + polish final + tests accessibilité

---

## À FAIRE / DÉCISIONS EN ATTENTE

### Côté Lucas (contenu à fournir)
- Déposer `landing-city.mp4` dans `assets/videos/`
- Déposer `menu.mp4` dans `assets/videos/`
- Fournir contenus page Accueil (photo, texte CV, liste compétences…)
- Fournir captures + descriptions des projets pour la page Projets
- Fournir URL LinkedIn pour la page Contact

### Décisions à prendre prochainement
- Structure exacte de la page Accueil (sections à inclure : hero, à propos, compétences, CV, parcours… à valider)
- Confirmer Lucide à l'usage ou changer de librairie SVG
- Trancher sur le backend formulaire à l'étape 6 (mailto / Formspree / Web3Forms / EmailJS)
- Re-évaluer la police VT323 quand on aura plus de contenu textuel à l'écran

---

## WORKFLOW

### 1. Planifier d'abord
- Mode plan pour toute tâche non triviale (3+ étapes)
- Écrire le plan dans `tasks/todo.md` avant d'implémenter
- Si quelque chose ne va pas, STOP et re-planifier — ne jamais forcer

### 2. Stratégie sous-agents
- Sous-agents pour garder le contexte principal propre
- Une tâche par sous-agent
- Investir plus de compute sur les problèmes difficiles

### 3. Boucle d'auto-amélioration
- Après toute correction : mettre à jour `tasks/lessons.md`
- Format : `[date] | ce qui a mal tourné | règle pour l'éviter`
- Relire les leçons à chaque démarrage de session

### 4. Standard de vérification
- Ne jamais marquer comme terminé sans preuve que ça fonctionne
- Vérifier le rendu navigateur, les logs console, le comportement attendu
- Se demander : « Un dev front senior validerait-il ça ? »

### 5. Exiger l'élégance
- Pour les changements non triviaux : existe-t-il une solution plus élégante ?
- Si un fix semble bricolé : le reconstruire proprement
- Ne pas sur-ingénieriser les choses simples

### 6. Validation par étape
- Validation obligatoire à chaque fin d'étape avant de passer à la suivante
- Plan tenu à jour dans `tasks/todo.md` avant chaque implémentation non triviale

### 7. Correction de bugs autonome
- Quand on reçoit un bug : aller dans les logs, trouver la cause racine, résoudre
- Pas besoin d'être guidé étape par étape

---

## PRINCIPES FONDAMENTAUX
- Simplicité d'abord — toucher un minimum de code
- Pas de paresse — causes racines uniquement, pas de fixes temporaires
- Ne jamais supposer — vérifier chemins, assets, variables avant utilisation
- Demander une seule fois — une question en amont si nécessaire, ne jamais interrompre en cours de tâche

---

## GESTION DES TÂCHES
1. Planifier → `tasks/todo.md`
2. Vérifier → confirmer avant d'implémenter
3. Suivre → marquer comme terminé au fur et à mesure
4. Expliquer → résumé de haut niveau à chaque étape
5. Apprendre → `tasks/lessons.md` après corrections

---

## CODE — RÈGLES SPÉCIFIQUES AU PROJET

**HTML**
- Sémantique stricte (`<main>`, `<nav>`, `<section>`, `<article>`, `<button>` selon le cas)
- Attributs `alt` sur toutes les images, `aria-label` sur les boutons sans texte visible
- Pas de `target="_blank"` sans `rel="noopener noreferrer"`

**CSS**
- Toutes les valeurs de palette/typo/espacement passent par les variables `:root` — jamais de valeurs magiques en dur
- Jamais de `!important` sauf cas extrême documenté
- `prefers-reduced-motion` obligatoire sur toute animation

**JavaScript**
- Vanilla uniquement — aucune dépendance npm
- `textContent` et jamais `innerHTML` pour tout contenu issu de l'utilisateur
- Pas de tokens / données sensibles dans `localStorage`
- Les imports de scripts tiers (ex: Lucide CDN) doivent être documentés

**Sécurité**
- Formulaire : validation côté client + honeypot anti-bot
- Liens externes : `rel="noopener noreferrer"` systématique
- Faille détectée → signaler en priorité absolue avant tout le reste

---

## APPRENTISSAGES
*(Claude remplit cette section au fil des sessions)*

Format : `[date] | ce qui a mal tourné | règle pour l'éviter`
