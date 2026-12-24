# Lauf Ulli

8-bit Endless Runner im Hochformat als Progressive Web App. Ulli rennt, man tippt zum Springen.
Reines HTML, CSS und JavaScript, ohne Frameworks, ohne Build-Schritt, ohne externe Ressourcen.
Nach der Installation läuft das Spiel komplett offline.

**Stand: Version 3.0 (Endversion, an Ulli übergeben am 24.12.2026)**

## Spielregeln

- **Kurz tippen**: kleiner Sprung (über niedrige Hindernisse)
- **Gedrückt halten**: hoher Sprung (über hohe Hindernisse)
- **Fliegende Hindernisse**: nicht springen, drunter durchlaufen
- Das Tempo steigt laufend. Wie schnell und wie dicht die Hindernisse kommen, hängt von der Stufe ab (siehe unten).
- Kombinationen: zwei oder drei niedrige Hindernisse dicht hintereinander (nur ein hoher Sprung kommt drüber)
  und Biene mit Baumstumpf direkt dahinter. Die Abstände werden mit der Zeit immer kürzer.
- Punkte = zurückgelegte Strecke. Der Highscore wird pro Gerät gespeichert.
- Musik: an Weihnachten Jingle Bells, an Ostern Vivaldis „Frühling“, an Halloween der Anfang von Bachs
  Toccata d-Moll, am Geburtstag Happy Birthday (eigene 8-bit-Fassungen der gemeinfreien Stücke). Sie startet mit der Runde und schweigt auf Start- und Game-Over-Bildschirm.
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

Die Welt richtet sich nach dem Datum:

| Welt | Zeitraum |
|---|---|
| Winter | 27.12.–28.02. (im Schaltjahr 29.02.) |
| Frühling | 01.03.–31.05. |
| Ostern | Palmsonntag bis Ostermontag (statt Frühling) |
| Sommer | 01.06.–31.08. |
| Herbst | 01.09.–30.11. |
| Hochwasser | 22.09.–28.09. (statt Herbst) |
| Halloween | 15.10.–31.10. (statt Herbst) |
| Weihnachten | 01.12.–26.12. |
| Geburtstag (Lindenstraße) | 17.04.–19.04. (hat Vorrang vor allen Welten, auch vor Ostern); eigene Rekorde, Titel „ALLES GUTE ULLI“ |

## Hindernisse je Welt

| Welt | niedrig | hoch | fliegend |
|---|---|---|---|
| Frühling | Blumenkübel | Säcke Pflanzenerde | Storch |
| Ostern | Osterei | Osterhase | Schmetterling |
| Sommer | Gießkanne | Grill mit Rauch | Biene |
| Herbst | Pfütze (Ulli spritzt und fällt) | Laubhaufen | Krähe |
| Hochwasser | treibender Baumstamm | Betzi im Schwimmring | Stockente |
| Geburtstag | Hahn | Milchkanne | drei Schwalben |
| Halloween | Kürbis | Geist | Fledermaus |
| Winter | Eisplatte (Ulli rutscht und fällt) | Schneemann | Schneeball |
| Weihnachten | Geschenk | Tannenbaum | rote Christbaumkugel |

An Weihnachten trägt Ulli eine Weihnachtsmütze. Bei Hochwasser sitzt Ulli im Schlauchboot und rudert; bei jedem Zusammenstoß kentert das Boot. Am Geburtstag läuft der kleine Ulli (10 Jahre, ohne Hantel, etwas niedrigere Trefferzone); bei einem Zusammenstoß fällt er nach vorn und weint. Die Grafiken stehen in `js/sprites.js` (`WORLD_OBSTACLES`).

## Straße und Häuser

Ulli läuft auf einem Gehweg vor einer Häuserzeile mit **18 Häusern** (Buschmühlenweg). Reihenfolge, Lücken
und Gegenstände in den Lücken stehen in `js/app.js` in der Liste `STREET`:

01 · 01-01 · 02 · 02-01 · 03 · 04 · 05 · 05-01 · 06 · 06-01 · 07 · 08 · 08-01 · 08-02 · 09 · 10-E · 11

`10-E` ist ein Ensemble aus zwei Häusern, die sich eine Wand teilen (zählt als zwei Häuser). `08-01` steht
auf einer Anhöhe (Original `08-01-A_Haus.png`). Nach Haus 11 beginnt die Straße wieder von vorn; dazwischen
ist das Straßenende mit dem Schild „Buschmühlenweg“, jede Runde beginnt dort.

Alle Häuser wurden einzeln mit ChatGPT erzeugt, je Haus in sechs Versionen: Sommer, Frühling (auch Ostern),
Herbst, Halloween (Nacht), Winter, Weihnachten (Nacht). Originale in `haeuser/`, `haeuser-fruehling/`,
`haeuser-herbst/`, `haeuser-halloween/`, `haeuser-winter/`, `haeuser-weihnachten/` (werden nicht geladen).
Freigestellt und auf Spielgröße gebracht nach `img/haeuser/<Version>/`:

- die 11 ursprünglichen Häuser mit `tools/haeuser.py` (Höhe je Haus in der Tabelle `H`),
- die neuen Häuser mit `tools/neue_haeuser.py` (Höhe in `HOEHE`, abgeschnittener Bürgersteig bzw. Mauer je
  Bild in `UNTEN_AB`). Jede Version ist so breit wie das Sommerbild, das Spiel stellt sie unten bündig auf.

Fehlt für ein Haus eine Version, nimmt das Spiel das Sommerbild (an Weihnachten das Winterbild), dunkelt es
nachts ab und lässt etwa drei Viertel der Fenster leuchten (an Halloween orange).
Hinter den Häusern läuft eine ferne Landschaft (`hintergrund/` → `img/hintergrund/`, aufbereitet mit
`tools/hintergrund.py`), je Jahreszeit eine Version (Ostern nutzt Frühling).
An Weihnachten: zwei Weihnachtsmärkte, großer Baum am Straßenschild, Schlitten mit Rentier, Weihnachtsmänner,
Lichterketten an den kahlen Bäumen. An Halloween: zwei Friedhöfe (mit Gruft bzw. Kirche), Vampire und
ziehender Nebel vor den Häusern.

Ulli läuft am unteren Rand eines breiten Gehwegs, dahinter liegt ein Rasenstreifen, dahinter die Häuser.
Der Rasen ist so breit, dass die Bienen davor fliegen und nicht vor den Häusern.
Die Laufebene liegt bei ca. 60 % der Bildschirmhöhe, damit der Daumen unten nicht das Spielfeld verdeckt
(auf kurzen Bildschirmen so hoch, wie es der Platz für Titel und Häuser erlaubt).
Häuser und Bäume werden tagsüber etwas blasser gezeichnet, damit Ulli und die Hindernisse sich
abheben (Stärke: `BG_HAZE`, `BG_SAT`, `BG_CONTRAST` in `js/app.js`).

Zwischen den Häusern stehen Bäume, Büsche, Laternen, Mülltonnen, Einfahrten mit Garage, Gartenzwerge,
ein Fahrrad und eine Katze auf den Mülltonnen. Nach Haus 03 drei Garagen mit Fahrspuren im Rasen und rotem
Lieferwagen, nach Haus 04 eine Treppe, die zwischen Bäumen einen Hang hinaufführt, davor ein halbrunder Platz
mit Steinmauer, direkt vor Haus 06 ein Garten mit halb verdeckter Hütte hinter einer Einfahrt mit dunklem SUV
(von vorn), die von einer gelben Tonne blockiert wird, nach Haus 08 eine Bushaltestelle (an Weihnachten ein
Weihnachtsmarkt, an Halloween ein Friedhof), vor Haus 06 ein Metallzaun in Anthrazit mit Tor und Weg zur Tür, vor Haus 3 eine winkende Frau (an Weihnachten mit Rentiergeweih-Haarreif und dampfendem Glühwein).
Nach Haus 11 ist die größte Lücke. Die Gegenstände sind im Code gezeichnet und ändern sich mit der
Welt (Blüten im Frühling, grün im Sommer, bunt im Herbst, kahl und verschneit im Winter, leuchtende Laternen
nachts). Breite und Inhalt jeder Lücke stehen in `js/app.js` in der Liste `STREET`, besondere Ausstattung
je Haus (winkende Frau, Zaun) in `HOUSE_EXTRA`.

## Endversion und Werkstatt

Seit Version 3.0 ist `DEV = false` in `js/app.js`: Die Welten erscheinen nur noch nach Kalender, es gibt
kein „TEST“ und keinen Knopf **WELT**. Für den Schenkenden gibt es den Werkstatt-Zugang:
`https://kno1xnat8r.github.io/frutrouli-x/?werkstatt=1` schaltet in diesem Browser den Knopf WELT dauerhaft
ein (unten rechts steht dann „WERKSTATT“), `?werkstatt=0` schaltet ihn wieder aus. Mit `DEV = true` gibt es
den Knopf überall (frühere Testversion).

Zusätzlich im Browser:

- `?welt=halloween` (oder `fruehling`, `ostern`, `sommer`, `herbst`, `hochwasser`, `winter`, `weihnachten`, `geburtstag`): Welt direkt wählen (nur mit Werkstatt oder `DEV = true`)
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
| `img/haeuser/<Version>/`, `img/hintergrund/` | Häuser und Hintergrund im Spiel (freigestellt, Spielgröße) |
| `haeuser/`, `haeuser-fruehling/`, `haeuser-herbst/`, `haeuser-halloween/`, `haeuser-winter/`, `haeuser-weihnachten/`, `hintergrund/` | Originale der Häuser von ChatGPT (werden nicht geladen) |
| `tools/haeuser.py`, `tools/neue_haeuser.py`, `tools/hintergrund.py`, `tools/hochwasser.py`, `tools/geburtstag.py`, `tools/weihnachten.py` | Aufbereitung der Häuser, des Hintergrunds, der Hochwasser-Fahrzeuge (`img/hochwasser/`), der Lindenstraße (`img/geburtstag/` aus `geburtstagswelt/`) und von Markt, Karussell, Schlitten und Baum an Weihnachten (`img/weihnachten/` aus `weihnachtswelt/`) |
| `icons/` | App-Icons (`icon-source.png` = Original, daraus 192/512 und maskable) |
| `tests/` | Tests: `node tests/tests.js` oder `tests/index.html` im Browser öffnen |
| `tests/bildtest/` | Bildtest aller Welten: `node tests/bildtest/bildtest.js` (Referenzbilder in `referenz/`) |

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
