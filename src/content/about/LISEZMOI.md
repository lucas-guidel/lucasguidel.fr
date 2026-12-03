# Modifier la page À propos

Un fichier par langue : `fr.md` -> `/a-propos/`, `en.md` -> `/en/about/`.
Le corps du fichier (sous l'en-tête) est la bio. L'en-tête contient le reste, vérifié au build.

## Parcours (`timeline`)

Chaque ligne est dessinée comme une barre sur une règle des années : sa position et sa longueur
sont calculées à partir des dates. Ordre libre, le site trie du plus récent au plus ancien.

```yaml
timeline:
  - title: BUT MMI, Métiers du multimédia et de l'internet
    place: IUT de Troyes
    kind: education # education ou experience
    start: '2025-09' # AAAA-MM, entre guillemets
    end: '2028-06' # absent = en cours
    detail: Parcours développement web # facultatif
```

## Compétences (`skills`)

Autant de groupes que voulu. Pas de niveaux ni de pourcentages : des savoir-faire concrets.

```yaml
skills:
  - group: Je conçois
    items: [Maquettes d'interfaces, Identité visuelle]
    tools: [Figma, Illustrator]
```

## Langues (`languages`)

```yaml
languages:
  - name: Anglais
    level: B2
```

## Photo

Déposer l'image dans `images/`, puis dans l'en-tête :

```yaml
photo: ./images/lucas.jpg
photoAlt: Lucas Guidel, portrait
```

Sans photo, la page s'en passe. Passer `template: false` quand tout le contenu est réel :
la mention « contenu modèle » disparaît.
