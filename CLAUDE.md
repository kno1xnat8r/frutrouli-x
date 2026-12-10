# Arbeitsdatei für Claude (Lauf Ulli)

Stand: 10.12.2026 · Version 2.61 · Projektbeschreibung in `README.md`, Aufgaben und Ideen in `ARBEITSPAKETE.md`

## Arbeitsregeln (immer einhalten)

1. **Nichts auf `troxix` laden.** Dieses Spiel gehört ausschließlich in das Repo `frutrouli-x`.
2. **Auf `main` nur auf ausdrückliche Ansage.** Gearbeitet wird auf dem Arbeits-Branch. Jede Übertragung nach `main` braucht eine eigene, ausdrückliche Freigabe („verschiebe auf main“). Eine frühere Freigabe gilt nicht für spätere Änderungen.
3. **Version 3.0 erst auf „go“.** Auf `3.0` umbenennen, `DEV = false` setzen (entfernt „TEST“ und den Knopf WELT) und nach `main` übertragen: Das ist der letzte Schritt, und er passiert erst nach ausdrücklicher Freigabe. Vorher soll die App noch mit allen Welten gezeigt werden.
4. **„Noch nicht coden“ oder „erstmal nur Screenshots“** bedeutet: nur Vorschaubilder in einer Kopie im Arbeitsordner, keine Änderung am Repo.
5. **Ideen der Merkliste** in `ARBEITSPAKETE.md` nicht von selbst umsetzen, sondern nur auf Auftrag.
6. **Versionsnummer** bei jeder Änderung am Spiel in `js/app.js` **und** `sw.js` erhöhen, sonst kommt das Update nicht auf dem Handy an.
7. **Tests** vor jedem Commit: `node tests/tests.js` (aktuell 37/37) und `node tests/bildtest/bildtest.js` (160 Bilder unverändert). Ein Commit pro Schritt, Bearbeiten, Commit und Push getrennt ausführen.
8. **Rolle:** kritischer, fairer Sparringspartner. Widersprechen, wenn etwas unlogisch ist, Fakten von Meinungen trennen, nachfragen statt raten. Antworten auf Deutsch, verständlich (Spieler des Geschenks ist über 70).

## Vorhaben: Panorama-Druck (Weihnachten)

**Ziel:** Die ganze Straße Buschmühlenweg an Weihnachten als ein durchgehender Fotostreifen, etwa 5 bis 8 cm hoch. Keine Einzelteile.

**Letzter Stand:**

- Panorama-Datei erstellt: alle 11 Häuser in der Weihnachts-Nachtversion (Original-ChatGPT-Bilder, unskaliert), mit Lücken, Märkten, Bäumen und Schild wie im Spiel, aber ohne Ulli und ohne Hindernisse. Die Straße ist unten abgeschnitten.
- Größe: 16.056 × 1.296 Pixel, Seitenverhältnis etwa 12,4 : 1 (gerendert im Spiel mit Faktor 6).
- Druckmaße bei voller Breite: 5 cm hoch ≈ 62 cm breit, 8 cm ≈ 99 cm, 11 cm ≈ 136 cm.
- Die Datei liegt nur im temporären Arbeitsordner des alten Chats (`Weihnachten_Buschmuehlenweg.png`, `Weihnachten_Druck.zip`), **nicht im Repo**. Ein neuer Chat müsste sie aus `haeuser-weihnachten/` und dem Spiel neu erzeugen.
- Recherche: Ein Standardformat 8 × 99 cm gibt es bei den großen Anbietern nicht. Möglichkeiten: Wunschmaß bei myposter (Mindesthöhe unbestätigt), Fotolabor mit Rollenpapier (z. B. fotografenlabor.de, Anfrage nötig) oder **Weg 3**.
- **Entscheidung: Weg 3.** Ein Standard-Panoramaformat bestellen, die Streifen darauf platzieren und selbst zuschneiden.

| Bestellformat | Streifen (Breite × Höhe) | empfohlen |
|---|---|---|
| 20 × 60 cm | 58 × 4,7 cm | bis 3 Streifen |
| 30 × 90 cm | 88 × 7,1 cm | bis 3 Streifen |

  4 Streifen passen nur rechnerisch. Weil Labore am Rand oft 2 bis 3 mm abschneiden, sind 3 empfohlen.

**Offen:**

- Format (20 × 60 oder 30 × 90) und Anzahl der Streifen (1 bis 3) wählen.
- Danach die Druckdatei erzeugen: Blatt im gewählten Format mit Sicherheitsrand, Streifen mittig untereinander, feine Schnittmarken, als JPG (über 300 dpi möglich).
- **Die Druckdatei wird im alten Chat erzeugt**, sobald die Entscheidung steht.

## Automatischer Bildtest (eingerichtet am 05.12.2026)

**Benutzung:** `node tests/bildtest/bildtest.js` vergleicht, `--neu` schreibt die Referenzbilder neu (nur nach Freigabe). Referenzen in `tests/bildtest/referenz/` (8 Welten × 20 Abschnitte, Hochwasser seit 09.12.2026), Abweichungen landen als Bild (Referenz | jetzt | Unterschied in Pink) in `tests/bildtest/ergebnis/` (nicht im Repo). Kein Webserver nötig, Zeit und Zufall eingefroren, Kamera über „Erkunden“ mit Fingerwischen. Die Zeile mit der Versionsnummer wird nicht verglichen. Sicherung der Referenzbilder von 2.41 (11 Häuser) in `tests/bildtest/referenz-2.41/`. **Bekannte Schwäche:** Selten weichen nur fallende Blätter oder Schneeflocken am Himmel ab (Zeitmessung bei langsamem Rechner, z. B. am 08.12.2026 einmal 29 Bilder). Dann den Test noch einmal laufen lassen; erst wenn Häuser oder Gegenstände abweichen, ist etwas kaputt. **Wenn die Straße länger wird (weitere Häuser), `ABSCHNITTE` im Skript erhöhen.** **Neue Welten in `WELTEN` immer hinten anhängen:** Der eingefrorene Zufall läuft über alle Welten weiter; eine Welt in der Mitte verändert die Bilder aller folgenden Welten. Danach `--neu` und prüfen, dass `git status` nur die neuen Bilder zeigt.

### Ursprüngliche Beschreibung

**Sinn:** Die 33 Tests prüfen nur die Spiellogik (Sprünge, Hindernisse, Kalender, Fairness), nicht das Aussehen. Das Zeichnen in `js/app.js` hat viele Sonderfälle an festen Lückennummern (Garten, Treppe, Märkte, Friedhöfe, Zaun). Änderungen, z. B. ein weiteres Haus, können eine Welt unbemerkt kaputt machen (schwebendes Haus, Markt an falscher Stelle). Alle 7 Welten von Hand durchzusehen ist mühsam und fehleranfällig.

**Funktion:**

1. Ein Skript öffnet das Spiel unsichtbar im Browser (Playwright, Chromium).
2. Es fotografiert in jeder der 7 Welten feste Stellen der Straße (z. B. Schild, Garten, Treppe, Märkte, Haus 3 mit der winkenden Frau), ohne Zufall und mit angehaltenen Animationen, damit jedes Bild immer gleich aussieht.
3. Beim ersten Lauf entstehen Referenzbilder. Sie werden einmal angeschaut und freigegeben.
4. Bei jeder späteren Änderung vergleicht der Test Pixel für Pixel. Ohne Abweichung ist er grün. Bei Abweichung meldet er Welt und Stelle und erzeugt ein Bild mit markiertem Unterschied.
5. Bei gewollter Änderung werden die Referenzbilder nach Freigabe ersetzt.

**Grenzen:** Der Test erkennt Veränderungen, nicht ob etwas schön ist. iPhone-Eigenheiten (z. B. Ton auf dem iPhone 13 mini) findet er nicht, weil er in Chromium läuft. Spielgefühl und Schwierigkeit prüfen weiter die Fairness-Tests.

**Aufwand:** klein. **Risiko:** keins (am Spiel ändert sich nichts).

**Empfehlung:** vor allen weiteren größeren Ideen umsetzen, besonders vor „weitere Häuser“ und „Geburtstagswelt“.
