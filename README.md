# Lauf Ulli

8-bit Endless Runner im Hochformat als Progressive Web App. Ulli rennt, man tippt zum Springen.
Reines HTML, CSS und JavaScript, ohne Frameworks, ohne Build-Schritt, ohne externe Ressourcen.
Nach der Installation läuft das Spiel komplett offline.

**Stand: Prototyp 2.4 (Testversion)**

## Spielregeln

- **Kurz tippen**: kleiner Sprung (über niedrige Hindernisse)
- **Gedrückt halten**: hoher Sprung (über hohe Hindernisse)
- **Fliegende Hindernisse**: nicht springen, drunter durchlaufen
- Das Tempo steigt laufend. Wie schnell und wie dicht die Hindernisse kommen, hängt von der Stufe ab (siehe unten).
- Kombinationen: zwei oder drei niedrige Hindernisse dicht hintereinander (nur ein hoher Sprung kommt drüber)
  und Biene mit Baumstumpf direkt dahinter. Die Abstände werden mit der Zeit immer kürzer.
- Punkte = zurückgelegte Strecke. Der Highscore wird pro Gerät gespeichert.
- Musik: an Weihnachten Jingle Bells, an Ostern Vivaldis „Frühling“ (eigene 8-bit-Fassungen der gemeinfreien
  Melodien). Sie startet mit der Runde und schweigt auf Start- und Game-Over-Bildschirm.
- Pause-Knopf und Ton-aus-Knopf oben rechts (schaltet Effekte und Musik).
- **Erkunden** (Knopf auf dem Startbildschirm): ohne Ulli mit dem Finger durch die Straße wischen, nur die
  aktuelle Welt. „Zurück“ führt zum Startbildschirm.
- Der Startbildschirm zeigt, in wie vielen Tagen die nächste Welt beginnt (ohne ihren Namen zu verraten). Wechselt man die App, pausiert das Spiel automatisch.

## Stufen

Auf dem Startbildschirm (und nach jeder Runde) wählt der gelbe Knopf **STUFE** die Schwierigkeit.
Das Handy merkt sich die Stufe, jede Stufe hat ihren eigenen Highscore.

| | Spaziergang | Joggen | Sprint |
|---|---|---|---|
| Starttempo → Höchsttempo | 75 → 220 | 95 → 330 | 120 → 340 |
| Bienen ab | 25 s | 12 s | 5 s |
| Kombinationen | ab 40 s, nur Doppel | ab 15 s, alle | ab 5 s, alle |
| Trefferzone der Hindernisse | etwas kleiner (gnädiger) | normal | normal |

Spaziergang ist bewusst sehr gemütlich, Joggen entspricht Version 0.3. Beim ersten Start ist Joggen eingestellt.
Die Werte stehen in `js/game.js` unter `LEVELS`.

## iPad

Auf breiten Bildschirmen (iPad im Hoch- und Querformat) ist das Spielfeld höchstens so breit wie bei einem
Handy im Hochformat (Seitenverhältnis 0,6); links und rechts bleiben dunkle Ränder. Getippt werden kann überall, auch auf den Rändern. Spielablauf, Sichtweite
und Highscores sind dadurch auf allen Geräten gleich.

## Welten

Die Welt richtet sich nach dem Datum (gleiche Regeln wie im Poker-Spiel):

| Welt | Zeitraum |
|---|---|
| Winter | 27.12.–14.03. |
| Frühling | 15.03.–31.05. |
| Ostern | Palmsonntag bis Ostermontag (statt Frühling) |
| Sommer | 01.06.–31.08. |
| Herbst | 01.09.–30.11. |
| Halloween | 15.10.–31.10. (statt Herbst) |
| Weihnachten | 01.12.–26.12. |

## Hindernisse je Welt

| Welt | niedrig | hoch | fliegend |
|---|---|---|---|
| Frühling | Blumenkübel | Säcke Pflanzenerde | Storch |
| Ostern | Osterei | Osterhase | Schmetterling |
| Sommer | Wasserball | Grill mit Rauch | Biene |
| Herbst | Pfütze (Ulli spritzt und fällt) | Laubhaufen | Krähe |
| Halloween | Kürbis | Geist | Fledermaus |
| Winter | Eisplatte (Ulli rutscht und fällt) | Schneemann | Schneeball |
| Weihnachten | Geschenk | Tannenbaum | rote Christbaumkugel |

An Weihnachten trägt Ulli eine Weihnachtsmütze. Die Grafiken stehen in `js/sprites.js` (`WORLD_OBSTACLES`).

## Straße und Häuser

Ulli läuft auf einem Gehweg vor einer Häuserzeile. Die 11 Häuser wurden einzeln mit ChatGPT erzeugt,
je einmal im Sommer und einmal verschneit (Originale in `haeuser/` und `haeuser-winter/`), und mit
`tools/haeuser.py` freigestellt und auf Spielgröße gebracht (`img/haeuser/sommer/`, `img/haeuser/winter/`).
Beide Versionen werden mit demselben Ausschnitt verarbeitet und sind deshalb gleich groß.
Häuserversionen: Sommer, Frühling (auch Ostern), Herbst, Halloween (Nacht), Winter, Weihnachten (Nacht);
alle mit `tools/haeuser.py` auf dieselbe Größe gebracht. Hinter den Häusern läuft eine ferne Landschaft
(`hintergrund/` → `img/hintergrund/`, aufbereitet mit `tools/hintergrund.py`), je Jahreszeit eine Version (Ostern nutzt Frühling).
An Weihnachten: zwei Weihnachtsmärkte, großer Baum am Straßenschild, Schlitten mit Rentier, Weihnachtsmänner.
An Halloween: zwei Friedhöfe (mit Gruft bzw. Kirche), Vampire und ziehender Nebel vor den Häusern.
Für Weihnachten gibt es eine eigene Nachtversion je Haus von ChatGPT (`haeuser-weihnachten/` →
`img/haeuser/weihnachten/`, mit `tools/haeuser.py` als viertem Ordner). Fehlt sie für ein Haus, nimmt das
Spiel die Winterversion, dunkelt sie ab und lässt etwa drei Viertel der Fenster leuchten (an Halloween orange).
An Weihnachten tragen die kahlen Bäume Lichterketten. Die Reihenfolge entspricht den Dateinamen, nach dem letzten Haus beginnt die
Straße wieder von vorn. Zwischen Haus 11 und Haus 1 ist das Straßenende mit dem Schild „Buschmühlenweg“;
jede Runde beginnt dort.

Ulli läuft am unteren Rand eines breiten Gehwegs, dahinter liegt ein Rasenstreifen, dahinter die Häuser.
Der Rasen ist so breit, dass die Bienen davor fliegen und nicht vor den Häusern.
Die Laufebene liegt bei ca. 60 % der Bildschirmhöhe, damit der Daumen unten nicht das Spielfeld verdeckt
(auf kurzen Bildschirmen so hoch, wie es der Platz für Titel und Häuser erlaubt).
Häuser und Bäume werden blass und leicht durchsichtig gezeichnet, damit Ulli und die Hindernisse sich
abheben (Stärke: `BG_ALPHA`, `BG_SAT`, `BG_CONTRAST` in `js/app.js`).

Die Höhe jedes Hauses im Spiel steht in `tools/haeuser.py` (Tabelle `H`).

Zwischen den Häusern stehen Bäume, Büsche, Laternen, Mülltonnen, Einfahrten mit Garage, Gartenzwerge,
ein Fahrrad und eine Katze auf den Mülltonnen. Zwischen Haus 3 und 4 drei Garagen mit Fahrspuren im Rasen und rotem Lieferwagen, zwischen 4 und 5 eine
Treppe, die zwischen Bäumen einen Hang hinaufführt, davor ein halbrunder Platz mit Steinmauer, zwischen 5 und 6 ein Garten mit halb verdeckter Hütte hinter einer Einfahrt mit dunklem SUV (von vorn),
die von einer gelben Tonne blockiert wird,
eine Bushaltestelle zwischen Haus 8 und 9, vor Haus 6 ein Metallzaun in Anthrazit mit Tor und Weg zur Tür, vor Haus 3 eine winkende Frau (an Weihnachten mit Rentiergeweih-Haarreif und dampfendem Glühwein).
Zwischen Haus 11 und Haus 1 ist die größte Lücke. Sie sind im Code gezeichnet und ändern sich mit der
Welt (Blüten im Frühling, grün im Sommer, bunt im Herbst, kahl und verschneit im Winter, leuchtende Laternen
nachts). Breite und Inhalt jeder Lücke stehen in `js/app.js` in der Tabelle `GAPS`.

## Testversion

In der Testversion (`DEV = true` in `js/app.js`) gibt es auf dem Startbildschirm den gelben Knopf
**WELT**. Damit lässt sich jede Welt sofort auswählen. In der Endversion wird `DEV` auf `false` gesetzt,
dann erscheinen die Welten nur noch nach Kalender.

Zusätzlich im Browser:

- `?welt=halloween` (oder `fruehling`, `ostern`, `sommer`, `herbst`, `winter`, `weihnachten`): Welt direkt wählen
- `?debug=1`: Trefferzonen (rot = Ulli, blau = Hindernisse) und Tempo anzeigen

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Seite, Canvas, Knöpfe |
| `css/style.css` | Vollbild-Layout und Knöpfe |
| `js/sprites.js` | Pixel-Grafiken als Text: Ulli (Laufen, Springen, Treffer), Hantel, Hindernisse |
| `js/game.js` | Spiellogik ohne DOM: Sprungphysik, Tempo, Hindernisse, Kollision, Welten nach Kalender |
| `js/app.js` | Zeichnen, Eingabe, 8-bit-Töne (Web Audio), Speichern in `localStorage` |
| `sw.js` | Service Worker (Cache-First, Versionsnummer im Cache-Namen) |
| `manifest.json` | Web-App-Manifest (Hochformat, Vollbild) |
| `img/haeuser/sommer/`, `img/haeuser/winter/` | Häuser im Spiel (freigestellt, Spielgröße) |
| `haeuser/`, `haeuser-fruehling/`, `haeuser-herbst/`, `haeuser-halloween/`, `haeuser-winter/`, `haeuser-weihnachten/`, `hintergrund/` | Originale der Häuser von ChatGPT (werden nicht geladen) |
| `tools/haeuser.py` | Aufbereitung der Häuser |
| `icons/` | App-Icons (`icon-source.png` = Original, daraus 192/512 und maskable) |
| `tests/` | Tests: `node tests/tests.js` oder `tests/index.html` im Browser öffnen |

## Auf dem Handy testen (GitHub Pages)

1. Auf github.com im Repository **Settings → Pages** öffnen.
2. Unter **Build and deployment** bei *Source* „Deploy from a branch“ wählen.
3. Den Branch auswählen, auf dem die aktuelle Version liegt, Ordner `/ (root)`, **Save**.
4. Nach ein bis zwei Minuten erscheint oben die Adresse, z. B. `https://kno1xnat8r.github.io/frutrouli-x/`.
5. Auf dem Handy öffnen. Zum Installieren:
   - **iPhone (Safari):** Teilen → „Zum Home-Bildschirm“
   - **Android (Chrome):** Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“

**Update:** Nach Änderungen die Versionsnummer in `sw.js` und `js/app.js` erhöhen. Die App sucht selbst
nach neuen Versionen: beim Öffnen, wenn sie wieder in den Vordergrund kommt, alle 30 Minuten und auf
Knopfdruck („NACH UPDATE SUCHEN“ auf dem Start- und Game-Over-Bildschirm). Eine neue Version wird im
Hintergrund geladen; danach lädt die Seite einmal neu, aber nie mitten in einer Runde.
Die Versionsnummer steht immer unten rechts, auch während des Spiels.

## Herkunft der Grafiken

Ulli wurde nach einer mit ChatGPT erzeugten Vorlage von Hand als Pixel-Art (28×40) nachgezeichnet, mit kürzeren Haaren.
Die Häuser wurden mit ChatGPT erzeugt. Hindernisse, Himmel, Gehweg und Töne sind im Code erzeugt.
