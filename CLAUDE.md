# Arbeitsdatei für Claude (Lauf Ulli)

Stand: 17.12.2026 · Version 2.106 · Projektbeschreibung in `README.md`, Aufgaben und Ideen in `ARBEITSPAKETE.md`

## Arbeitsregeln (immer einhalten)

1. **Nichts auf `troxix` laden.** Dieses Spiel gehört ausschließlich in das Repo `frutrouli-x`.
2. **Auf `main` nur auf ausdrückliche Ansage.** Gearbeitet wird auf dem Arbeits-Branch. Jede Übertragung nach `main` braucht eine eigene, ausdrückliche Freigabe („verschiebe auf main“). Eine frühere Freigabe gilt nicht für spätere Änderungen.
3. **Version 3.0 erst auf „go“.** Auf `3.0` umbenennen, `DEV = false` setzen (entfernt „TEST“ und den Knopf WELT) und nach `main` übertragen: Das ist der letzte Schritt, und er passiert erst nach ausdrücklicher Freigabe. Vorher soll die App noch mit allen Welten gezeigt werden.
4. **„Noch nicht coden“ oder „erstmal nur Screenshots“** bedeutet: nur Vorschaubilder in einer Kopie im Arbeitsordner, keine Änderung am Repo.
5. **Ideen der Merkliste** in `ARBEITSPAKETE.md` nicht von selbst umsetzen, sondern nur auf Auftrag.
6. **Versionsnummer** bei jeder Änderung am Spiel in `js/app.js` **und** `sw.js` erhöhen, sonst kommt das Update nicht auf dem Handy an. Nach 2.99 geht es mit 2.100, 2.101 … weiter (3.0 ist für die Übergabe reserviert; die Nummer wird nur als Text verglichen, nie als Zahl).
7. **Tests** vor jedem Commit: `node tests/tests.js` (aktuell 40/40) und `node tests/bildtest/bildtest.js` (160 Bilder unverändert). Ein Commit pro Schritt, Bearbeiten, Commit und Push getrennt ausführen.
8. **Rolle:** kritischer, fairer Sparringspartner. Widersprechen, wenn etwas unlogisch ist, Fakten von Meinungen trennen, nachfragen statt raten. Antworten auf Deutsch, verständlich (Spieler des Geschenks ist über 70).

## Übergabe (Stand 17.12.2026, Spiel 2.106 auf dem Arbeits-Branch, 2.105 auf `main`)

**Erledigt am 12.12.2026:** Schneemann (Winter), Tanne und Geschenk (Weihnachten) nach ChatGPT-Vorlagen von Hand nachgezeichnet und eingebaut (2.65), ebenso Kürbis und Geist (Halloween, 2.66; Geist gespiegelt, schaut zu Ulli). Details in `ARBEITSPAKETE.md`. 2.66 ist auf `main`.

**Sprung: Versuch 2.67 verworfen, 2.68 = Sprung von 2.66.** In 2.67 begann jeder Sprung als kleiner Sprung (18 px) mit Nachschub beim Halten (0,12–0,3 s). Der Nutzer empfand das als komisch (drei spürbare Stufen) und mochte den alten Sprung lieber. **Wichtig für später:** Beim alten Sprung ergibt normales Tippen (ca. 0,1 s) schon rund 45 von 53 px und überwindet damit jedes Hindernis; der in den Tests angenommene „kurze Sprung“ (14,4 px) wird in der Praxis nie erreicht. Das ist bewusst so gewollt (Entscheidung 12.12.2026), nicht noch einmal „reparieren“.

**Erledigt am 13.12.2026: Bäume und Büsche (2.69)** aus `baeume/`, erzeugt mit `python3 tools/baeume.py` (ohne `-I`, danach `tools/__pycache__` löschen) nach `img/baeume/` (54 Bilder, alle in `sw.js`). Große Bäume Linde/Ulme/Eiche im Wechsel, neben Haus 06 fest eine Linde (`BIG_AT` in `js/app.js`), kleiner Baum Magnolie, Busch. Garten mit Ulmen, Linden, Magnolie, Büschen; Treppe mit Ulmen bis an die Treppe und Büschen am Hang. Nachts werden die Bäume wie die Häuser nach der Abdunklung gezeichnet. Geburtstagswelt unverändert.

**Straßenende (2.70–2.73):** Lücke nach Haus 11 von 170 auf 200 px verbreitert (`'BbhSZB'`): direkt neben Haus 11 eine Eiche (`BIG_AT['11'] = ['eiche']`, gilt je großem Baum der Lücke), Magnolie daneben, hinter dem Schild wieder die Ulme. Weihnachten: links neben dem großen Baum eine rote Bude (`bude1`) und links davon ein kleiner geschmückter Baum (`baum_klein`). Halloween: dort weiter keine großen Bäume (Kirche). Bildtest-Referenzen erneuert (alle 160, weil alles nach dem Schild um 30 px rückt).

**Erledigt am 13.12.2026: Hindernisse einheitlich (2.74–2.76).** Nach ChatGPT-Vorlagen von Hand nachgezeichnet: Kübel, Gießkanne, Laubhaufen (2.74), Hahn und Milchkanne (2.75), Hase (2.76, in 2.77 wieder verworfen: der frühere Hase 21 × 26 bleibt). Erdsäcke, Grill und Ei bleiben in eigener Fassung (Wunsch des Nutzers; die ChatGPT-Erdsäcke gefielen nicht), nur größer. Größen: hoch etwa 28 px, niedrig 16 bis 18 px, flach (Pfütze, Eisplatte, Treibholz) unverändert. Testgrenze niedrig jetzt 20 px statt 14,4 (`LOW_MAX` in `tests/tests.js`), hoch mindestens 8 px höher als das niedrige derselben Welt. **Breite hoher Hindernisse höchstens etwa 27 px:** Bei Spaziergang (Tempo ≈ 91, wenn die ersten hohen kommen) reicht sonst normales Tippen nicht mehr (nachgerechnet mit Simulation aus `game.js`).

**Laternen (2.78):** drei zusätzliche Laternen `L` in den Lücken nach 02-01, 03 und 09 (nachts leuchtend, tagsüber nicht).

**Doppel und Dreier fair (2.79):** Nach 2.76 waren breite niedrige Hindernisse (Kürbis 19, Geschenk 18, Hahn 18, Gießkanne 22) als Doppel mit normalem Tippen nicht mehr zu schaffen (Zeitfenster 0 ms). Lösung (Weg 2, Entscheidung des Nutzers): Aussehen bleibt, niedrige Hindernisse zählen nur `LOW_HIT_W = 12` px breit in der Mitte (`lowTrim` in `js/game.js`), und bei Doppel und Dreier gilt `PAIR_GAP` zwischen den Trefferzonen (Hindernisse rücken zusammen). Neuer Test simuliert mit echter Physik und normalem Tippen (0,1 s) jedes Doppel und Dreier jeder Welt und verlangt mindestens 50 ms Zeitfenster (heute 54 bis 142 ms; knappstes: Hahn-Dreier beim Sprint). **Mittelweg (2.87):** Die Trefferzone war nach Abzug des Randes nur 6 bis 8 px breit (Kürbis sichtbar berührt ohne Treffer, fiel in Halloween auf). Jetzt gilt `LOW_HIT_W = 12` **nach** dem Rand (`lowTrim(w, k)`), schmale Hindernisse (Ei, Kübel) bleiben wie sie sind; dafür `PAIR_GAP` 14 → 8. Knappstes Zeitfenster jetzt 64 ms (Geburtstag-Doppel beim Sprint), seit dem größeren Hahn (2.91) 56 ms. Mehr Höhe beim Hahn ginge nur mit `PAIR_GAP` 6 für alle Welten. Nachgerechnet: 14 px Trefferzone ginge nur mit fast aneinanderstoßenden Hindernissen.

**Zweisprung (2.80):** neue Kombination: zwei hohe Hindernisse mit `TWIN_GAP = 0,65` s Lücke (landen, sofort wieder springen). Spaziergang ab 90 s, Joggen ab 30 s, Sprint ab 15 s (`combos` in `js/game.js`). Test: mit normalem Tippen und 0,4 s Reaktion nach dem Landen in jeder Welt schaffbar (bei 0,45 s Reaktion nicht mehr überall). Zum Vergleich: normaler Mindestabstand anfangs 0,66 bis 0,8 s, beim Joggen später 0,52 s. Ein Sprung über zwei direkt nebeneinander stehende hohe Hindernisse wurde nachgerechnet und verworfen: anfangs für breite (Geist, Erdsäcke, Laubhaufen) auch mit Halten praktisch unschaffbar, bei hohem Tempo kaum schwerer als ein einzelnes.

**Gruft und Friedhof (2.81):** Halloween-Kulissen von ChatGPT statt der selbst gezeichneten (`makeGraveyard`/`makeGraveyard2` entfernt). Vorlagen ohne Rasenfläche (`halloweenwelt/gruft_2.png`, `friedhof_2.png`; die ersten Fassungen mit grünem Bodenstreifen wirkten wie daraufgestellt), erzeugt mit `python3 tools/halloween.py` nach `img/halloween/` (Gruft 92 × 39, Friedhof 165 × 52), auf Wunsch dunkler: `nightLook` mit `HW_DARK` in `js/app.js` (2.82: 0,25, 2.83: 0,4; Kerze und Glocke bleiben hell). Gruft an der Bushaltestelle (P, Lücke 08). Friedhof am Straßenende **links** in Lücke 11 (rechts vom Schild sind nur etwa 48 px frei, nicht 110): Kirche links vom Schild, das Schild steht vor dem Kirchenschiff; dafür fallen in Halloween Eiche, Magnolie, Busch und Vampir der Lücke weg, nur der Baum rechts vom Schild bleibt. Beide werden nach der Abdunkelung gezeichnet (`glowAt`), Kerze und Glocke leuchten. Bildtest: nur halloween_01, 13, 19, 20 neu. **Fledermaus (2.83)** größer neu gezeichnet, 26 × 14 (zum Vergleich Storch 28 × 12, Schwalben 32 × 12); Unterkante bleibt 46 px über dem Boden, Stehen bleibt sicher.

**Himmel als Verlauf (2.92):** statt drei flacher Farbbänder ein weicher Verlauf durch die drei Farben `sky` (`drawBackground` in `js/app.js`); der Mond in Halloween wird mit demselben Verlauf ausgeschnitten. Geburtstag bleibt einfarbig (drei gleiche Farben). Bildtest: alle 160 Referenzen neu.

**Fahrzeuge Hochwasser (2.93):** Zwei Fahrzeuge (140 px) sind breiter als Haus 02 (91 px). Sie wurden nur vorgemerkt, solange das Haus im Bild war; ging es links hinaus, verschwand der überstehende Teil plötzlich (nur bei zwei Fahrzeugen, daher „nicht immer“). Jetzt mit 80 px Spielraum vorgemerkt, ebenso die Sandhaufen.

**Pfütze und Eisplatte breiter (2.94):** Bild 30 statt 22 px breit, Trefferzone 14 statt 12 px (`FLAT_HIT_W` für Hindernisse bis `FLAT_H = 6` hoch, `lowTrim(w, k, h)` in `js/game.js`). Nachgerechnet: 14 px ist das Höchste mit Doppeln (knappstes Fenster 52 ms, Sprint-Doppel), 16 px nur noch 28 ms. „Nur Joggen und Sprint“ hilft nicht, der Sprint ist am knappsten. Bei Doppeln berühren sich die Bilder (wirken wie eine lange Pfütze), gewollt. Der alte Test „Doppel mit hohem Sprung lösbar“ zählt jetzt die Trefferzone statt der Bildbreite. Treibholz unverändert.

**Geburtstag: Hintergrund so hoch wie in den anderen Welten (2.95):** Vorher war die ganze Vorlage (mit viel Himmel) auf 216 × 144 verkleinert und gespiegelt, sichtbar nur 38 px Landschaft, die Straße wirkte leer. Jetzt mit `tools/hintergrund.py` wie die anderen Welten (gleicher Maßstab 1536 → 659, Himmel freigestellt, Ränder angeglichen): 659 × 132. `tools/geburtstag.py` erzeugt den Hintergrund nicht mehr. In der Runde geprüft: Hahn, Milchkanne und Schwalben heben sich weiter gut ab (stehen vor Asphalt und Rasen).

**Geburtstag: neuer Hintergrund, gedämpft (2.96):** Die Kirche mit dem spitzen Turm zog den Blick auf sich. Neue ChatGPT-Vorlage `geburtstagswelt/hintergrund_geburtstag.png` (Prompt: alter Hintergrund als Grundlage, Elemente aus einem Gemini-Bild klein und fern ergänzt, einfarbiger Himmel, Ränder nahtlos): Höfe, niedrige Feldsteinkirche, Stall, Teich, Strommasten, Strohhocken; 659 × 109. Dazu `farFade` in `WORLD_LOOK` (nur Geburtstag): Farbe 0,6, Kontrast 0,75, Dunst zur Himmelsfarbe 0,3 (`fade` in `js/app.js`; in der Vorschau gewählt aus leicht / mittel / stark).

**Geburtstag: Bäume dichter (2.97):** meist zwei Baumgruppen je Lücke, leicht überlappend (`LIND` mit negativen Abständen). Der Heuwagen steht vor einer Baumgruppe. **Das Fahrrad** (22 × 14, blass) ist vor Bäumen und vor dem Zaun von Haus D nicht zu erkennen (sieht aus wie ein Rosenbusch), deshalb steht es frei zwischen Haus D und den Bäumen. Bildtest: In diesem Container wechseln sich zwei Listen ab (48 oder 58 Abweichungen), beide auch ohne Änderung; die Geburtstagswelt ist ohnehin nicht im Bildtest.

**Test-Stufe SPRINT+ (2.98):** Frage des Nutzers: Macht ein schwererer Sprint noch Spaß? Statt den Sprint zu ändern, eine vierte Stufe nur in der Testversion (`sprintplus` in `LEVELS`, `test: true`; `js/app.js` blendet Test-Stufen bei `DEV = false` aus und setzt eine gespeicherte Test-Stufe dann auf Joggen zurück). Werte: Start 150 (Sprint 120), Anstieg 4,0 (3,0), kürzester Abstand 0,6 → 0,48 s (0,7 → 0,56), Kombinationen 45 → 85 % (35 → 75), Zweisprung ab 10 s, Dreier ab 15 s, fliegende ab 4 s mit 30 % (22). **Höchsttempo bleibt 340:** Sichtweite 173 px, bei 340 bleiben 0,51 s, der Test verlangt 0,5 s. **Größere Trefferzonen sind kein guter Hebel** (niedrige wegen der Doppel auf 12/14 px begrenzt, Rand 2 → 1 px kaum spürbar). Doppel und Dreier werden bei mehr Tempo sogar leichter (Zeitfenster SPRINT+ 84 bis 188 ms, Sprint 52 bis 118 ms). Die Tests prüfen jede Stufe aus `LEVEL_ORDER`, daher 44 statt 40. Pixelschrift hat jetzt `+`. **Offen:** Ergebnis vom Handy; danach übernehmen, Mittelweg oder verwerfen. Vor 3.0 die Stufe entfernen oder in den Sprint übernehmen.

**Sprint = SPRINT+ (2.99):** Der Nutzer fand SPRINT+ „herausfordernd, das Adrenalin steigt schneller“. Sprint hat jetzt dessen Werte, die Test-Stufe ist entfernt (auch der Filter für `test` in `js/app.js`). **Alte Sprint-Werte** (bis 2.98) stehen als Kommentar über `sprint` in `js/game.js`: Start 120, Anstieg 3,0, kürzester Abstand 0,7 → 0,56 s, Kombinationen 35 → 75 %, fliegende ab 5 s mit 22 %, Biene-stumpf ab 8 s, Zweisprung ab 15 s, Dreier ab 25 s. Der SPRINT+-Rekord wird beim ersten Start einmalig zum Sprint-Rekord (auch am Geburtstag), eine gespeicherte Stufe SPRINT+ wird zu SPRINT (im Browser geprüft).

**Rekord-Fähnchen (2.100):** `drawRecordFlag` in `js/app.js`, gezeichnet vor den Hindernissen: Stange 24 px hoch hinten am Gehweg (Fuß bei `GROUND - 26`, also hinter Ullis Laufbahn, keine Verwechslung mit Hindernissen), roter Wimpel flattert (zwei Bilder, 250 ms), darüber die Rekordzahl. Steht dort, wo Ulli den Rekord dieser Welt und Stufe erreicht (`REC_X + hi * SCORE_DIV - state.dist`); `hi` ändert sich erst nach der Runde. Geprüft in Sommer, Weihnachten (Nacht) und Geburtstag (Sepia).

**Laufbuch (2.101):** Knopf LAUFBUCH (weiß wie ERKUNDEN, beide in einer Zeile `menu-row`, sonst verdeckt die Knopfreihe auf dem iPhone SE Ulli). Seite `drawLogbookPage` in `js/app.js` (statt HUD, solange `logOpen`): Gesamt-km gelb, je Stufe km und Medaillen `MEDAL_KM` 10/25/50/100/150 (2.102: Stufe und Medaillenzahlen in Schriftgröße 2, unter den Medaillen nur die Zahl ohne „KM“, sonst zu breit; passt so gerade auf das iPhone SE). Nach jeder Runde `ulli.laufbuch[stufe] += score` (1 Punkt = 1 m), zählt erst ab 2.101. Pixelschrift hat jetzt `Ä` und `,`. Rekordmedaille bewusst verworfen. Hinweis Vorschau: Der Update-Knopf erscheint nur über https (in der Vorschau-Kopie für localhost freigeschaltet).

**Siegerkränze (2.103):** zweite Laufbuch-Seite, erst sichtbar, wenn eine Stufe alle Medaillen hat (`MEDALS_FULL` = 150 km). Kränze `WREATH_KM` 200/300/400/500, alle grün, Schleife Bronze/Silber/Gold/Gold, der 500er zusätzlich mit goldenem Stern in der Mitte (`STAR`, 2.104; vorher rote Schleife), 30 × 28 px, damit sie nicht an den Text stoßen. Umblättern: wischen (über 40 px) oder Pfeil am Rand antippen (`logTurn`); Pfeil und zwei Seitenpunkte nur nach Freischaltung. Stufen ohne alle Medaillen zeigen „ERST ALLE MEDAILLEN“. Nach der Runde, die 150 km überschreitet, einmalig „NEU IM LAUFBUCH: SIEGERKRÄNZE!“ (`newWreaths`). 500 km je Stufe ist bewusst ein Fernziel für ständiges Spielen.

**Weihnachten: Sterne hinter der Landschaft (2.105):** Die 18 festen Sterne (`drawBackground`) wurden nach `drawFarLand` gezeichnet und lagen über Turm und Hügeln. Jetzt davor: Die Landschaft verdeckt sie, am freien Himmel bleiben sie. Der fallende Schnee liegt weiter vor allem (gewollt). Bildtest: nur `weihnachten_*` neu (`--neu`, danach die übrigen Referenzen mit `git checkout` zurückgeholt, damit deren Zufallsabweichungen nicht übernommen werden).

**Laufbuch-Beispiel (2.106):** nur bei `DEV = true` steht im Laufbuch neben ZURÜCK der Knopf BEISPIEL (`btn-demo`, Zeile `back-row`). Er zeigt `LOG_DEMO` (Spaziergang 520, Joggen 320, Sprint 150 km) statt der echten Werte (`logShown`), damit der Nutzer Medaillen und Kränze auf dem Handy sehen kann; gespeichert wird nichts. ZURÜCK schaltet ihn wieder aus. ZURÜCK allein bleibt 220 px breit (Erkunden).

**Bildtest am 14.12.2026:** in einem neuen Container dauerhaft 47 bis 48 Abweichungen (Blätter, Nebel, Wasser), auch beim unveränderten Stand 2.82. Liegt am Rechner, nicht am Spiel; Häuser und Kulissen weichen nicht ab. Prüfen: Liste und Pixelzahlen müssen vor und nach einer Änderung gleich sein.

**Heutige Hindernisse** (Raster in `js/sprites.js`, `WORLD_OBSTACLES`, Breite × Höhe in Spielpixeln):

| Welt | niedrig | hoch | fliegend |
|---|---|---|---|
| Frühling | Kübel `FLOWERPOT` 16 × 17 | Erdsäcke `SOILSACKS` 26 × 28 | Storch 36 × 16 (2.89, vorher 28 × 12) |
| Ostern | Ei `EGG` 14 × 17 | Hase `BUNNY` 21 × 26 (frühere Fassung) | Schmetterling 20 × 13 (2.89, vorher 13 × 8) |
| Sommer | Gießkanne `CAN` 22 × 16 | Grill `GRILL` 20 × 28 | Biene (Grundhindernis `BEE1/2`, kein eigenes) 20 × 12 (2.89, vorher 14 × 8) |
| Herbst | Pfütze `PUDDLE` 30 × 6 (flach, 2.94, Trefferzone 14) | Laubhaufen `LEAFPILE` 27 × 26 | Krähe 22 × 13 (2.89, vorher 14 × 8) |
| Halloween | Kürbis `PUMPKIN` 19 × 16 | Geist `GHOST` 26 × 28 | Fledermaus 26 × 14 (2.83, vorher 18 × 10) |
| Winter | Eisplatte `ICE` 30 × 5 (flach, Ulli rutscht, 2.94, Trefferzone 14) | Schneemann `SNOWMAN` 22 × 30 | Schneeball-Schwall `SNOWBALLS1/2` 28 × 14 (2.84: drei große Schneebälle, vorher ein Schneeball 8 × 8; 2.85: Wurfstriche in `drawObstacles`, nur Optik, und kein Wippen) |
| Weihnachten | Geschenk `GIFT` 18 × 16 | Tannenbaum `XMASTREE` 19 × 28 | Christbaumkugel `BAUBLE1/2` 14 × 17 (2.86, vorher 9 × 10; 2.88: zwei Bilder, wackelt 1 px wie die Schneebälle; geworfen mit Wurfstrichen wie die Schneebälle, Liste `thrown` in `drawObstacles`) |
| Hochwasser | Treibholz `DRIFTLOG` 20 × 8 (flach) | Schwimmring `BETZI_RING` 26 × 27 | Ente 20 × 13 |
| Geburtstag | Hahn `HAHN` 20 × 19 (2.91, vorher 18 × 18; 20 × 20 scheitert am Doppel-Test beim Sprint, 46 ms) | Milchkanne `MILCHKANNE` 25 × 28 (2.90 neu gezeichnet: breiter Bauch, Henkelringe; die schmale Fassung 17 × 28 wirkte zweideutig) | Schwalben 41 × 17 (2.89, vorher 32 × 12) |

**Fairness-Grenzen** (prüfen die Tests automatisch): niedrig höchstens 20 hoch (Breite egal, es zählt die Trefferzone: 12 px, flache 14 px), Doppel und Dreier mit normalem Tippen mindestens 50 ms Zeitfenster (Trefferzone niedriger Hindernisse höchstens 12 px breit); hoch mindestens 8 px höher als das niedrige der Welt und mindestens 20 px unter dem hohen Sprung (53,3), also höchstens 33 hoch. Breite hoher Hindernisse prüft kein Test: höchstens etwa 27 halten (siehe oben). Fliegende Hindernisse schweben 46 px über dem Boden. Breite fliegender Hindernisse ist für die Kombination fliegend + hoch unkritisch (nachgerechnet 14 bis 40 px: gleiches Zeitfenster, weil sie schneller sind und vorbei sind, wenn das hohe kommt).

**Bewährtes Vorgehen mit ChatGPT-Bildern:**

- **Hindernisse als Pixel-Raster nachzeichnen** (Zeichen aus `PALETTE`, neue Farben mit freien Buchstaben hinten anhängen; Test „kein Buchstabe doppelt“), nicht automatisch verkleinern: Bei 14 bis 25 Pixel Höhe wird das sonst Pixelbrei. Hilfreich: erst automatisch auf Zielgröße bringen und auf Palettenfarben runden, dann von Hand säubern.
- **Kulissen** (Buden, Häuser, Bäume) dagegen automatisch: `freistellen()` in `tools/hochwasser.py` (Flutfüllung von den Ecken), dazu `loecher()` und `klein()` in `tools/geburtstag.py` (eingeschlossene Hintergrundreste entfernen, verkleinern, Randpixel ganz oder gar nicht); `tools/weihnachten.py` zusätzlich `gruensaum()` gegen grüne Ränder. Hintergrund knallgrün, bei grünem Motiv Magenta.
- **Erst Vorschau, dann einbauen:** Repo-Kopie im Arbeitsordner (`git ls-files | tar …`), dort ändern und mit einer Kopie von `tests/bildtest/bildtest.js` (eigenes `ROOT`, `REF`, `OUT`, nur eine Welt in `WELTEN`) Bilder vorher/nachher erzeugen; vergrößerte Ausschnitte zeigen. Für Bilder aus einer laufenden Runde: `js/app.js` in der Kopie um `window._st = function () { return state; };` vor `function render()` ergänzen und Hindernisse per `page.evaluate` setzen (`?debug=1` zeigt Trefferzonen).
- **Trefferzone** eines Hindernisses = Rechteck des Rasters, links, rechts und oben um 2–3 Pixel gekürzt (`obstacleBox` in `js/game.js`). Abstehende Arme oder Zweige zählen daher kaum; leere Flächen im Rahmen nur dann ein Problem, wenn Ulli sie berühren kann, ohne zugleich sichtbare Teile zu berühren (z. B. hinten unten beim Landen).
- **Bildtest sieht keine Hindernisse** (fotografiert im Modus „Erkunden“). Hindernisse deshalb immer mit Vorschau aus einer laufenden Runde prüfen.
- **Bildtest:** Beim ersten Lauf nach einer Änderung weichen oft rund 48 Bilder nur wegen Blüten, Schnee oder Nebel ab; zweiter Lauf ist dann grün. Bei gewollten Änderungen `--neu`, danach mit `git status` prüfen, dass nur die erwarteten Bilder geändert sind.
- **Bilder in `sw.js`** in die Liste aufnehmen (fehlt eine Datei, kommen keine Updates mehr aufs Handy); prüfbar mit einem kurzen Node-Aufruf, der `ASSETS` gegen die Dateien abgleicht.

## Panorama-Druck (Weihnachten): gestrichen

Am 16.12.2026 gestrichen: Der Nutzer hat statt des Panorama-Drucks einen Kalender gefertigt.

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
