# Wochenübersicht

Wöchentliche Checkliste als installierbare Web-App (PWA, GitHub Pages).
Die Daten liegen in Ihrer Google-Tabelle (Blatt „Übersicht“), die App spricht über ein Apps-Script mit ihr.

## 1. Google-Seite einrichten

1. Tabelle öffnen → **Erweiterungen → Apps Script**.
2. Gesamten Inhalt von `Code.gs` durch `apps-script/Code.gs` aus diesem Paket ersetzen, speichern.
3. **Projekteinstellungen (Zahnrad) → Skripteigenschaften → Eigenschaft hinzufügen**:
   Name `API_TOKEN`, Wert = ein langer, zufälliger Code (z. B. 30 Zeichen). Diesen Code gleich merken.
4. Einmal die Funktion `triggerEinrichten` ausführen (Berechtigungen bestätigen). Das legt den Montags-Trigger an.
5. **Bereitstellen → Neue Bereitstellung → Typ: Web-App**
   - Ausführen als: **Ich**
   - Wer hat Zugriff: **Jeder**
   - Bereitstellen, die URL (endet auf `/exec`) kopieren.

Bei späteren Änderungen am Skript: *Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Neue Version*.
Die URL bleibt dann gleich.

## 2. App auf GitHub veröffentlichen

Alle Dateien außer `apps-script/` in die Wurzel eines **öffentlichen** Repositorys laden (Branch `main`),
dann *Settings → Pages → Source: GitHub Actions* (oder *Deploy from a branch → main → / (root)*).
Die App ist danach unter `https://<benutzer>.github.io/<repository>/` erreichbar.

## 3. Verbinden und installieren

Beim ersten Start die Web-App-URL und den `API_TOKEN` eintragen (Button „Verbindung“).
Beides wird nur im Browser des jeweiligen Geräts gespeichert, nicht im Repository.
Installieren: Chrome/Edge über „App installieren“, iPhone über Teilen → Zum Home-Bildschirm.

## Hinweise

- Sicherheit: Die URL ist öffentlich erreichbar, geschützt ist sie nur durch den `API_TOKEN`. Teilen Sie ihn nicht.
- Ohne Internet zeigt die App den zuletzt geladenen Stand, ändern geht nur online.
- Wochenwechsel: Montags 1 Uhr durch den Trigger, zusätzlich beim Öffnen der App.
- Neue Aufgaben werden in Spalte A und C der nächsten freien Zeile eingetragen, Häkchen in B und D.
