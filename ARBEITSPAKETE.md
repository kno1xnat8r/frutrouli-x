# Arbeitspakete

Stand: 09.12.2026 · aktuelle Version: 2.57 · kein Zeitdruck, Übergabe zurückgestellt

## Erledigt

| Paket | Inhalt | Version |
|---|---|---|
| Bildtest mit Hochwasser | Hochwasser-Welt in den Bildtest aufgenommen (am Ende der Liste, damit die anderen Welten gleich bleiben): 8 Welten × 20 = 160 Bilder; die 140 bisherigen Referenzbilder unverändert | Test |
| Hochwasser: Ente größer, Treibgut blass | Fliegende Stockente größer (20 × 13 statt 15 × 10), heller Körper, grüner Kopf, blaues Flügelfeld, orange Füße: hebt sich vom Wasser ab, über dem sie fliegt. Treibgut (Kiste, Gummistiefel, Ball) einheitlich ausgegraut wie hinter einem Wasserschleier | 2.57 |
| Hochwasser: Bug zählt, Schwan | Boot 5 Pixel weiter hinten gezeichnet: Die Trefferzone (unverändert, Fairness und Reaktionszeit gleich) reicht jetzt bis 3 Pixel vor die Bugspitze; hinten zählen Heck und Rücken weiterhin nicht. Schwimmende Ente durch einen **Schwan** ersetzt (Verwechslung mit der fliegenden Ente). Gummistiefel und Ball treiben höher (knapp unter der Kiste), der Schwan bleibt am höchsten | 2.56 |
| Hochwasser-Welt, Schritt 4 von 4 | Schmuck: THW-Wagen und Feuerwehrauto viermal vor Häusern im Wasser (02, 05, 08-02, 10-E), Kombination jede Runde neu gemischt (aus THW / 2× THW / THW + Feuerwehr / Feuerwehr + THW / Feuerwehr); Sandhaufen vor 03 und 09; schwimmende Ente an der Häuserkante; Treibgut (Kiste, Gummistiefel, Ball) in der Mitte des Wassers. Bilder mit `python3 tools/hochwasser.py` aus `hochwasser-welt/` nach `img/hochwasser/` | 2.55 |
| Hochwasser-Welt, Schritt 3 von 4 | Hindernisse: treibender Baumstamm (niedrig, 20 × 8; auf 20 Pixel gekürzt, damit Doppel und Dreier mit einem Sprung lösbar bleiben), Betzi im rot-weißen Schwimmring (hoch, 26 × 27, mit Mund und Augenbrauen), Stockente (fliegend, 2 Bilder). Fairness-Tests decken die neue Welt automatisch mit ab | 2.54 |
| Hochwasser-Welt, Schritt 2 von 4 | Ulli im Schlauchboot (34 × 37, in `sprites.js` aus Kopf und Oberkörper zusammengesetzt), rudert mit großem Ruder (zwei Bilder), springt mit dem Boot. Zusammenstoß: Boot kippt nach hinten, treibt dann kieloben, Ulli schaut daneben aus dem Wasser, Spritzwasser; das Ruder fliegt weg und schwimmt. Trefferzone unverändert | 2.53 |
| Hochwasser-Welt, Schritt 1 von 4 | Welt „HOCHWASSER“ vom 22.09. bis 28.09. (Test dazu, jetzt 36): Herbsthäuser, Himmel grau verhangen, Regen, Wasser statt Rasen, Gehweg und Straße mit ruhigen Wellen, drei Lagen Sandsäcke, Pegellatte am Schild, Betzi vor Haus 03 entfällt. Ulli läuft noch zu Fuß (Boot folgt in Schritt 2). Noch nicht im Bildtest (kommt, wenn die Welt fertig ist) | 2.52 |
| Winter kürzer, Frühling länger | Winter 27.12.–28.02. (Schaltjahr 29.02.), Frühling ab 01.03. (bisher 14.03./15.03. wie im Poker-Spiel). Tests angepasst, Schaltjahr geprüft | 2.51 |
| Musik Halloween | Toccata d-Moll (Bach), erste zwei Takte nach den Noten des Nutzers, Schleife ≈ 12 s, Fermaten verkürzt; tiefe Stimme eine Oktave tiefer statt Akkordbegleitung (`low` in `SONGS`) | 2.50 |
| Bildtest auf neuem Stand | Straße 2.49 freigegeben, Referenzbilder neu (7 Welten × 20 Abschnitte = 140 Bilder); Sicherung von 2.41 in `tests/bildtest/referenz-2.41/` | Test |
| Jahreszeiten der neuen Häuser, Ensemble 10-E | Alle 7 neuen Häuser in allen 6 Versionen (Ostern nutzt Frühling). Ensemble 10-E ersetzt 10 und 10-01 (247 × 92). Jahreszeiten so breit wie das Sommerbild, Höhe im gleichen Maßstab; das Spiel stellt jedes Bild mit eigener Höhe unten bündig auf. Schnittkanten je Bild in `UNTEN_AB`. 10-E an Halloween bewusst dunkel (verlassenes Haus) | 2.49 |
| Haus 02-01 kleiner | Höhe 70 → 60 Pixel (`HOEHE` in `tools/neue_haeuser.py`), Bild 108 × 60 statt 126 × 70 | 2.48 |
| Haus 08-01 auf einer Anhöhe | Neues Original `haeuser/08-01-A_Haus.png` ersetzt 08-01 (nur Sommer). Mauer unten abgeschnitten, Haus so groß wie vorher, Bild 125 × 99 statt 73 × 90. Unter 08-01 kein Rasenstreifen mehr (`noTuck`), sonst standen an den Hangspitzen grüne Klötze. Werkzeug schneidet leere Ränder jetzt selbst ab | 2.47 |
| 10 und 10-01 teilen sich eine Wand | Lücke nach 10 auf −5 Pixel (überlappen, 10-01 vorn); Laterne und zwei Bäume stehen jetzt nach 10-01 | 2.46 |
| Garten an Haus 06, ohne Bürgersteig | Garten mit Einfahrt, SUV und gelber Tonne hängt jetzt an Haus 06 (steht immer direkt davor, neue Angabe `vor` in `STREET`). Bürgersteig-Streifen bei 05-01, 08-02, 10-01 abgeschnitten (`UNTEN_AB` in `tools/neue_haeuser.py`, je Bild), Größe der Häuser unverändert. Test zählt auskommentierte Häuser nicht mehr mit | 2.45 |
| 7 neue Häuser (nur Sommerbild) | 01-01, 02-01, 05-01, 06-01, 08-01, 08-02, 10-01 eingefügt (Straße 18 Häuser, ≈ 4042 statt 2676 Pixel). Andere Jahreszeiten zeigen vorerst das Sommerbild (nachts abgedunkelt). Werkzeug `tools/neue_haeuser.py` (entfernt auch eingeschlossene Hintergrundreste). Bildtest-Referenzen noch auf 11 Häusern: nach Freigabe neu erzeugen | 2.44 |
| Häuser mit festen Namen | Straße als Liste `STREET` in `js/app.js` (Name, Lücke danach, vorhandene Versionen). Besondere Stellen (Betzi bei 03, Zaun bei 06, Schlitten nach 07, Bushaltestelle nach 08, Märkte/Friedhöfe nach 11) hängen am Namen statt an der Position. Offline-Liste in `sw.js` nur mit vorhandenen Bildern, neuer Test dafür. Aussehen laut Bildtest unverändert | 2.43 |
| Fehler „Loslassen“ behoben | Seit mindestens 2.1 kam das Loslassen des Fingers nicht im Spiel an (Name „up“ doppelt vergeben). Folge: jeder Sprung war der hohe, beim Erkunden kein Nachgleiten. Jetzt: kurz tippen = kleiner Sprung (≈ 25 px), halten = hoher Sprung (≈ 52 px). Neuer Test gegen doppelte Namen | 2.42 |
| Automatischer Bildtest | `node tests/bildtest/bildtest.js`: fotografiert die ganze Straße in allen 7 Welten (91 Bilder) und vergleicht Pixel für Pixel mit den Referenzbildern von Version 2.41; am Spiel nichts geändert | Test |
| Hintergrundreste entfernt | Alter ChatGPT-Hintergrund zwischen den Ästen von Haus 1 (Herbst, Halloween) und im Durchgang hinter dem Baum bei Haus 7 (alle Versionen) durchsichtig gemacht. Kleinere Reste bei Haus 4 (Weihnachten), 9 (Winter) und 10 (Herbst) bewusst gelassen | 2.41 |
| Häuser je Jahreszeit | Frühling (auch Ostern), Herbst, Halloween (Nacht) von ChatGPT eingebaut | 2.16 |
| Weihnachten/Halloween-Ausstattung | Weihnachtsmarkt A und B, großer Baum, Schlitten mit Rentier, Weihnachtsmänner; Geist, Friedhof A und B, Vampire | 2.16 |
| iPad-Variante | Spielfeld höchstens im Handy-Format, auf dem iPad (hoch und quer) Ränder links und rechts; Spiel und Highscores unverändert | 2.23 |
| Größere Schrift | Einheitlich auf Start, Pause, Game Over: große Überschrift, das Wichtigste groß und Hinweise klein auf dunklem Feld; Titel „LAUF“ kleiner als „ULLI“; Knöpfe mittelgroß | 2.27 |
| Tage-Anzeige hervorgehoben | „Nächste Welt in X Tagen“ als gelbes Schild | 2.24 |
| Name und Icon | App heißt „Lauf Ulli“, neues Icon (Ulli groß im Vordergrund am Buschmühlenweg) | 2.22 |
| Häuser tagsüber gedämpft | Einstellung „schwächer“, damit Ulli besser sichtbar ist | 2.19 |
| Halloween-Nebel | Drei Nebelschwaden in Pixel-Optik vor den Häusern, hinter Ulli; ziehen, heben und senken sich, Dichte pulsiert | 2.18 |
| Hintergründe | Ferne Landschaft mit Turm und Stadt für alle Jahreszeiten (Ostern nutzt Frühling) | 2.17 |
| Fehler und Feinschliff | Eis-Bug auf „Spaziergang“, Autos nachts gleichmäßig abgedunkelt, Hintergrund in Originalfarben | 2.8 |
| Musik | Jingle Bells (Weihnachten), Vivaldi „Frühling“ (Ostern), nur während der Runde, über Ton-Knopf abschaltbar | 2.8 |
| Hindernisse Frühling | Blumenkübel, gestapelte Säcke Pflanzenerde, Storch (ab 2.10 mit langem Hals) | 2.9 |
| Vivaldi nach Noten | Ostermusik nach den bereitgestellten Noten (Takte 2–6, Viertel = 100) | 2.10 |
| Erkundungsmodus | Knopf „Erkunden“, ohne Ulli mit dem Finger durch die Straße wischen (mit Nachgleiten), nur aktuelle Welt, „Zurück“ | 2.12 |
| Tage-Anzeige | „Nächste Welt in X Tagen“ auf dem Startbildschirm, ohne Weltnamen | 2.12 |
| Garten zwischen Haus 5 und 6 | Garten mit halb verdeckter Hütte, Natursteinmauer und Hecke hinter der Einfahrt mit SUV und gelber Tonne; Bäume laufen hinter die Nachbarhäuser | 2.14 |
| Halloween lesbarer | Fledermaus größer, kahle Bäume hell und dunkel umrandet statt fast unsichtbar | 2.13 |
| Hindernisse alle Welten | Ostern, Sommer, Herbst (Krähe), Halloween; Storch mit breiterem schwarzem Flügelansatz | 2.11 |

## Offen (in dieser Reihenfolge)

| Nr. | Paket | Inhalt | Aufwand | Wer |
|---|---|---|---|---|
| 1 | **Übergabe** (ganz zum Schluss) | Version 3.0: Test-Knopf WELT und „TEST“ entfernen, auf `main` veröffentlichen, Installation auf dem Handy des Freundes | klein | ich, Freigabe du |

Verworfen: Querformat auf dem Handy.

## Merkliste (Ideen, noch nicht beschlossen)

| Idee | Aufwand | Risiko | Offene Fragen |
|---|---|---|---|
| **Geburtstagswelt (Spezial-Welt)**, 5 Tage im Jahr. **Alles austauschbar, nur in dieser Welt:** komplett andere Kulisse (eigene Häuser von ChatGPT, eigener Straßenplan mit eigenen Lücken und Gegenständen, eigener Hintergrund), eigene Hindernisse (z. B. Geschenk, Torte, Luftballon), „Happy Birthday“ als Musik und **eine andere Spielfigur statt Ulli** (gleiche Größe und Trefferzone, im Code gezeichnet). Geprüft: technisch umsetzbar. Code: Straßenplan je Welt statt fest Buschmühlenweg | groß (Code mittel, Häuserbilder groß) | gering bis mittel (bestehende Welten müssen unverändert bleiben, per Vergleichsbild prüfen) | Wessen Geburtstag, Datum, Lage der 5 Tage, Vorrang vor anderen Welten? Welche Kulisse (echter Ort mit Fotos oder ausgedacht), wie viele Häuser? Wer ist die Figur (Beschreibung/Foto), was passiert beim Zusammenstoß, Überschrift statt „LAUF ULLI“? Eigene Highscore-Liste? |
| **Hochwasser-Welt (Spezial-Welt)**, aktiv **22.–28.09.** (Vorrang vor Herbst, wie Halloween). Buschmühlenweg mit den **Herbstbildern** der Häuser, Himmel und Hügel etwas grauer, **Regen** (schräge Striche statt fallender Blätter). Vor den Häusern **drei Lagen Sandsäcke**, darunter ist alles **Wasser** (Rasen, Gehweg, Straße; im Code gezeichnet, nach unten dunkler, **wenige ruhige Wellenstriche**, die langsam ziehen). **Ulli sitzt im Schlauchboot** (Boot 34 Pixel lang, Bootsrand direkt unter dem Oberkörper, kein Spalt) und hält ein **großes Ruder statt der Hantel** (zwei Ruderbilder im Wechsel, gleiche Trefferzone). **Springen: Variante B**, Ulli springt mit dem Boot. **Zusammenstoß: das Boot kentert** (wie das Umkippen bei der Pfütze, mit Spritzwasser; das große Ruder fliegt weg wie sonst die Hantel; erst als Animation beurteilen). **Hindernisse:** niedrig = treibender **Baumstamm**, hoch = **Betzi im rot-weißen Schwimmring** (1,5-fach vergrößert, mit Mund und zwei Augenbrauen, mit kleiner Welle 27 Pixel hoch), fliegend = **Stockente** (zwei Flügelbilder). Betzi vor Haus 03 entfällt in dieser Welt. Autos, Tonnen, Fahrrad, Katze usw. **stehen im Wasser**. **Schmuck:** **Pegellatte** rot-weiß mit gelber Hochwassermarke rechts neben dem Schild „Buschmühlenweg“; **schwimmende Ente** paddelt an der Häuserkante (später evtl. weiter vorn); **Treibgut** (Holzkiste, Gummistiefel, Ball; etwa 1,5-fach größer als in der Vorschau) treibt langsam in der Mitte des Wassers. **Fahrzeuge:** viermal in der Straße **vor den Häusern** im Wasser (etwa bei 02, 05, 08-02, 10-E), Kombinationen aus THW-Wagen und Feuerwehrauto (z. B. THW / 2× THW / THW + Feuerwehr / Feuerwehr), **jede Runde neu gemischt**. Dazu zwei **Sandhaufen** mit Säcken in Lücken. Vorlagen vom Nutzer (nur zum Nachzeichnen bzw. Freistellen): `hochwasser-welt/schlauchboot.png`, `betzi_schwimmring.png`, `thw_unimog.png`, `feuerwehr.png`, `sandhaufen.png`. Vorschaubilder abgestimmt am 08./09.12.2026 | groß | gering (bestehende Welten per Bildtest abgesichert) | Musik: Vorschlag Händel „Wassermusik“ (Alla Hornpipe, Anfang) – noch nicht entschieden |
| **Weitere Häuser**: 7 Häuser eingebaut (2.44), alle Jahreszeiten seit 2.49. Für weitere Häuser: `python3 tools/neue_haeuser.py <Ordner> <Version>` | Bilder groß | gering | Bei den anderen Versionen Bürgersteig je Bild neu messen (`UNTEN_AB`). **08-01:** Original heißt `08-01-A_Haus.png`, kommt mit Mauer: Mauer immer abschneiden (`UNTEN_AB` = Oberkante der Mauer). **10-E** (Ensemble 10 + 10-01) eingebaut (2.49) |
| **Zweite Spielfigur** (gleiche Größe und Trefferzone wie Ulli, alle Posen inkl. Weihnachtsvariante) | mittel | gering bis mittel | Wer? Passt der Name „Lauf Ulli“ dann noch? |

## Offene Prüfungen durch dich

- keine

## Hindernisse (alle fertig)

| Welt | niedrig | hoch | fliegend |
|---|---|---|---|
| Frühling | Blumenkübel | Säcke Pflanzenerde | Storch |
| Ostern | Osterei | Osterhase | Schmetterling |
| Sommer | Gießkanne | Grill mit Rauch | Biene |
| Herbst | Pfütze | Laubhaufen | Krähe |
| Halloween | Kürbis | Geist | Fledermaus |
| Winter | Eisplatte | Schneemann | Schneeball |
| Weihnachten | Geschenk | Tannenbaum | Christbaumkugel |
