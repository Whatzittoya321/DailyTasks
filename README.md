# Wochenübersicht

Wöchentliche Checkliste mit automatischem Wochenwechsel – als installierbare Web-App (PWA).
Umsetzung des früheren Google-Apps-Script-Projekts, ohne Google-Konto und ohne Tabellenblatt.

- **Vorherige Woche / Aktuelle Woche** nebeneinander, Überschriften mit Kalenderwoche und Datum
- **Wochenwechsel** automatisch, sobald die App ab Montag geöffnet wird: aktuelle Woche wird zur vorherigen, Häkchen werden zurückgesetzt
- Funktioniert offline, Daten bleiben lokal im Browser
- Sicherung als JSON exportieren/importieren

## Auf GitHub veröffentlichen

1. Neues Repository anlegen und diesen Ordnerinhalt in den Branch `main` pushen.
2. Im Repository: **Settings → Pages → Source: GitHub Actions**.
3. Nach dem ersten Lauf ist die App unter `https://<benutzer>.github.io/<repository>/` erreichbar.

## Installieren

- **Chrome/Edge (Desktop, Android):** Button „App installieren“ oder Install-Symbol in der Adressleiste.
- **iPhone/iPad (Safari):** Teilen → „Zum Home-Bildschirm“.

## Hinweise

- Anders als der Apps-Script-Trigger (Montag 1 Uhr) kann eine Web-App nicht im Hintergrund laufen. Der Wechsel passiert beim nächsten Öffnen.
- Wurde mindestens eine ganze Woche ausgelassen, gilt die vorherige Woche als nicht erledigt.
- Daten gehören zu Browser und Gerät. Zum Umziehen oder als Backup: Export/Import nutzen.

## Lokal testen

```
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen.
