# Bild-Prompts für ChatGPT (Lauf Ulli)

Alle Prompts, mit denen die Bilder für das Spiel entstanden sind, plus die Anforderungen, die jedes Bild erfüllen muss, damit die Werkzeuge (`tools/haeuser.py`, `tools/hintergrund.py`) es verarbeiten können.

Stand: 04.12.2026 · Version 2.40

---

## 1. Grundregeln für alle Bilder

| Anforderung | Warum |
|---|---|
| **Einfarbiger, heller Hintergrund in Mintgrün** (etwa `#BAF8EA`), ohne Verlauf, ohne Schatten, ohne Boden | Das Werkzeug misst die Farbe in den Bildecken (Häuser) bzw. oben im Bild (Hintergründe) und stellt alles in dieser Farbe frei. |
| **Kein Schachbrettmuster** („transparent“ nie verlangen) | ChatGPT malt sonst ein graues Karomuster ins Bild, das sich nicht freistellen lässt. |
| **Echter 8-bit-Stil:** grobe, gleich große Pixel, flache Farben, keine Verläufe, keine Kantenglättung, schwarze Umrisse | Die Bilder werden stark verkleinert. Weiche Übergänge werden dabei zu Matsch. |
| **Keine Personen, kein Text, kein Rahmen** | Figuren und Schrift zeichnet das Spiel selbst. Personen in den Bildern würde man mit Hindernissen verwechseln. |
| **Original-PNG herunterladen, keinen Screenshot** | Screenshots verfälschen Farben und Größe. |
| **Bei Ableitungen: gleicher Bildausschnitt, gleiche Bildgröße** | Alle Versionen eines Hauses werden mit demselben Ausschnitt verarbeitet. Rückt ChatGPT das Haus kleiner oder woandershin, passt es im Spiel nicht mehr. |
| **Ableitung immer im selben ChatGPT-Chat** oder mit dem Ausgangsbild hochgeladen | Sonst zeichnet ChatGPT ein neues, anderes Haus. |

**Nachtbilder (Weihnachten, Halloween):** Nur das Haus bzw. die Landschaft wird dunkel. **Der Hintergrund bleibt hell und mintgrün.** Den Nachthimmel macht das Spiel. Wird der Hintergrund trotzdem dunkel, nachschieben:

```text
Der Hintergrund muss die gleiche helle einfarbige Fläche wie im Original sein.
```

### Reihenfolge der Ableitungen

```
Sommer (Grundbild) ─┬─> Winter ───> Weihnachten
                    ├─> Herbst ───> Halloween
                    └─> Frühling (auch Ostern)
```

Ostern hat keine eigenen Bilder, es nutzt die Frühlingsbilder.

---

## 2. Ulli (Spielfigur)

**Wichtig:** Ulli im Spiel ist **von Hand Pixel für Pixel nachgezeichnet** (28 × 40 Pixel, in `js/sprites.js`). Das ChatGPT-Bild war nur die Vorlage. Die automatische Umrechnung war zu unsauber, Gesicht und Brille wurden matschig. Auch die kürzeren Haare und die Weihnachtsmütze sind von Hand gezeichnet. Für eine Änderung an Ulli braucht es also keinen neuen ChatGPT-Prompt.

**Anforderungen an die Vorlage:**

| Punkt | Vorgabe |
|---|---|
| Ansicht | seitlich, Blick nach rechts, Laufpose |
| Endgröße | etwa 28 × 40 Pixel, muss dabei noch erkennbar sein |
| Farben | höchstens 12, flach, ohne Verläufe |
| Umriss | dunkle Umrisslinie um die ganze Figur |
| Form | kompakte Silhouette, keine feinen Details |
| Hintergrund | reines Grün `#00FF00` (bei grünen Anteilen in der Figur: Magenta `#FF00FF`) |
| Bild | nur die Figur, mittig, kein Text |

**Prompt (Folge-Prompt im selben ChatGPT-Chat wie das erste Figurenbild):**

```text
Nimm genau diese Figur und behalte ihr Design bei: gleiche Form, gleiche Proportionen, gleiche Merkmale, gleicher Charakter. Erfinde nichts Neues dazu.

Passe sie nur so an, dass sie als Spielfigur in einem 8-bit Endless-Runner-Spiel funktioniert:
- In kräftigen Farben, mit maximal 12 flachen Farben, ohne Farbverläufe, ohne weiche Schattierungen, ohne Kantenglättung.
- Seitenansicht, Blick nach rechts, in einer Laufpose.
- Muss bei einer Endgröße von 32x32 Pixeln noch gut erkennbar sein: klare, kompakte Silhouette, grobe gleichmäßige Pixel auf einem strengen Raster, feine Details weglassen oder vereinfachen.
- Dunkle Umrisslinie um die ganze Figur.
- Hintergrund: eine einzige flache Farbe, reines Grün (#00FF00), kein Schatten, kein Boden, kein Schachbrettmuster.
- Nur die Figur, mittig, sonst nichts im Bild, kein Text.
```

Weicht das Ergebnis zu stark ab:

```text
Näher am Original bleiben, nur die Farben und die Pose ändern.
```

**Lauf-, Sprung- und Treffer-Bilder** nicht bei ChatGPT erzeugen lassen. Ein Sprite-Sheet mit mehreren Posen fällt in jedem Bild leicht anders aus, die Figur flackert dann im Spiel. Die Posen werden von Hand aus dem Einzelbild abgeleitet.

---

## 3. Häuser

### Anforderungen an jedes Hausbild

- **Ein Haus pro Bild**, genau von vorne, ohne Perspektive.
- Das ganze Haus samt Vorgarten ist zu sehen, **nichts am Bildrand abgeschnitten**. Rundherum bleibt etwas mintgrüne Fläche.
- Einfarbiger mintgrüner Hintergrund, auch in den vier Ecken.
- Ordner und Dateinamen: `01_Haus.png` bis `11_Haus.png`, Reihenfolge wie in der Straße.

| Ordner | Version | Ausgangsbild |
|---|---|---|
| `haeuser/` | Sommer (Grundbild) | – |
| `haeuser-winter/` | Winter (Tag) | Sommer |
| `haeuser-weihnachten/` | Weihnachten (Nacht) | Winter |
| `haeuser-herbst/` | Herbst (Tag) | Sommer |
| `haeuser-halloween/` | Halloween (Nacht) | Herbst |
| `haeuser-fruehling/` | Frühling, auch Ostern (Tag) | Sommer |

### 3.1 Sommer (Grundbild)

Die 11 Sommerhäuser hast du selbst mit ChatGPT erzeugt. Dafür gab es keinen Prompt von mir. Der folgende Prompt ist **nachträglich formuliert** und für **weitere Häuser** gedacht (siehe Merkliste). Dazu ein Foto des echten Hauses und eines der vorhandenen Sommerhäuser als Stilvorlage hochladen:

```text
Erstelle aus dem Foto ein einzelnes Haus im gleichen 8-bit Pixel-Art-Stil wie das zweite hochgeladene Bild (Stilvorlage).

- Genau von vorne, ohne Perspektive, wie in einem Jump-and-Run-Spiel.
- Das Haus muss wiedererkennbar sein: gleiche Form, gleiches Dach, gleiche Fenster, Türen und Farben wie auf dem Foto.
- Das ganze Haus mit Vorgarten ist zu sehen, nichts am Rand abgeschnitten, rundherum etwas freie Fläche.
- Gleicher Stil wie die Vorlage: grobe, gleich große Pixel, flache Farben, schwarze Umrisse, keine Farbverläufe, keine Kantenglättung.
- Sommer, Tageslicht.
- Hintergrund: eine einzige flache, einfarbige helle Fläche in Mintgrün wie in der Stilvorlage. Kein Himmel, keine Wolken, kein Schatten, kein Schachbrettmuster.
- Keine Personen, keine Autos, keine Tiere, kein Text.
```

**Für ein neues Haus muss im Code noch die Höhe im Spiel festgelegt werden** (Tabelle `H` in `tools/haeuser.py`), und alle sechs Versionen müssen nachgezogen werden.

### 3.2 Winter (Sommerbild des Hauses hochladen)

```text
Nimm genau dieses Bild und mache daraus eine Winterversion. Behalte alles andere exakt bei: gleiches Haus, gleiche Form, gleiche Fenster, Türen und Farben, gleicher Bildausschnitt, gleiche Bildgröße, gleicher einfarbiger Hintergrund, gleicher 8-bit Pixel-Art-Stil mit gleich großen Pixeln.

Ändere nur:
- Schnee auf dem Dach, den Fensterbänken, Hecken, Zäunen und dem Boden vor dem Haus.
- Laubbäume sind kahl, mit etwas Schnee auf den Ästen. Nadelbäume bleiben grün, mit Schnee.
- Der Schnee ist leicht bläulich-weiß, nicht grellweiß.
- Tageslicht, keine Nacht, keine Weihnachtsdekoration, keine Lichterketten.
- Keine fallenden Schneeflocken, keine Personen, kein Text.
```

### 3.3 Weihnachten (Winterbild des Hauses hochladen)

```text
Nimm genau dieses Bild und mache daraus eine Weihnachtsversion bei Nacht. Behalte alles andere exakt bei: gleiches Haus, gleiche Form, gleiche Fenster, Türen und Farben, gleicher Schnee, gleicher Bildausschnitt, gleiche Bildgröße, gleicher 8-bit Pixel-Art-Stil mit gleich großen Pixeln.

Ändere nur:
- Es ist Nacht: Das Haus ist deutlich dunkler, aber Umrisse, Fenster und Dach bleiben gut erkennbar.
- Die meisten Fenster leuchten warm gelb, einige bleiben dunkel.
- Bunte oder warmweiße Lichterketten an Dachkanten, Balkonen oder Zäunen.
- In einigen Fenstern ein Schwibbogen oder ein Adventsstern, an der Haustür ein Kranz.
- Bäume und Büsche können eine Lichterkette tragen.

Ganz wichtig:
- Nur das Haus selbst wird nächtlich dunkel. Der Hintergrund bleibt exakt die gleiche einfarbige helle Fläche wie im Originalbild. Kein Nachthimmel, keine Sterne, kein Mond, kein dunkler Hintergrund.
- Keine fallenden Schneeflocken, keine Personen, kein Weihnachtsmann, kein Text.
```

### 3.4 Herbst (Sommerbild des Hauses hochladen)

```text
Nimm genau dieses Bild und mache daraus eine Herbstversion. Behalte alles andere exakt bei: gleiches Haus, gleiche Form, gleiche Fenster, Türen und Farben, gleicher Bildausschnitt, gleiche Bildgröße, gleicher einfarbiger Hintergrund, gleicher 8-bit Pixel-Art-Stil mit gleich großen Pixeln.

Ändere nur:
- Laubbäume und Büsche tragen Herbstlaub in Gelb, Orange und Rot, einige Bäume sind schon etwas lichter.
- Ein paar heruntergefallene Blätter liegen auf dem Boden vor dem Haus.
- Nadelbäume bleiben grün.
- Tageslicht, leicht warmes Licht, keine Nacht.
- Keine Dekoration, keine Kürbisse, keine fallenden Blätter in der Luft, keine Personen, kein Text.
```

### 3.5 Halloween (Herbstbild des Hauses hochladen)

```text
Nimm genau dieses Bild und mache daraus eine Halloween-Version bei Nacht. Behalte alles andere exakt bei: gleiches Haus, gleiche Form, gleiche Fenster, Türen und Farben, gleiches Herbstlaub, gleicher Bildausschnitt, gleiche Bildgröße, gleicher 8-bit Pixel-Art-Stil mit gleich großen Pixeln.

Ändere nur:
- Es ist Nacht: Das Haus ist deutlich dunkler, aber Umrisse, Fenster und Dach bleiben gut erkennbar.
- Die meisten Fenster leuchten warm orange, einige bleiben dunkel.
- Halloween-Dekoration am und vor dem Haus: geschnitzte, leuchtende Kürbisse vor der Tür und auf Fensterbänken, ein Skelett, das am Zaun lehnt oder auf einer Bank sitzt, Spinnweben mit kleinen Spinnen an Ecken und Fenstern, einen Hexenbesen an der Tür oder ein Hexenhut im Fenster, vereinzelt orange und lila Lichterketten.
- Gruselig-gemütlich und mit einem Augenzwinkern, nicht erschreckend.

Ganz wichtig:
- Nur das Haus selbst wird nächtlich dunkel. Der Hintergrund bleibt exakt die gleiche einfarbige helle Fläche wie im Originalbild. Kein Nachthimmel, kein Mond, keine Fledermäuse, kein Nebel, kein dunkler Hintergrund.
- Keine Personen, keine Geister, keine Vampire, kein Blut, kein Text.
```

Geister, Vampire und Fledermäuse sind ausgeschlossen, weil es sie im Spiel schon als Hindernisse bzw. Figuren gibt.

### 3.6 Frühling, auch Ostern (Sommerbild des Hauses hochladen)

```text
Nimm genau dieses Bild und mache daraus eine Frühlingsversion. Behalte alles andere exakt bei: gleiches Haus, gleiche Form, gleiche Fenster, Türen und Farben, gleicher Bildausschnitt, gleiche Bildgröße, gleicher einfarbiger Hintergrund, gleicher 8-bit Pixel-Art-Stil mit gleich großen Pixeln.

Ändere nur:
- Laubbäume tragen helles, frisches Grün, einige blühen rosa oder weiß wie Kirschblüten.
- In Blumenkästen und Beeten blühen Tulpen und Narzissen.
- Hecken und Rasen in hellem Frühlingsgrün.
- Tageslicht, keine Nacht.
- Keine Osterdekoration, keine Ostereier, keine fallenden Blüten in der Luft, keine Personen, kein Text.
```

Keine Osterdeko, weil die Frühlingshäuser von März bis Mai gelten, Ostern aber nur 9 Tage dauert.

---

## 4. Hintergründe (ferne Landschaft)

### Anforderungen

- **Querformat 1536 × 1024.** Der Maßstab im Spiel ist fest, deshalb müssen alle Jahreszeiten gleich groß sein.
- **Landschaft nur im unteren Drittel.** Darüber eine einzige mintgrüne Fläche, **kein Himmel**. Den Himmel zeichnet das Spiel je nach Welt.
- **Wirkt weit weg:** blass, dunstig, kontrastarm, eher Silhouetten.
- **Horizontal nahtlos:** linker und rechter Rand gleich hoch und gleichfarbig. Kleine Nähte gleicht das Werkzeug aus.
- **Kein Stern und kein Glitzern über dem Turm.**
- Dateien im Ordner `hintergrund/`: `sommer.png`, `fruehling.png`, `herbst.png`, `halloween.png`, `winter.png`, `weihnachten.png`.

### 4.1 Sommer (Grundbild, einen Spielausschnitt der Straße als Stilvorlage hochladen)

```text
Das hochgeladene Bild zeigt eine 8-bit Pixel-Art-Straße aus einem Handyspiel. Erstelle dafür einen fernen Landschaftshintergrund, der hinter den Häusern zu sehen sein wird.

Inhalt: [BESCHREIBUNG, z. B. sanfte bewaldete Hügel, dazwischen ein paar ferne Hausdächer und ein kleiner Kirchturm], Sommer, sattes Grün.

Format und Stil:
- Querformat 1536x1024, die Landschaft nimmt nur das untere Drittel des Bildes ein, die Oberkante ist eine abwechslungsreiche Hügellinie.
- Gleicher 8-bit Pixel-Art-Stil wie im hochgeladenen Bild: grobe, gleich große Pixel, flache Farben, keine Farbverläufe, keine Kantenglättung.
- Wirkt weit entfernt: blasse, leicht bläuliche, kontrastarme Farben wie im Dunst, nur grobe Formen und Silhouetten, wenig Details.
- Horizontal nahtlos: Der linke und der rechte Bildrand müssen exakt ineinander übergehen (gleiche Höhe und Farben an beiden Rändern).
- Alles oberhalb der Landschaft ist eine einzige flache, einfarbige helle Fläche (wie Mintgrün). Kein Himmel, keine Wolken, keine Sonne.
- Keine Häuser im Vordergrund, keine Straße, keine Personen, kein Text.
```

Das verwendete Sommerbild zeigt Hügel, Stadtsilhouette und einen markanten Turm.

### 4.2 Die anderen Jahreszeiten (finales Sommerbild hochladen)

**Gemeinsamer Teil, immer zuerst:**

```text
Nimm genau dieses Bild und ändere nur die Jahreszeit. Behalte alles andere exakt bei: gleiche Hügellinie, gleiche Bäume an den gleichen Stellen, gleicher Turm an der gleichen Stelle, gleiche Stadtsilhouette, gleiche Häuser, gleicher Bildausschnitt, gleiche Bildgröße, gleicher blasser, dunstiger 8-bit Pixel-Art-Stil mit gleich großen Pixeln.
Oberhalb der Landschaft bleibt exakt die gleiche einfarbige helle Fläche (Mintgrün) wie im Original – kein Himmel, keine Wolken, kein Mond, keine Sterne. Kein Stern und kein Glitzern über dem Turm. Keine Personen, kein Text.
```

**Dazu je eine dieser Zeilen:**

Frühling (auch Ostern):
```text
Jahreszeit: Frühling. Frisches, helles Grün, einzelne blühende Bäume in Weiß und Rosa, Tageslicht.
```

Herbst:
```text
Jahreszeit: Herbst. Die Wälder in Gelb, Orange und Rot, einige Bäume schon etwas licht, warmes Tageslicht.
```

Halloween:
```text
Jahreszeit: Herbstnacht an Halloween. Die ganze Landschaft ist dunkel, bläulich-lila und gedämpft, die Wälder in dunklem Orange und Braun. In den fernen Häusern und Hochhäusern leuchten einzelne Fenster warm orange, der Turm hat ein schwach leuchtendes Fenster.
```

Winter:
```text
Jahreszeit: Winter bei Tag. Schnee auf Hügeln, Dächern und Bäumen, Laubbäume kahl, Nadelbäume grün mit Schnee, Schnee leicht bläulich-weiß, nicht grellweiß.
```

Weihnachten:
```text
Jahreszeit: Winternacht an Weihnachten. Schnee auf Hügeln, Dächern und Bäumen, die ganze Landschaft ist dunkel und bläulich. In den fernen Häusern und Hochhäusern leuchten viele Fenster warm gelb, einige Häuser tragen kleine bunte Lichterketten, der Turm ist warm beleuchtet.
```

Das Leuchten in den Nachtwelten soll **schwach** bleiben, sonst lenkt der Hintergrund von Ulli ab.

---

## 5. Was nicht von ChatGPT kommt

Damit niemand dafür Prompts sucht: Diese Teile sind im Code gezeichnet.

- Ulli in allen Posen, die winkende Frau, Weihnachtsmänner, Vampire
- alle Hindernisse
- Himmel, Gehweg, Rasen, Bäume und alles zwischen den Häusern (Garagen, Treppe, Garten, Märkte, Friedhöfe, Zaun, Schild)

Das App-Icon hast du selbst erstellt, ohne Prompt von mir.

---

## 6. Prüfliste vor dem Hochladen

1. Ist der Hintergrund hell, einfarbig mintgrün, auch in den Ecken? Kein Karomuster?
2. Stimmt der Bildausschnitt mit dem Ausgangsbild überein (Haus gleich groß, an gleicher Stelle)?
3. Ist bei Nachtbildern das Haus noch gut erkennbar, nicht zu dunkel?
4. Keine Personen, kein Text, keine fallenden Flocken oder Blätter?
5. Original-PNG, richtiger Ordner, richtiger Dateiname?
