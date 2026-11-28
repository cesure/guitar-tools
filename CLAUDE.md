# Guitar Tools – Hinweise für Claude

Trainings-Web-App für Gitarrenschüler (vor allem Lagerfeuer-Anfänger): Metronom, Tonfinder, Stimmgerät,
Skalen, Akkord-Finder. Live: https://cesure.github.io/guitar-tools/

## Zusammenarbeit
- **Immer auf Deutsch antworten.**
- **Nichts live stellen ohne Freigabe.** „Live stellen“ heißt: Push auf `main` → GitHub Action baut und
  deployt auf GitHub Pages (Pages-Quelle: „GitHub Actions“). Vorher nur lokal ändern, bauen, testen.
- Die Schrift **Staatliches** nicht verwenden (der User mag sie nicht).
- Der User spielt seit vielen Jahren (Lagerfeuer), lernt aber erst jetzt Soli, Sweep Picking usw.
  → nicht nur für absolute Anfänger denken; Fortgeschrittenes (Arpeggien, Lagen, 9er-Akkorde) ist willkommen.

## Musik-Konventionen
- UI ist zweisprachig (Deutsch + Englisch), alle Texte in `src/i18n/ui.ts` – beide Sprachen pflegen.
- Deutsche Tonnamen: **H statt B**, B = B♭. Saiten: E A D G H e.
- Vorzeichen passend zur Tonart (`spelling()` in `src/lib/music.ts`), Blue Note immer mit ♭.
- Skalen-Lagen: nummeriert nach Lage am Griffbrett (1 = nah am Sattel), zusätzlich benannt nach dem
  offenen Griff darin (CAGED; bei Moll-Skalen Moll-Griffe Am/Gm/Em/Dm/Cm).

## Technik
- Astro 7 (statisch) + Svelte 5 (Runes) + TypeScript, PWA via `@vite-pwa/astro`, kein Backend.
- Befehle (in der Cloud direkt npm; lokal läuft alles im Devcontainer bzw. über `./dc`, z. B. `./dc dev`):
  - `npm ci`
  - `npm run dev`
  - `npm run build` – `astro check` + Build, muss fehlerfrei durchlaufen
  - `npm test` – Node-Tests (`tests/*.test.ts`) für die Tonerkennung (YIN)
- Version (CalVer, automatisch): Datum des letzten Commits + Commit-Kennung, z. B. `2026.11.28 · 008ff1c`,
  erzeugt in `astro.config.mjs` (`__VERSION__`). Sichtbar in Einstellungen → Über, Seitenleiste und `?debug`.
- Routing: `src/pages/[...path].astro`. Deutsch ohne Präfix, Englisch unter `/en/`, alte `/de/`-Links
  leiten weiter.
- Komponenten: `src/components` (Metronome, Tuner, NoteFinder, ScaleMap, ChordChart, MicPanel,
  AudioSettings, Seg …). Logik: `src/lib` (music.ts, metronome.ts, pitch.ts + yin.ts, audio.ts, storage.ts).
- Seitenwechsel ohne Neuladen (Astro `ClientRouter` in `AppLayout.astro`). Das Metronom lebt deshalb als
  gemeinsamer Zustand in `src/lib/metronome-store.svelte.ts` und läuft auf anderen Seiten weiter
  (kleine Leiste `MiniMetronome.svelte`). Seiten-Komponenten werden beim Wechsel abgebaut → Mikrofon in
  `onDestroy` stoppen. Theme wird nach jedem Wechsel neu gesetzt (`astro:after-swap`).
- Gespeicherte Einstellungen immer über `load(key, defaults, check)` aus `src/lib/storage.ts` lesen:
  Typen werden gegen die Standardwerte geprüft, `check` begrenzt Werte – alte oder kaputte Daten dürfen
  nichts zum Absturz bringen. Werte, die gleich beim Laden sichtbar sind, bis `onMount` ausblenden,
  sonst blitzt der Standardwert aus dem statischen HTML auf.
- Einstellungen im localStorage (`gt-theme`, `gt-lang`, `gt-metronome`, `gt-finder`, `gt-chords`,
  `gt-tuner`); Skalen-/Akkordwahl steht in der URL (teilbar).
- Layout: ab 720px Seitenleiste, darunter Tab-Leiste unten. Helles/dunkles Theme über CSS-Variablen.
- Farben (`src/styles/global.css`): Akzent Waldgrün (hell #2f5e3a, dunkel #7fbf86), Blue Note/typische Töne
  Violett, Griffbrett dunkles Palisander, dunkles Theme grau (#1c1d1f). Grundton auf dem Griffbrett: `--fb-root`.
  Logo: `public/favicon.svg`, App-Icons daraus mit `npm run icons`. Neues Logo (G + T als Gitarre) ist in Arbeit.
  Auswahl-Leisten (`Seg`) mit vielen Optionen bekommen `cols={n}` → auf dem Handy Raster statt Wischen.

## Audio-Ausgabe (Safari)
- Alle Klänge über `output()` aus `src/lib/audio.ts` anschließen, nie direkt an `ctx.destination`.
- Safari (Mac) bindet Web Audio eines Tabs an das Ausgabegerät beim Öffnen des Tabs; nach einem Gerätewechsel
  (Interface, Kopfhörer, Ruhezustand) bleibt der Tab stumm – auch nach Neuladen, Kontext meldet trotzdem „running“.
  Deshalb läuft der Ton in Safari standardmäßig über ein `<audio>`-Element (MediaStreamDestination).
- Fehlersuche: `?debug` an die Adresse → Protokoll, Testton, Audio-Neustart, Ausgabe-Weg umschalten.

## Tonerkennung (Feintuning)
Getestet mit Line 6 Pod Go und Focusrite-Interface. Schwellen bei Bedarf hier anpassen:
- `NoteFinder.svelte`: Treffer nach 3 stabilen Messungen; Fehler nur bei clarity ≥ 0.9, 8 Messungen
  und frischem Anschlag.
- `pitch.ts`: Anschlag-Erkennung (Pegelsprung ×2), Gate ≈ −56 dBFS.
