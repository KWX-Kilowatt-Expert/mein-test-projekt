# Prediger Deckel – Einrichtung (ca. 10 Minuten)

Die App läuft kostenlos über **Google Sheets + Google Apps Script**.
Alle Daten (Deckel, Zahlungen, Schulden, Auslagen, Karte) liegen in **einer Google-Tabelle** in eurem Konto.
Es gibt **keine Anbindung** an Kartenterminal oder PayPal: Die App hält nur fest, wie bezahlt wurde (für den Kassenschnitt und zum Nachvollziehen).
Alle Mitarbeiter öffnen denselben Link auf Tablet oder Handy und melden sich mit einer PIN an. Ein eigenes Google-Konto braucht niemand.

![Raumplan](docs/screenshots/raumplan.png)

---

## 1. Tabelle anlegen
1. Mit dem Google-Konto der Bar anmelden (am besten ein eigenes, z. B. `prediger.bar@gmail.com`).
2. <https://sheets.new> öffnen und die Tabelle **„Prediger Deckel“** nennen.

## 2. Code einfügen
1. In der Tabelle: **Erweiterungen → Apps Script**.
2. Links die Datei `Code.gs` anklicken, alles löschen und den Inhalt von [`apps-script/Code.gs`](apps-script/Code.gs) einfügen.
3. Links auf **＋ → HTML** klicken und die Datei genau **`index`** nennen (ohne .html). Den Inhalt löschen und [`apps-script/index.html`](apps-script/index.html) einfügen.
4. Speichern (💾 oder Strg+S).

## 3. Einmal einrichten
1. Oben in der Auswahlliste die Funktion **`einrichten`** wählen und auf **▷ Ausführen** klicken.
2. Google fragt nach Berechtigungen: **Berechtigungen prüfen** → Konto wählen → *„Google hat diese App nicht überprüft“* → **Erweitert** → **Zu Prediger Deckel wechseln (unsicher)** → **Zulassen**.
   *(Das ist normal: Es ist euer eigenes Skript und es greift nur auf diese Tabelle zu.)*
3. In der Tabelle gibt es jetzt die Blätter *Deckel, Zahlungen, Schulden, Auslagen, Karte, Statistik, Stammgäste, Einstellungen*.
4. **Im Blatt „Einstellungen“ die PIN ändern!** Standard ist `0000`.

## 4. Als Web-App freigeben
1. Im Apps-Script-Editor oben rechts **Bereitstellen → Neue Bereitstellung**.
2. Beim Zahnrad **Typ: Web-App** wählen.
3. **Ausführen als:** *Ich* · **Zugriff:** *Jeder*
4. **Bereitstellen** klicken und die **Web-App-URL** kopieren (endet auf `/exec`).

## 5. Auf Tablet und Handys
1. Die URL öffnen, die PIN und den eigenen Namen eingeben.
2. Als App-Symbol ablegen:
   - iPhone/iPad (Safari): Teilen → **Zum Home-Bildschirm**
   - Android (Chrome): ⋮ → **Zum Startbildschirm hinzufügen**
3. Den Link nur ans Team geben. Wer den Link und die PIN hat, kommt rein.

> Google blendet oben einen grauen Hinweis ein: „Diese Anwendung wurde von einem Google Apps Script-Nutzer erstellt“. Den kann man nicht abschalten, er stört aber nicht.

---

## Bedienung im Alltag

| Was | Wie |
|---|---|
| **🎤 Sprechen** | Roter Mikrofon-Knopf unten rechts (oder 🎤 oben im Deckel). Sagen: **„Tisch 1, Ralf, ein Jever“**, „Bar, Rudi, zwei Cuba Libre und ein Kölsch“, „Rudi noch zwei Augustiner“ – im geöffneten Deckel reicht „zwei Jever“. Danach kommt **„Richtig verstanden?“**: Platz, Gast und Getränke prüfen (Alternativen wie *Jever Fun / Jever Groß* mit einem Tipp), dann **✓ Buchen**. Ist das Mikrofon im Browser gesperrt: ins Feld tippen und das **🎤 der Tastatur** zum Diktieren nutzen. |
| **🎤 Deckel & Lernen** | Sprache schaut zuerst auf den **Deckel des Gastes**: „bei Rudi noch ein Bier“ = sein Bier vom Deckel, „noch eins“ / „nochmal dasselbe“ = sein letztes Getränk. Sammelbegriffe (Bier, Wein, Kurzer, Schnaps, Cocktail, Gin …) werden verstanden. Namen werden auch nach Klang gefunden (Rudy → Rudi). Korrekturen merkt sich die App im Blatt **„Gelernt“** – dort kann man Falsches auch löschen. |
| Neuer Gast | Beim Platz auf **＋** tippen, Namen eingeben (oder leer lassen → „Gast 1“). Pro Platz gehen beliebig viele Deckel, z. B. mehrere Runden an Tisch 1. |
| Getränk buchen | Antippen = ein Strich. Oben steht **„Nochmal dasselbe“**, darunter die **Meistverkauften** (lernt von selbst). Vertippt? → **Rückgängig** oder **−**. |
| Zigarre / Sonderpreis | **＋ Freier Artikel** → fest in die Karte aufnehmen (Kategorie „Zigarren“) oder nur einmalig. |
| Umsetzen | Gast wechselt den Platz oder wird mit einem anderen Deckel zusammengelegt. |
| Aufteilen | Sammeldeckel (z. B. 6 Leute auf „Podest hinten“): **Aufteilen** → Getränke einer Person wählen, Name eintragen → **Eigener Deckel** → nächste Person. Danach zahlt jeder einzeln. Beim Abrechnen zeigt die App außerdem „Geteilt durch 2–6“. |
| Kassieren | **🧾 Rechnung zeigen** öffnet einen Bon (Datum, Uhrzeit, Anzahl × Getränk, Summe) – Schrift passt sich automatisch an eine Seite an. **Bar** (mit Rückgeld), **EC-Karte**, **PayPal** oder **Anschreiben**. Getrennt zahlen: Mengen mit − / + wählen, der Rest bleibt auf dem Deckel. |
| Schulden | Knopf **Schulden** oben: alle Offenen nach Namen. Antippen → zahlen (auch in Raten). **＋ Anschreiben** für Schulden ohne Deckel. |
| Schulden verwalten | Im Schuldenbuch einen Eintrag antippen → **Verwalten**: **✓ Erledigt – ohne Kasse** (schon privat/außerhalb bezahlt, zählt nicht in die Tageskasse), **✏️ Bearbeiten** (Name, Betrag, Notiz), **🗑 Löschen** (nur bei Fehleintrag). Hat jemand mehrere offene Einträge, erscheint oben **🔗 zusammenlegen**. |
| Auslage | **Kasse → ＋ Auslage**, z. B. Zitronen gekauft. Wird vom Bargeld abgezogen. |
| Kassensturz | **Kasse** zeigt Bar / EC / PayPal, Auslagen, **Soll in Kasse** und was angeschrieben wurde. Die Nacht zählt bis 8 Uhr morgens zum Vortag. |
| **Zahlung korrigieren** | **Kasse → unten auf eine Zahlung tippen**: **Zahlart ändern** (z. B. Karte ging nicht → Bar) oder **↩ Zurückholen** (Storno: Getränke wieder auf den Deckel, dann neu kassieren). Stornierte Zahlungen bleiben durchgestrichen sichtbar und stehen in der Tabelle mit Status „storniert“. |
| **Zigarren** | Alles aus einer Kategorie mit „Zigarre“ im Namen wird **getrennt vom Getränke-Umsatz** gezeigt: Kasse (Getränke / Zigarren mit Stückzahl), Bericht (Abschnitt ZIGARREN), Wochenmail (Spalte „davon Zigarren“), Tabelle (Spalte „Zigarren“). |
| **EC über SumUp** | Beim Kassieren **EC-Karte** wählen → **„💳 SumUp öffnen“** öffnet die SumUp-App. Mit **SumUp Affiliate-Key** (Blatt „Einstellungen“) wird der Betrag inkl. Trinkgeld direkt übergeben, sonst steht er groß zum Abtippen da. Nach erfolgreicher Zahlung in der App bestätigen. |
| **PayPal per QR** | Beim Kassieren **PayPal** wählen → **QR-Code** mit eurem PayPal.me-Link und Betrag (inkl. Trinkgeld). Antippen = groß für den Gast. Dafür im Blatt „Einstellungen“ bei **PayPal.me Name** euren Namen eintragen (z. B. `prediger` für paypal.me/prediger). |
| **Trinkgeld** | Beim Kassieren: **Kein · +1 · +2 · +5 €**, **Aufrunden** oder anderer Betrag. Wird getrennt vom Umsatz gespeichert (Spalte „Trinkgeld“), Bar-Trinkgeld zählt zum Soll in der Kasse. |
| **Feierabend** | **Kasse → Feierabend · Tagesabschluss**: Wechselgeld Anfang, gezähltes Bargeld, Wechselgeld für morgen und optional die EC-Summe vom Terminal eintragen. Die App rechnet **Soll, Differenz und Entnahme** aus. Der Bericht wird im Blatt **„Abschlüsse“** gespeichert und lässt sich **per WhatsApp** verschicken. |
| **Berichte per Mail** | Nach **jedem Kassensturz** kommt automatisch eine Mail mit Bericht + PDF. **Jeden Montag 12 Uhr** kommt die **Wochenübersicht** (alle Tage, Summen, Differenzen, *Tage ohne Kassensturz rot*, offene Schulden). Empfänger stehen im Blatt **„Einstellungen“** bei *Bericht an* (mehrere mit Komma trennen); abschalten mit `nein` bei *Tagesbericht per Mail* / *Wochenbericht per Mail*. |
| Karte & Preise | **Kasse → Karte bearbeiten**, oder direkt in der Tabelle im Blatt **„Karte“** (z. B. neue Zigarrenpreise). Eine neue Zeile mit Kategorie `Zigarren` reicht, die ID darf leer bleiben. |

**Kein Netz?** Oben steht dann *„Offline · 3 offen“*. Einfach weiterbuchen: Alles wird auf dem Gerät gemerkt und automatisch nachgeschickt.
Doppelt gebucht wird dabei nichts.

**Synchronisation:** Die Geräte gleichen sich alle ~4 Sekunden ab.

### Was man in der Tabelle *nicht* anfassen sollte
- Das Blatt **Deckel** wird ständig von der App überschrieben. Dort bitte nichts ändern.
- Spalten mit `_` am Anfang (z. B. `_items`) braucht die App intern.
- **Zahlungen** und **Auslagen** werden nur angehängt. Eine Fehlbuchung dort einfach von Hand löschen oder korrigieren.

---

## Dimi als Mikrofon-Knopf (optional, privat)
Die Bilder von Dimi liegen **nicht** im öffentlichen Code, sondern in einer eigenen Datei, die nur ihr habt:
1. Im Apps-Script-Editor **＋ → HTML**, Name genau **`avatare`**.
2. Den kompletten Inhalt der Datei `avatare.html` (bekommt ihr separat) einfügen, **Strg+S**.
3. **Neue Version** bereitstellen.

Ohne diese Datei zeigt die App einfach das 🎤.

## Zuletzt boniert, Verlauf und Symbole
- **Links unten** steht immer die letzte Buchung (was, für wen, wer, Uhrzeit, „vor X Min“). Antippen zeigt die letzten 25 Buchungen aller offenen Deckel; ein Eintrag öffnet direkt den Deckel.
- **✓** = gespeichert, **⏳** = wird noch gespeichert (Netz langsam).
- Im Deckel oben rechts **🕒 Verlauf**: alle Buchungen dieses Gastes mit Uhrzeit und Bedienung. Zurückgenommene Striche erscheinen rot durchgestrichen.
- Auf den Gast-Kacheln steht „zuletzt … Min“.
- Jedes Getränk hat ein kleines Symbol (kleines/großes Bier, Flasche, Wein, Schorle, Cola rot/Zero schwarz, Shot, Cocktail …). Neue Artikel bekommen automatisch ein passendes Symbol anhand von Name und Kategorie.

## Schulden auf den Deckel nehmen
Ein Gast mit Schulden ist da? Zwei Wege:
- **Im Deckel:** Heißt der Deckel wie der Gast (auch „Phillip“ ↔ „Philip“), erscheint oben ein roter Hinweis „Philip hat 40 € Schulden“ → antippen → **„Auf den Deckel“**.
- **Im Schuldenbuch:** Gast antippen → unter „Auf einen offenen Deckel übernehmen“ den Deckel wählen.

Die Schulden stehen dann als eigene Zeile auf dem Deckel und werden beim Kassieren mit den Getränken bezahlt – erst dann zählen sie in die Kasse. Im Schuldenbuch steht so lange „auf Deckel“. Mit **↩** an der Zeile kommen sie zurück ins Schuldenbuch; auch Deckel löschen bringt sie zurück.
**„Zahlung buchen“** im Schuldenbuch fragt jetzt nach („Wirklich kassiert?“) und lässt sich mit ↶ rückgängig machen.

## Aufteilen mit Name und Platz
Beim Aufteilen oben den **Namen** der Person eintragen (Stammgäste werden vorgeschlagen) und darunter den **Platz** wählen – gleicher Tisch oder z. B. Bar. Ohne Namen heißt der neue Deckel „Gast 1“, „Gast 2“ …

## Freier Artikel
Die Kachel **„+ Freier Artikel“** steht direkt hinter „Nochmal dasselbe“. Freie Artikel des Deckels (z. B. eine Zigarre) erscheinen dort ebenfalls zum Nachbestellen.

## Rückgängig (letzte Aktion)
Nach Umsetzen, Zusammenlegen, Aufteilen, Name ändern, Löschen oder einem Strich erscheint unten kurz **„Rückgängig“** – und oben der Knopf **↶** (im Deckel oben rechts, im Raumplan in der Kopfzeile, 15 Minuten lang).
Antippen zeigt, was zurückgenommen wird → **„↶ Rückgängig machen“**. Mehrmals tippen geht Schritt für Schritt zurück. Gilt nur für Aktionen auf **diesem** Gerät. Zahlungen werden weiterhin über „Kasse → Zahlung → Zurückholen“ storniert.

## Persönliche PINs
Im Blatt **„Einstellungen“** für jede Person eine Zeile anlegen: Spalte A **`PIN Name`** (z. B. `PIN Andrej`), Spalte B die PIN (z. B. `9934`).
Sobald es mindestens eine solche Zeile gibt, ist die **gemeinsame PIN gesperrt** – jeder meldet sich mit **seinem Namen + seiner PIN** an. Wer den Namen wechselt, muss die PIN dieses Namens eingeben. Zeile löschen = Person gesperrt.

## Updates einspielen
Neuen Code wie in Schritt 2 einfügen, dann **Bereitstellen → Bereitstellungen verwalten → ✏️ → Version: Neue Version → Bereitstellen**.
Die URL bleibt gleich.

## Ohne Google ausprobieren
[`bar-deckel/index.html`](bar-deckel/index.html) ist dieselbe App im **Demo-Modus**: einfach im Browser öffnen.
Die Daten bleiben dabei nur auf diesem einen Gerät.

## Für Entwickler
- `apps-script/Code.gs`: Server, Tabellen-Zugriff und die gemeinsame Logik (`applyOp`), die auch im Browser läuft
- `apps-script/index.html`: Oberfläche
- `node scripts/build-demo.js`: baut die Demo-Datei neu
- `node scripts/test-server.js`: testet den Server gegen eine nachgebaute Google-Tabelle
