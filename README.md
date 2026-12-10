# Memory-Spiel

![Build](https://github.com/Koscha91/TypeScript_Memory-Game/actions/workflows/build.yml/badge.svg)

**[Live-Demo ausprobieren](https://koscha91.github.io/TypeScript_Memory-Game/)**

Klassisches Memory im Browser: Karten paarweise aufdecken, Paare finden – mit Versuchszähler und Spielzeit.

![Screenshot des Spiels](docs/screenshot.png)

## Funktionen

- Anzahl der Paare wählbar (2 bis 6)
- Zufällige Motive und gemischtes Spielfeld
- 3D-Animation beim Umdrehen der Karten
- Versuchszähler und Spielzeit (startet mit dem ersten Klick)
- Spielende mit Auswertung, Spiel jederzeit abbrechbar
- Spielfeld passt die Spaltenzahl an die Paaranzahl an

## Technik

- **TypeScript** (strict), **Vite**, **CSS** (Nesting, Variablen, Grid, 3D-Transformationen), **Bootstrap 5**
- **GitHub Actions** – Typprüfung und Build bei jedem Push und Pull Request, automatische Veröffentlichung auf GitHub Pages
- Spiellogik vollständig in der Klasse `MemoryGame` gekapselt
- Die Klasse meldet Versuche, Zeit und Spielende über typisierte Callbacks – sie kennt das DOM der Anzeige nicht

Eingesetzte Konzepte u. a.: `private`/`readonly`, Funktionstypen als Type Alias, Union mit `null`, Optional Chaining, Generics bei `querySelectorAll`, Timer mit sauberem Aufräumen, `<template>`-Elemente.

## Starten

Voraussetzung: Node.js 24 (siehe `.nvmrc`)

```bash
npm install
npm run dev     # Entwicklungsserver
npm run build   # Typprüfung und Build
```

## Entstehung

Eigenes Projekt aus meiner Weiterbildung Frontend-Entwicklung (2026). Der Branch `main` enthält meinen eigenen Code. KI habe ich für Fragen, einzelne Styling-Anpassungen, die GitHub-Actions-Workflows und Code-Reviews genutzt. Die Kartenmotive stammen aus [Bootstrap Icons](https://icons.getbootstrap.com/) (MIT-Lizenz).

### KI-Erweiterung

Auf Basis meiner Version habe ich mit Claude Code eine erweiterte Variante erstellt – ursprünglich als Spiel für meine Kinder: Themen (Weihnachten, Tiere, Essen, Monster, Halloween) mit eigenen Motiven, Hintergrundanimationen, Ergebnisdialog mit Statistik und eine verbesserte Handy-Ansicht. Code und Motive dieser Variante sind KI-generiert und gehören nicht zu meinem eigenen Projektcode. Sie liegt unter dem Tag [`themes-ki-erweiterung`](https://github.com/Koscha91/TypeScript_Memory-Game/tree/themes-ki-erweiterung).
