# Arbeitspakete

Stand: 22.12.2026 · aktuelle Version: 2.111 · kein Zeitdruck, Übergabe zurückgestellt

## Erledigt

| Paket | Inhalt | Version |
|---|---|---|
| Rekord-Fähnchen | Fähnchen hinten am Gehweg an der Stelle des bisherigen Rekords (je Welt und Stufe), roter Wimpel flattert, darüber die Rekordzahl (`drawRecordFlag` in `js/app.js`) | 2.100 |
| Laufbuch | Eigener Knopf LAUFBUCH (weiß, neben ERKUNDEN in einer Zeile). Seite: „Ulli ist schon **xx km** gelaufen“ (km gelb), je Stufe km und fünf Medaillen 10/25/50/100/150 km (Bronze, Silber, Gold, Platin hellblau, Rubin rosarot). Keine Läufe-Zahl, keine Welten-, Geburtstags- oder Rekordmedaille (Rekord würdigt den neuesten nicht; Rekord steht schon als HI und Fähnchen). Zählt ab 2.101 in `ulli.laufbuch` (Meter je Stufe) | 2.101 |
| Siegerkränze | Zweite Laufbuch-Seite ab 150 km in einer Stufe: Kränze 200/300/400/500 km (grün, Schleife Bronze/Silber/Gold/Gold, 500er mit goldenem Stern, 2.104), wischen oder Pfeil antippen, Hinweis „NEU IM LAUFBUCH: SIEGERKRÄNZE!“ nach der Runde | 2.103 |
| Sterne Weihnachten | Sterne am Himmel hinter der fernen Landschaft statt darüber (lagen über dem Turm) | 2.105 |
| Laufbuch-Beispiel | Testfassung: Knopf BEISPIEL im Laufbuch zeigt erfundene Werte (Medaillen und Kränze ansehen), echtes Laufbuch unberührt; nach Abnahme der Kränze wieder entfernt | 2.106, entfernt 2.108 |
| Sterne Weihnachten verteilt | 32 Sterne an festen, vom Nutzer eingezeichneten Stellen statt Rechenregel (wirkte wie ein Raster) | 2.107 |
| Werkstatt-Zugang | `…/frutrouli-x/?werkstatt=1` schaltet im eigenen Browser (Brave, Android) dauerhaft den Knopf WELT ein, auch in 3.0; `?werkstatt=0` aus; unten rechts „WERKSTATT“ | 2.109 |
| Ostereierbaum | Osterwelt: bunte Eier mit dunklem Rand in allen Bäumen und Büschen (auch Garten und Treppe), im Code auf die Frühlingsbäume gesetzt | 2.110 |
| Osterbrunnen und Osterfeuer | Osterwelt: Brunnen mit Eierkrone statt Bushaltestelle, Holzstoß fürs Osterfeuer links vom Straßenschild (ChatGPT-Vorlagen, tools/ostern.py) | 2.111 |
| Sprint = SPRINT+ | Sprint übernimmt die Werte der Test-Stufe, alte Werte als Kommentar in `js/game.js`; Test-Stufe entfernt; SPRINT+-Rekord einmalig zum Sprint-Rekord | 2.99 |
| Test-Stufe SPRINT+ | Schwererer Sprint zum Ausprobieren, nur in der Testversion (`test: true` in `LEVELS`, in der Endversion ausgeblendet): Start 150, kürzester Abstand 0,48 s, Kombinationen bis 85 %, Dreier ab 15 s, fliegende 30 %. Eigener Rekord | 2.98 |
| Geburtstag: Bäume dichter | Meist zwei Baumgruppen je Lücke zwischen den Häusern, leicht überlappend (`LIND` in `js/app.js`); Heuwagen vor Bäumen, Fahrrad frei neben Haus D | 2.97 |
| Geburtstag: neuer Hintergrund, gedämpft | Neue ChatGPT-Vorlage (Höfe, niedrige Feldsteinkirche, Stall, Teich, Strommasten, Strohhocken; Ideen aus einem Gemini-Bild, Stil des alten Hintergrunds), 659 × 109. Neu `farFade` in `WORLD_LOOK` (Farbe 0,6, Kontrast 0,75, Dunst 0,3), damit die Landschaft zurücktritt | 2.96 |
| Geburtstag: Hintergrund höher | Vorlage mit `tools/hintergrund.py` aufbereitet wie die anderen Welten (gleicher Maßstab, Ränder angeglichen statt gespiegelt): 659 × 132 statt nur 38 px Landschaft; Dorfkirche nur noch einmal je Durchlauf | 2.95 |
| Gruft und Friedhof | Halloween: Gruft an der Bushaltestelle, Friedhof mit verlassener Kirche am Straßenende (links vom Schild), Vorlagen von ChatGPT ohne Rasenfläche, `tools/halloween.py`; in 2.82 und 2.83 dunkler | 2.81–2.83 |
| Hahn größer | Geburtstag: 20 × 19 statt 18 × 18 (20 × 20 wäre beim Doppel im Sprint unfair) | 2.91 |
| Milchkanne neu | Geburtstag: 25 × 28 mit breitem Bauch, kurzem Hals, flachem Deckel und sichtbaren Henkelringen | 2.90 |
| Fliegende Tiere größer | Storch 36 × 16, Schmetterling 20 × 13, Biene 20 × 12, Krähe 22 × 13, Schwalben 41 × 17 | 2.89 |
| Trefferzone niedrig Mittelweg | Niedrige Hindernisse zählen 12 px breit nach dem Rand (vorher 6 bis 8), Doppel und Dreier enger (PAIR_GAP 8), knappstes Zeitfenster 64 ms | 2.87 |
| Christbaumkugel geworfen | Weihnachten: Kugel 14 × 16 statt 9 × 10, mit Wurfstrichen und ohne Schweben; in 2.88 leichtes Wackeln wie die Schneebälle | 2.86, 2.88 |
| Schneeball-Schwall | Winter: drei große Schneebälle wie mit Schwung geworfen (28 × 14, zwei Bilder) statt eines kleinen Schneeballs; in 2.85 Wurfstriche dahinter und kein Schweben | 2.84, 2.85 |
| Fledermaus größer | Halloween-Fledermaus neu gezeichnet, 26 × 14 statt 18 × 10 | 2.83 |
| Zweisprung | Zwei hohe Hindernisse mit 0,65 s Lücke; Spaziergang ab 90 s, Joggen ab 30 s, Sprint ab 15 s; Test mit 0,4 s Reaktion | 2.80 |
| Doppel und Dreier wieder fair | Niedrige Hindernisse zählen nur 12 px breit (mittig), Doppel und Dreier rücken zusammen; neuer Test mit echter Physik und normalem Tippen (mindestens 50 ms Zeitfenster). Aussehen unverändert | 2.79 |
| Mehr Straßenlaternen | Drei zusätzliche Laternen nach 02-01, 03 und 09 (leuchten nachts) | 2.78 |
| Hase zurück | Neu gezeichneter Hase (ChatGPT-Vorlage) gefiel nicht, frühere Fassung 21 × 26 wieder eingesetzt | 2.77 |
| Hindernisse einheitlich groß | Hoch etwa 28 px (Erdsäcke 26 × 28, Grill 20 × 28, Laubhaufen 27 × 26, Geist 26 × 28, Hase 23 × 28 neu nach ChatGPT), niedrig 16–18 px (Kübel, Gießkanne, Ei, Kürbis, Geschenk). Flache bleiben flach | 2.76 |
| Hahn und Milchkanne größer, Testgrenze | Hahn 18 × 18, Milchkanne 17 × 28 nach ChatGPT-Vorlagen; Test: niedrig höchstens 20 px, hoch mindestens 8 px höher | 2.75 |
| Kübel, Gießkanne, Laubhaufen nach ChatGPT | Von Hand nachgezeichnet; ChatGPT-Erdsäcke verworfen | 2.74 |
| Straßenende nach Haus 11 | Lücke 200 statt 170 px: Eiche direkt neben Haus 11, Magnolie daneben, Ulme hinter dem Schild. Weihnachten: rote Bude und kleiner geschmückter Baum links vom großen Baum. Bildtest-Referenzen erneuert | 2.70–2.73 |
| Bäume und Büsche nach ChatGPT-Vorlagen | Bilder aus `baeume/` mit `tools/baeume.py` freigestellt und verkleinert (`img/baeume/`, 54 Bilder). Straße: Linde, Ulme, Eiche im Wechsel (neben Haus 06 Linde), Magnolie, Busch. Garten (Q): Ulmen und Linden hinten, Magnolie und Büsche vorn. Treppe (X): Ulmen bis an die Treppe, Büsche am Hang, Hang in Rasenfarbe. Ostern = Frühling, Hochwasser = Herbst; keine aufgesetzten Lichterketten mehr. Geburtstagswelt unverändert. Bildtest-Referenzen erneuert | 2.69 |
| Sprung: zurück zu 2.66 | Versuch 2.67 (Tippen 18 px, Halten mit Nachschub bis 53 px) fühlte sich komisch an, drei spürbare Stufen. Entscheidung 12.12.2026: alter Sprung (Tippen ≈ 45 px, überwindet alles; Halten 53 px). Tests wieder 38 | 2.68 |
| Sprung: Tippen kurz, Halten hoch (verworfen) | Jeder Sprung begann als kleiner Sprung (18 px); ab 0,12 s Halten Nachschub, ab 0,3 s hoher Sprung (53 px). In 2.68 zurückgenommen | 2.67 |
| Hindernisse Halloween nach ChatGPT-Vorlagen | Von Hand nachgezeichnet (Vorlagen in `halloweenwelt/`). Kürbis 15 × 12 statt 14 × 11 (Stiel, Dreieck-Augen und -Nase, Grinsen mit Zähnen; Ranke weggelassen). Geist 26 × 24 statt 16 × 22, wie die Vorlage, aber gespiegelt (schaut zu Ulli, Schwanz weht nach hinten). Leere Fläche unten vorn im Trefferrahmen ist unschädlich, weil Ulli dort immer zugleich die Hand des Geistes berührt (Hinweis des Nutzers 12.12.2026); hinten füllt der Geist den Rahmen aus | 2.66 |
| Hindernisse Winter und Weihnachten nach ChatGPT-Vorlagen | Von Hand als Pixel-Raster nachgezeichnet (Vorlagen in `winterwelt/` und `weihnachtswelt/`, Name `hindernis_…`). Winter: Schneemann 22 × 30 statt 16 × 24 (Zylinder mit rotem Band, Möhrennase, roter Schal, Ast-Arme; Schneehaufen weggelassen; Arme liegen außerhalb der Trefferzone, die das Spiel links, rechts und oben um 2–3 Pixel kürzt). Weihnachten: Tanne 19 × 28 statt 16 × 25 (Stern, drei Etagen, Kugeln, Girlanden, schwarzer Rand statt dunkelgrün, damit sie nachts sichtbar bleibt), Geschenk 15 × 12 statt 14 × 11 (schräg von vorn; bewusst 12 statt 14 hoch, damit der kurze Sprung genug Spielraum hat, Entscheidung 12.12.2026). Bildtest unverändert (fotografiert ohne Hindernisse) | 2.65 |
| Weihnachten: Markt, Karussell, Schlitten und Baum als Bilder | Selbst gezeichnete Fassungen durch die ChatGPT-Bilder aus `weihnachtswelt/` ersetzt (`python3 tools/weihnachten.py`): großer Baum am Schild, Markt an der Bushaltestelle (Buden rot, gold, kleiner Baum, Bude blau), Markt am Straßenende (Buden blau, gold, Karussell), Schlitten mit Rentier (abgedunkelt wie vorher, Entscheidung 10.12.2026). Buden und Bäume leuchten wie bisher. Bildtest-Referenzen der Weihnachtswelt erneuert | 2.64 |
| Geburtstagswelt, Schritt 4b | Welt läuft vom 17.04. bis 19.04. von selbst, mit Vorrang vor allen Welten, auch vor Ostern (Test mit 2027 und 2025, Ostern am 20.04.; jetzt 38). Eigene Rekorde je Stufe (`ulli.hi.geburtstag.<Stufe>`), die normalen bleiben unberührt; beim Wechsel der Welt zeigt „HI“ den passenden Rekord. Startbildschirm: „ALLES GUTE“ über „ULLI“. Noch nicht im Bildtest | 2.63 |
| Geburtstagswelt, Schritt 4a: Musik | Happy Birthday (gemeinfrei) als 8-bit-Fassung in C-Dur, 3/4-Takt, mit Auftakt; Begleitung als eigene tiefe Stimme im Walzertakt (C, G7, C7, F). Melodie und Begleitung je 24 Schläge, laufen in der Wiederholung gleich. Hinweis „NEUE WELT IN … TAGEN“ bleibt vor dem Geburtstag stehen (Entscheidung 10.12.2026: damit das Spiel geöffnet wird) | 2.62 |
| Geburtstagswelt, Schritt 3 von 4 | Der kleine Ulli (24 × 33, Sprung 30): Wuschelhaare, Pulli, kurze Hose, hält nichts. Trefferzone gleich breit und gleiche Fußkante wie Ulli, nur niedriger (`HIT_KID`), deshalb gleiche Reaktionszeit; unter den Schwalben läuft er sicher durch, der hohe Sprung trifft sie. Zusammenstoß: kippt nach vorn über die Fußspitzen, landet vor dem Hindernis auf dem Bauch, Kopf hoch, weint (Tränen tropfen, drei Schluchzer als Ton). Keine Hantel. Neuer Test (jetzt 37) | 2.61 |
| Geburtstagswelt, Schritt 2 von 4 | Hindernisse nach den Vorlagen: Hahn (niedrig, 14 × 14, schaut zu Ulli), Milchkanne aus Blech (hoch, 16 × 24), drei Schwalben (fliegend, 32 × 12, zwei Bilder mit wechselndem Flügelschlag). Drei neue Farben (t, k, n). Fairness-Tests decken sie automatisch mit ab | 2.60 |
| Geburtstag: Sepiaton | Leichter Sepiaton über der Spielwelt wie ein altes Foto (Farben halb ausgebleicht, dann warm getönt; `sepia` in WORLD_LOOK), Schrift und Knöpfe bleiben farbig. Stärke „mittel“ (gewählt am 10.12.2026 aus leicht/mittel/stark) | 2.59 |
| Geburtstagswelt, Schritt 1 von 4 | Welt „GEBURTSTAG“ (vorerst nur über den Knopf WELT): eigene Straße Lindenstraße mit den Häusern A bis J (Kirche J am Ende, kleiner), Bordstein unten abgeschnitten, eingeschlossene Hintergrundreste (Torbogen C, Vordach D) freigestellt; dicht gedrängte Linden, Fichten und Büsche, Heuwagen, Fahrrad; eigener Hintergrund (gespiegelt weitergeführt); Schild „LINDENSTRASSE“ in der Schilderschrift; Rasen und durchgehender Asphalt mit Rissen und Schlaglöchern, kein Gehweg. Bilder mit `python3 tools/geburtstag.py`. Noch nicht im Bildtest | 2.58 |
| Hochwasser-Welt abgeschlossen | Alle Punkte der Vorschaubilder umgesetzt (2.52–2.57), aus der Merkliste entfernt. Musik: bewusst keine (Entscheidung 09.12.2026; Händel „Wassermusik“ bleibt als Idee) | – |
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
| **Geburtstagswelt (Spezial-Welt)**, aktiv **17.–19.04.**, **Vorrang vor allen Welten**. **Eingebaut in 2.58–2.63** (siehe Erledigt): Lindenstraße mit Häusern A–J, Bäumen und Büschen, Heuwagen, Fahrrad, eigener Hintergrund, Asphalt ohne Gehweg, Sepiaton (mittel); Hahn, Milchkanne, drei Schwalben; der kleine Ulli fällt nach vorn und weint; Happy Birthday; eigene Rekorde; Titel „ALLES GUTE ULLI“ | – | gering (bestehende Welten per Bildtest abgesichert) | auf dem Handy geprüft (16.12.2026, passt, mit Hintergrund 2.96 und Bäumen 2.97); noch offen: in den Bildtest aufnehmen (hinten an `WELTEN`) |
| **Hindernisse der Spielwelten anpassen** (vorgemerkt am 10.12.2026) | je Welt klein bis mittel | gering (Fairness-Tests prüfen Größen automatisch, Bildtest sichert das Aussehen) | Welche Welten und welche Hindernisse? Neue Motive oder nur überarbeiten? Vorlagen von ChatGPT (wie Hahn und Milchkanne) oder selbst gezeichnet? Größen müssen in den Fairness-Grenzen bleiben (niedrig höchstens 22 breit, hoch über dem kurzen Sprung) |
| **(neu 16.12.2026) Trefferzonen bei Joggen und Sprint größer**, Spaziergang bleibt wie heute | klein (Werte je Stufe in `LEVELS`) | mittel: Doppel und Dreier beim Sprint sind schon am knappsten (Pfütze 52 ms, Hahn 56 ms, Grenze 50 ms) | Was soll es bewirken: schwerer, oder „sichtbar berührt = Treffer“? Breitere niedrige Trefferzonen gehen beim Sprint nur mit größerem `PAIR_GAP` (Hindernisse weiter auseinander). Bei einzelnen Hindernissen ändert es wenig: normales Tippen springt 45 von 53 px hoch. Heute schon Unterschied: Rand 3 px (Spaziergang) gegen 2 px (Joggen, Sprint) |
| **(neu 16.12.2026) Trefferzone am Anfang des Hindernisses** (zur Ulli zeigenden Seite) statt in der Mitte | klein bis mittel (`obstacleBox`, Aufstellung von Doppeln in `spawn`) | gering für die Fairness (Zeitfenster gleich, nur verschoben), aber Optik beim Landen | Betrifft nur breite niedrige Hindernisse (Gießkanne, Kürbis, Geschenk, Hahn, Treibholz, Pfütze, Eisplatte). Vorn ehrlicher beim Absprung (zu spät = sichtbar dagegen), dafür landet Ulli auf der hinteren Hälfte ohne Treffer. Doppel müssten neu aufgestellt werden, sonst überlappen sich die Bilder. Welche Situation stört: Absprung oder Landung? |
| **(neu 17.12.2026) Weitere Ideen**: Lob bei Meilensteinen („SUPER!“ bei 100/250/500), Welten-Sammelalbum | klein / mittel | gering | noch nicht gewünscht |
| **(neu 22.12.2026) Vorschau-Ordner für die Zeit nach 3.0**: Arbeitsstand als Kopie unter `…/frutrouli-x/vorschau/`, damit der Schenkende Änderungen auf seinem Handy (Brave) prüfen kann, bevor sie auf `main` und damit zu Ulli gehen. Der Werkstatt-Link reicht dafür nicht (zeigt nur den Stand von `main`; Pages liefert je Repository nur einen Branch aus) | klein bis mittel | gering, wenn Ullis Hauptordner unberührt bleibt | Zusammen mit 3.0 einrichten, vorher unnötig (`main` ist bis zur Übergabe die Testfassung). Eigener Cache-Name für die Vorschau (sonst löschen sich die Service Worker gleicher Adresse gegenseitig den Offline-Speicher), Rekorde und Laufbuch mischen sich im eigenen Browser (Ullis Handy unberührt). Alternativen: Netlify oder Cloudflare Pages (eigene Adresse je Branch, braucht Konto) oder weiter nur Vorschaubilder |
| **(neu 22.12.2026) Osterwelt weiter verfeinern** (Ideen vom 22.12.2026; Ostereierbaum, Osterbrunnen und Osterfeuer sind erledigt): Eier im Rasen (wie das Laub im Herbst, im Code), Kind mit Osterkörbchen oder Lamm statt Gartenzwerg | klein (Rasen) bis mittel (Brunnen) | gering | Kein zweiter Hase und keine großen Eier an der Straße (Verwechslung mit den Hindernissen Hase und Ei). Osterwelt gilt nur 9 Tage (Palmsonntag bis Ostermontag), Geburtstag hat Vorrang |

## Offene Prüfungen durch dich

- Rekord-Fähnchen auf dem Handy ansehen (gut zu erkennen? lenkt es ab?)
- Laufbuch auf dem Handy ansehen (Knopfzeile ERKUNDEN/LAUFBUCH gut zu treffen? Medaillen und Schrift lesbar?)

## Hindernisse (alle fertig)

| Welt | niedrig | hoch | fliegend |
|---|---|---|---|
| Frühling | Blumenkübel | Säcke Pflanzenerde | Storch |
| Ostern | Osterei | Osterhase | Schmetterling |
| Sommer | Gießkanne | Grill mit Rauch | Biene |
| Herbst | Pfütze | Laubhaufen | Krähe |
| Halloween | Kürbis (2.66 neu) | Geist (2.66 neu) | Fledermaus |
| Winter | Eisplatte | Schneemann (2.65 neu) | Schneeball |
| Weihnachten | Geschenk (2.65 neu) | Tannenbaum (2.65 neu) | Christbaumkugel |
