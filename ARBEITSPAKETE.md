# Arbeitspakete

Stand: 02.12.2026 · aktuelle Version: 2.15 · kein Zeitdruck, Übergabe zurückgestellt

## Erledigt

| Paket | Inhalt | Version |
|---|---|---|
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
| 1 | **Halloween-Nebel** | Nebel über Häusern und Rasen, aber hinter Ulli und den Hindernissen | klein | ich |
| 2 | **Name und Icon** | Name der App und Icon festlegen | klein | du entscheidest, ich setze um |
| 3 | **Häuser je Jahreszeit und Hintergrund** | Häuserversionen mit ChatGPT: Herbst, Halloween (Nacht, mit Deko wie Skelett), Frühling (auch für Ostern) – Prompts liegen vor; ruhiger Hintergrund hinter den Häusern. **Zusammen damit einbauen:** Entwurf Weihnachten/Halloween (siehe unten) | groß | du (Bilder), ich (Einbau) |
| 4 | **iPad-Variante** | Spiel auf dem iPad mit Rändern links und rechts, Spielfeld bleibt gleich | mittel | ich |
| 5 | **Übergabe** (zurückgestellt) | Test-Knopf WELT und „TEST“ entfernen, auf `main` veröffentlichen, Installation auf dem Handy des Freundes | klein | ich, Freigabe du |

Verworfen: Querformat auf dem Handy.

## Fertiger Entwurf, wird mit den Häuserbildern eingebaut

Als Patch gespeichert in `entwuerfe/weihnachten-halloween.patch` (ändert das Spiel erst, wenn er angewendet wird):

- **Weihnachten:** Weihnachtsmarkt A (drei beleuchtete Buden und Weihnachtsbaum) statt Bushaltestelle; Weihnachtsmarkt B
  (zwei Buden in Blau/Gold und Karussell) am Straßenende rechts vom Schild; großer Weihnachtsbaum mit Stern links vom
  Schild; Schlitten mit Geschenkesack und Rentier zwischen Haus 7 und 8; Weihnachtsmänner statt Gartenzwerge
- **Halloween:** Geist statt Grabstein (hohes Hindernis); Friedhof A (Gruft, drei Grabsteine, alte Eiche, kaputter Zaun)
  statt Bushaltestelle; Friedhof B (unbeleuchtete Kirche mit hellem Kreuz, Holzkreuze, kaputter Zaun) am Straßenende;
  Vampire statt Gartenzwerge

## Offene Prüfungen durch dich

- Originalfarben tagsüber: gut genug, oder Ulli und Bienen schlecht zu sehen? Dann Einstellung „schwächer“.

## Hindernisse (alle fertig)

| Welt | niedrig | hoch | fliegend |
|---|---|---|---|
| Frühling | Blumenkübel | Säcke Pflanzenerde | Storch |
| Ostern | Osterei | Osterkorb | Schmetterling |
| Sommer | Wasserball | Sonnenschirm | Biene |
| Herbst | Pfütze | Laubhaufen | Krähe |
| Halloween | Kürbis | Grabstein (wird Geist, siehe Entwurf) | Fledermaus |
| Winter | Eisplatte | Schneemann | Schneeball |
| Weihnachten | Geschenk | Tannenbaum | Christbaumkugel |
