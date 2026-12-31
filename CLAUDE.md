# Boule-App-Spielanalyse – Arbeitsanweisung
## Einstieg für einen neuen Chat, auch nach langer Zeit
1. 📥 Zweig `main` holen. Welche Version gilt, steht oben in `neuigkeiten.js`, dort auch alle früheren Änderungen.
2. 📖 Diese Datei ganz lesen: erst die Regeln, unten der „Ablauf bei jeder Änderung“.
3. 📄 Offene Punkte stehen in der privaten Startdatei des Eigentümers (`Boule_Spielanalyse_Startdatei_PRIVAT.txt`), er lädt sie im Chat hoch.
4. ▶️ Vor der ersten Änderung einmal `tools/testlauf.js` laufen lassen (vor dem Erhöhen der Version meldet nur der Teil „Update“ einen gleichen Stand). Schlägt sonst etwas fehl, hat sich die Umgebung geändert, nicht die App.

| Datei | Aufgabe |
|---|---|
| `index.html` | Grund-App: Setup, Live-Spiel, Historie, Auswechseln, Teilen, Daten speichern |
| `aufstellung.js` | Rubrik „Aufstellung“, Spielerpool, Aufstellung als Bild |
| `zentrale.js` | Kopfzeile, Info-Seiten, Impressum, Datenschutz, Fuchs-Zentrale |
| `extras.js` | Spielerstatistik, Backup-Erinnerung |
| `pwa.js`, `sw.js` | Installation, Update, Offline, „Zurück“-Taste, Teilen auf dem iPhone |
| `neuigkeiten.js` | Änderungen je Version |
| `tools/testlauf.js`, `tools/testdatei.py` | Prüflauf, signierte Testdatei |

## Regeln und Entscheidungen
- Eigentümer hat keine Programmierkenntnisse: Deutsch, einfache Worte, ein Schritt nach dem anderen.
- Statische PWA, GitHub Pages aus Zweig `main`, Ordner `/`. `index.html` ist die ursprüngliche HTML-App, `pwa.js` die Installations-/Update-/Übernahme-Schicht, `sw.js` der Offline-Speicher.
- Aussehen und Funktionen beibehalten, nur gewünschte Änderungen umsetzen.
- localStorage-Schlüssel `fuchs_boule_app_v1` und Backup-Format (version 1) nie ohne Migration ändern: Andere Personen haben Daten darin.
- Bei jedem Update die Version in `pwa.js` UND `sw.js` erhöhen und oben in `neuigkeiten.js` einen Eintrag mit derselben Version anlegen, sonst kommt es auf den Geräten nicht an.
- Nach der Weitergabe an andere die Web-Adresse nicht mehr ändern: Eine neue Adresse hat einen leeren Speicher.
- Falls das Repository öffentlich ist: nie Backups oder echte Spielernamen einchecken.
- `zentrale.js`: Fuchs oben links (Tippfolge 3–2–1), PIN, Fuchs-Zentrale, Test-Zentrale und Info-Seiten. Info-Texte aktuell halten. Stand und Neuigkeiten kommen aus `neuigkeiten.js`.
- PIN und Signierschlüssel sind dieselben wie bei der Boule Arena. Hier stehen nur PIN-Prüfsumme und öffentlicher Schlüssel. PIN, privaten Schlüssel und `.bau`-Dateien nie einchecken und nicht als Text im Chat erfragen.
- Für Testdateien (`.bau`) den Eigentümer bitten, seine private Datei `Boule_Spielanalyse_Startdatei_PRIVAT.txt` hochzuladen (die der Boule Arena geht auch): Darin steht der Signierschlüssel, er gilt für beide Apps. Schlüssel nur vorübergehend im Scratchpad ablegen, danach löschen.
- Testdatei: Änderungen einbauen, Version NICHT erhöhen (sie muss zur installierten Version passen), dann `tools/testdatei.py`. Veröffentlichen erst nach ausdrücklichem Go des Eigentümers.
- Adresse: https://spielanalyse.fuchs-boule.de (endgültig, Wunsch des Eigentümers). DNS bei Febas: `spielanalyse` CNAME `fuchs009.github.io`, TTL 3600, eingetragen am 29.12.2026. Dateien `CNAME` und `.nojekyll` nie löschen.
- Impressum und Datenschutz stehen in `zentrale.js` (`LEGAL`), „Weiterleiten“ in `weiterleiten()`.
- Gemeinsam in allen Fuchs-Apps (Wunsch des Eigentümers, 31.12.2026): großes Update-Fenster, unten Impressum, Datenschutz und rechts daneben „Weiterleiten“ (WhatsApp, E-Mail; nur Text und Link, nie Daten).
  `fuchsfenster.js`, `fuchsfenster.css` und `fuchs.webp` sind in Rechne wie ein Fuchs, Mein Gehalt, Freischaltwerkzeug und Boule Arena (`src/`) dieselben Dateien, die Spielanalyse hat eine eigene Fassung in `pwa.js` und `zentrale.js`. Änderungen überall übernehmen.
  Das Impressum ist in allen fünf Apps wortgleich, der Datenschutz je App angepasst.
- Nach jeder Veröffentlichung dem Eigentümer eine aktualisierte `Boule_Spielanalyse_Startdatei_PRIVAT.txt` schicken (Stand, Version, offene Punkte), auf seinen ausdrücklichen Wunsch mit dem Schlüssel aus der hochgeladenen Startdatei. Nie mit PIN, nie einchecken.
- Alte HTML-Datei in WhatsApp: speichert Spiele nicht dauerhaft und kann keine Dateien exportieren (geprüft am 29.12.2026). Auslesen per Hilfsdatei ging dort nicht. Notlösung: Backup-JSON (version 1) nach Bildschirmfotos bauen.
- Info-Seiten (`INFO` in `zentrale.js`): als aufklappbare Fragen und Antworten, sehr ausführlich, immer mit Schaubildern (`bild`, `weg`, `ampel`, `muster`), nicht nur Text. Auf den Seiten der Aufstellung selbst stehen dafür keine Erklärtexte (Wunsch des Eigentümers: Platz sparen). Bei neuen oder geänderten Funktionen mitpflegen, ebenso die Erklärungen in der Fuchs-Zentrale.
- Speichern (`savePersistentData`): Hat ein anderes Fenster inzwischen gespeichert, wird dessen Stand übernommen statt überschrieben. Importierte Einträge laufen immer durch `sanitizeHistories`.
- `extras.js`: Spielerstatistik und Backup-Erinnerung. Neue Dateien immer auch in `index.html`, `sw.js` (`FILES`) und `tools/testdatei.py` eintragen.
- Eigene PIN in der Zentrale liegt nur auf dem Gerät. Zurücksetzen über eine beliebige gültig unterschriebene `.bau`-Datei.
- `aufstellung.js`: Rubrik „Aufstellung“ (Heute da, Mannschaften, Spielerpool, Übernahme ins Setup). Daten in `state.lineup`, Datenkern (`sanitizeLineup`, `setLineup`, `mergePool`) in `index.html`. Gespeichert als zusätzliches Feld `lineup`, das Backup-Format bleibt version 1.
- Der Spielerpool ist die einzige Spielerliste. `state.playerLibrary` wird immer daraus erzeugt und muss im Backup bleiben (ältere Versionen lesen es). Immer alphabetisch sortiert (`sortPool`). Anzeigenamen sind eindeutig, weil die Statistik nur nach Namen zählt.
- Die Spielerdaten-Datei (`app: FUCHS_Boule-Spielerpool`, version 1) stammt aus der früheren einzelnen Mannschaftsaufstellung und muss lesbar bleiben.
- Alle Spieler im Pool gehören zum Verein (keine Gäste). Feste Mannschaften je Spieler: `teams`, Liste aus 1 bis 4, auch mehrere, leer = keine. Jede Aufstellung hat `club` (1 bis 4, 0 = Verein). Nicht verwechseln mit „Mannschaft 1/2“ im Setup (die zwei Seiten eines Spiels).
- Kopfzeile: für alle vier Seiten gleich, wird in `zentrale.js` (`SEITEN`) gebaut. Die Knöpfe dürfen beim Seitenwechsel nicht springen, die aktuelle Seite ist grün.
- Spieler werden nur im Spielerpool verwaltet, nicht in den Einstellungen (Wunsch des Eigentümers). Verschickte Aufstellungen ohne „FUCHS BOULE“ in der Überschrift.
- Zurückgestellt: Regeln und Zählen beim Aushelfen in anderen Mannschaften. Historie und Statistik sollen nicht nach Mannschaft gefiltert werden.
- Begegnungen (in den Daten „round“, in der Anzeige immer „1. Begegnung“, Wunsch des Eigentümers): `lineup.rounds` (Anzahl), `lineup.round` (gewählt), `round` je Spiel. In einer Begegnung ist jeder nur einmal einsetzbar, in der nächsten wieder frei. Verschicken: Begegnung oder ganzer Tag, immer nur die gerade gefilterten Mannschaften. Übernahme ins Setup nur je Begegnung (vier Plätze).
- Spielkarten: nur „Spiel 1 Doublette“ ohne Mannschaftsname (Wunsch des Eigentümers), in der Begegnung durchgezählt.
- Verschicken: als Bild (`lineupImage`), Aussehen „Vorschlag 3“ vom Eigentümer ausgewählt. Bis vier Spiele ein Bild, sonst eines je Begegnung: Überschrift dann nur auf dem ersten, L/M/S-Erklärung nur auf dem letzten Bild, nirgends „Team A/B“ im Bild (Wunsch des Eigentümers). Fertige Spiele ohne Spieler werden ausgelassen, sonst wird das Bild unbrauchbar. „Heute da“ zeigt nur Name, ✓ und ✕. Beim Ziehen zählt die Mitte des Namensschilds.
- Filter: „Vereinsspieler“ allein zeigt alle, zusammen mit Mannschaften zusätzlich nur die ohne feste Mannschaft. Er filtert auch die Spiele.
- „Zurück“-Taste (nur Android, `pwa.js`): schließt das oberste Fenster. Neue Fenster in die Liste `WINDOWS` eintragen, `dialog()` ist schon dabei. Lange Fenster zum Lesen bekommen das feste ✕ (vierter Wert `true`): bisher Info-Seiten, Impressum, Datenschutz und Fuchs-Zentrale. Jedes Fenster muss in den Bildschirm passen und scrollen.
- Laufendes Spiel und sein Eintrag aus „Alle Spielverläufe sichern“ gehören zusammen (`_lastBulkSavedEntryId`, `updateBulkEntry`): immer aktualisieren, nie doppelt anlegen. Kugel-Markierungen gelten je Spiel (`forgetMarks`, `shiftMarks`, `moveMarks`).
- Vom Eigentümer entschieden (30.12.2026): Ort-Filter zeigt auch längere Ortsnamen, kein Hinweis bei Spielern in zwei laufenden Spielen, „0 %“ bleibt auch ohne Kugeln, kein Fuchs im Spielerbericht, PIN bleibt wie sie ist. Startbildschirm insgesamt 2,5 Sekunden. Nur eine Mannschaft kann 13 Punkte haben, der Ausgang folgt aus den Punkten.
- Vom Eigentümer entschieden (31.12.2026): Die Anzeige „7 frei“ bei den Mannschaften bleibt so, kein „7 von 24 frei“. In der App selbst bleiben „Team A“ und „Team B“ stehen, nur im verschickten Bild nicht.
- Wünsche erst als Merkliste sammeln und bei jedem neuen Punkt die ganze Liste zeigen. Umsetzen erst, wenn der Eigentümer es sagt.
- Vom Eigentümer entschieden (Version 1.4.2, 31.12.2026): Im Setup keine Erklärtexte. Nur der Satz zum gesperrten Modus bleibt (`setupModeHint`, sonst ausgeblendet). Fertige Spiele in der Aufstellung: rechts neben Team A und Team B der Stift, darunter der Mülleimer, immer mit Rückfrage (`aFertigKnopf`, `data-entf`).
- Schriftgrößen vom Eigentümer gewünscht, nicht wieder verkleinern: Zeile „9 frei, 5 L, 4 M, 4 S“ 15px, Positionen unter den freien Spielern 12.5px (nur bei langen Angaben kleiner, damit es eine Zeile bleibt), „Spiel 1“ 17.5px, „Triplette“ 15.5px, Anzeigename im Spielerpool 18px.
- Vom Eigentümer entschieden (Version 1.6.0, 31.12.2026):
  - „Live-Spiel“ in der Kopfzeile (`zumLive` in `zentrale.js`): Ist das gewählte Spiel nicht fertig vorbereitet, geht es zum zuletzt gezeigten laufenden Spiel, sonst zum ersten laufenden. Eingaben im Setup bleiben. Der grüne Knopf „Spiel eröffnen“ prüft weiter streng.
  - Auswechseln: unter jedem Namen die Position aus dem Spielerpool (`swapRoles`). Kein Feld für neue Namen, „Weitere Spieler zeigen“ reicht.
  - Historie: gesetzte Filter nur hellgrün (`filterAktiv`), keine zusätzliche Zeile und kein Knopf „Filter aufheben“.
  - Teilen (`openHistoryPlayerShareModal`, `historyShareCard`, `shareImages`): einer, mehrere oder alle, je Spieler ein eigenes Bild. Haken „Notizen mit auf die Karten“ ist bei jedem Öffnen aus und nur da, wenn es Notizen gibt: Die Notiz darf nie ungefragt mitgehen.
  - Beide Karten tragen oben „Boule-Spielanalyse“, ohne „FUCHS“ und ohne Fußzeile.
  - Info-Seiten: möglichst Grafiken und Symbole statt Text. `punkte` nimmt als vierten Wert ein Schaubild, `bild` ein Symbol vor `|` im Titel. Wege ab vier Schritten stehen auf dem Handy untereinander.

- Update-Fenster (`pwa.js`, Wunsch des Eigentümers, seit 1.5.0): groß, mit Fuchs, „bisher ➜ neu“ und aufklappbar „Was ist neu / anders?“. Vor dem Update liest die alte Version `neuigkeiten.js` aus dem Speicher der schon geladenen neuen Version, deshalb steht dort nach dem Gleichheitszeichen reines JSON: Aufbau nie ändern. Gezeigt werden alle Versionen zwischen der alten und der neuen. Es wartet, solange das Live-Spiel oder ein anderes Fenster offen ist, „Später“ gilt bis zum nächsten Start. Kam jemand ohne dieses Fenster auf die neue Version, erscheint danach einmal „Update fertig!“ (`sw.js` merkt sich dafür die alte Version unter `vorher`, gesehen steht in `fuchs_boule_spielanalyse_neu_v1`).
- `neuigkeiten.js` ist die einzige Quelle für Update-Fenster, „Was ist neu?“ in den Einstellungen und Fuchs-Zentrale. Alte Versionen stehen lassen.

## Ablauf bei jeder Änderung
1. Hier und in `neuigkeiten.js` nachsehen, was gilt. Maßgeblich ist immer der Zweig `main`, nicht alte HTML-Dateien oder frühere Chats.
2. Wünsche in die Merkliste, bei jedem neuen Punkt die ganze Liste zeigen. Unklares kurz nachfragen. Umsetzen erst auf Ansage.
3. Einbauen. Betroffene Info-Texte anpassen und jede Änderung in `neuigkeiten.js` eintragen, in einfachen Worten und mit Symbol. Beim Entfernen von Elementen nach CSS mit `:first-child` suchen, sonst trifft es das nächste Element.
4. Prüfen: `NODE_PATH=$(npm root -g) node tools/testlauf.js <Ordner für Bilder> origin/main` (etwa eine halbe Minute, alles muss bestanden sein). Er prüft Aufstellung, Setup, Live-Spiel, Historie, Backup, alle Info-Seiten, Fuchs-Zentrale, Offline-Start und das Update vom veröffentlichten Stand. Dafür muss die Version schon erhöht sein. Für neue Funktionen dort Prüfungen ergänzen. Für eigene Versuche: Playwright mit 320, 360 und 390 Pixel Breite, `serviceWorkers:'block'`, nur erfundene Namen. Zuerst liegt etwa 4 Sekunden der Startbildschirm und danach ein Willkommensfenster (`.pwaOverlay`) davor. Testdaten über `state.lineup=sanitizeLineup({...})`. Achten auf: nichts abgeschnitten, kein seitliches Scrollen, keine Fehlermeldungen, Rückfragen auch mit „Abbrechen“. Bilder ansehen und dem Eigentümer zeigen.
5. Auf Wunsch Testdatei bauen (siehe oben). Sonst auf das ausdrückliche Go warten.
6. Nach dem Go: Version in `pwa.js` und `sw.js` erhöhen, in `neuigkeiten.js` oben Version, Datum und Punkte eintragen, Testlauf, nach `main` hochladen. GitHub Pages braucht meist ein bis zwei Minuten.
7. Prüfen, dass unter https://spielanalyse.fuchs-boule.de dieselben Dateien liegen wie im Repository. Erst dann „online“ melden.
8. Dem Eigentümer erklären, wie das Update aufs Handy kommt: App mit Internet öffnen, im Fuchs-Fenster „Jetzt aktualisieren“ tippen, sonst Zahnrad, „App und Updates“.
9. Neue Entscheidungen hier eintragen, Startdatei aktualisieren und schicken. Dafür seine bisherige Startdatei hochladen lassen, der Schlüsselteil bleibt unverändert. Danach auch die Übersicht `Fuchs_Apps_Uebersicht.txt` (alle fünf Apps, ohne Schlüssel und PIN) erneuern und mitschicken: Versionen, Offenes, was zu tun ist. Alle Textdateien müssen auch nach einem Jahr ohne Vorwissen reichen (Wunsch des Eigentümers, 31.12.2026).
