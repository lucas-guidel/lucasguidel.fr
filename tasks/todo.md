# Todo

## En cours

### Projet : Portfolio BUT MMI — Lucas Guidel

---

## Arborescence (créée)

```
portfolio/
├── index.html           → Landing menu (vidéo fond + titre + 3 liens)
├── accueil.html         → Page d'accueil (CV, compétences, infos)
├── projets.html         → Mes projets
├── contact.html         → Formulaire + LinkedIn
├── styles.css           → Feuille de style unique (vide pour l'instant)
├── assets/
│   ├── images/          → Photos, captures de projets, illustrations
│   ├── videos/          → Vidéo landing + éventuelles autres
│   ├── fonts/           → Polices self-hosted si besoin (fallback VT323)
│   └── icons/           → Symboles SVG (remplacent les emojis)
└── tasks/
    ├── todo.md
    └── lessons.md
```

---

## Direction Artistique — décisions prises

- **Thème** : menu de jeu low-poly style PS2, ville de nuit (GTA Vice City / San Andreas)
- **Police** : VT323 (Google Fonts — décision confirmée, changera peut-être plus tard)
- **Pas d'emojis** → symboles SVG dans `assets/icons/` pour tous les pictogrammes
- **Hover** : sobres, pas de surbrillance abusée, pas de borders arrondies partout
- **Images/illustrations** : autorisées et encouragées (fournies par Lucas)

### Axe dominant proposé
- Ambiance **cyberpunk/néon nuit** + **low-poly PS2** comme signature visuelle
- Typographie **VT323** → rend déjà un aspect terminal/retro-computing qui colle
- Palette à valider : noir profond + magenta/cyan néon + accents jaune/violet (à trancher ensemble)

---

## Plan d'implémentation — étape par étape

### Étape 1 — Fondations CSS (base commune à toutes les pages)
- Reset CSS minimal (box-sizing, marges, etc.)
- Import Google Fonts VT323
- Variables CSS pour la palette (couleurs, ombres, espacements) → facile à ajuster après
- Typographie globale
- **Validation nécessaire avant de passer à l'étape 2**

### Étape 2 — Landing page (`index.html`)
- Structure : vidéo plein écran en fond + overlay titre "Bienvenue sur mon portfolio" + 3 liens de menu
- **Placeholder vidéo** : `<video>` avec un chemin `assets/videos/landing-city.mp4` réservé + fallback visuel (gradient sombre + scanlines CSS) qui s'affiche tant que tu n'as pas ajouté la vidéo
- Props vidéo : `autoplay muted loop playsinline` + `preload="metadata"`
- Menu : 3 liens stylés comme un menu de jeu (hover subtil, indicateur de sélection type "flèche" ou pastille)
- **Validation nécessaire avant de passer à l'étape 3**

### Étape 3 — Page Accueil (`accueil.html`)
- Barre de navigation commune (reprend les 3 liens + retour landing)
- Sections prévues (placeholders à valider avec toi) :
  - Hero : ton nom + rôle / accroche
  - À propos
  - Compétences (grille avec icônes SVG → tu me files les symboles ou je propose)
  - CV (lien de téléchargement PDF + aperçu ?)
  - Éventuellement : parcours, formations, centres d'intérêt
- Emplacements réservés pour photos

### Étape 4 — Page Projets (`projets.html`)
- Grille de cartes projet
- Chaque carte : image/capture + titre + description courte + tags techno + lien
- Placeholder pour chaque projet tant que tu n'as pas fourni les captures

### Étape 5 — Page Contact (`contact.html`)
- Formulaire : nom, email, sujet, message
- Validation HTML native + JS (email valide, champs requis, longueur min)
- Protection anti-spam : honeypot + attribut `autocomplete` approprié
- Lien LinkedIn (icône SVG, pas d'emoji)

### Étape 6 — Backend du formulaire (décision à prendre)
**Le site est statique → pas de serveur Node/PHP.** Trois options, à trancher ensemble :

| Option | Avantages | Inconvénients |
|---|---|---|
| **`mailto:` simple** | Zero config, pas de clé API, gratuit | Ouvre le client mail du visiteur → mauvaise UX, peu fiable |
| **Formspree** (compte gratuit) | UX propre, l'email arrive dans ta boîte, 50 envois/mois gratuits | Dépendance à un service tiers |
| **Web3Forms** (compte gratuit) | Similaire Formspree, 250 envois/mois gratuits, open-source friendly | Idem, service tiers |
| **EmailJS** | Envoi côté client, contrôle total du template | Nécessite JS + clé publique exposée (mais c'est fait pour) |

→ Ma recommandation : **Web3Forms** (quota confortable, setup en 2 min, pas de JS obligatoire). À valider avec toi.

### Étape 7 — Responsive + polish final
- Media queries pour tablette/mobile
- Tests accessibilité basiques (contrastes, navigation clavier, `alt` sur les images)
- Tests cross-navigateur (Chrome, Firefox, Safari si possible)

---

## Points de sécurité à respecter (rappel CLAUDE.md)
- Pas de clé API exposée dans le code (Web3Forms utilise une clé publique conçue pour ça → OK)
- Pas de `dangerouslySetInnerHTML` équivalent (vanilla JS → `textContent` et pas `innerHTML` pour les inputs utilisateur)
- Lien LinkedIn avec `rel="noopener noreferrer"` sur les `target="_blank"`
- Tokens/email : rien en localStorage
- Formulaire : validation côté client ET honeypot anti-bot

---

## Décisions validées

- **Palette A — Vice City Violet** :
  - Fond : `#0a0014`
  - Accent principal : `#b026ff`
  - Accent secondaire : `#ff2bd6`
  - Texte : `#f4e8ff`
- **Backend formulaire** : front uniquement pour l'instant (HTML + validation client, pas d'envoi réel)
- **Icônes** : Lucide (à confirmer une fois en place)
- **Landing** :
  - Écran d'intro "Press Start" sur fond noir → transition JS → menu avec vidéo en fond + titre "Bienvenue sur mon portfolio" + 3 entrées de menu
  - Déclencheur intro : clic n'importe où **OU** appui sur n'importe quelle touche
  - Transition : fade simple (privilégier la fluidité — peut être enrichi plus tard)
  - Tout sur une seule page `index.html`, état géré en JS

---

## À faire
- Valider le plan ci-dessus
- Commencer étape 1 (fondations CSS) après validation

## Terminé
- Arborescence créée (dossiers `assets/*` + 4 fichiers HTML squelettes)
