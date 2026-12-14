/* Wochenlogik – entspricht den Funktionen wochenwechsel() und aktualisiereUeberschriften()
   aus dem Apps Script, aber ohne Google-Abhängigkeiten. */
(function (root) {
  "use strict";

  const WOCHE_MS = 7 * 24 * 60 * 60 * 1000;

  const pad = (n) => String(n).padStart(2, "0");

  function montagVon(datum) {
    const d = new Date(datum.getFullYear(), datum.getMonth(), datum.getDate());
    const wochentag = d.getDay() || 7; // Mo=1 … So=7
    d.setDate(d.getDate() - wochentag + 1);
    return d;
  }

  function addTage(datum, tage) {
    const d = new Date(datum.getFullYear(), datum.getMonth(), datum.getDate());
    d.setDate(d.getDate() + tage);
    return d;
  }

  function schluessel(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function ausSchluessel(k) {
    const [j, m, t] = k.split("-").map(Number);
    return new Date(j, m - 1, t);
  }

  function formatDatum(d) {
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  }

  function isoKW(datum) {
    const d = new Date(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const jahresanfang = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - jahresanfang) / 86400000 + 1) / 7);
  }

  function ueberschrift(montag) {
    const sonntag = addTage(montag, 6);
    return `KW ${isoKW(montag)} (${formatDatum(montag)}–${formatDatum(sonntag)})`;
  }

  function ueberschriften(montag) {
    return {
      vorherige: ueberschrift(addTage(montag, -7)),
      aktuelle: ueberschrift(montag),
    };
  }

  /* Wochenwechsel. Verändert `state` direkt und gibt true zurück, wenn etwas geändert wurde.
     state = { weekKey: "yyyy-MM-dd" | null, tasks: [{ id, name, prev, cur }] } */
  function wochenwechsel(state, jetzt) {
    const montag = montagVon(jetzt || new Date());
    const key = schluessel(montag);

    if (!state.weekKey) {
      state.weekKey = key;
      return true;
    }
    if (state.weekKey === key) return false;

    const wochen = Math.round((montag - ausSchluessel(state.weekKey)) / WOCHE_MS);
    if (wochen < 0) return false; // Systemuhr zurückgestellt: nichts tun

    for (const t of state.tasks) {
      // Genau eine Woche weiter: aktuelle Woche wird zur vorherigen.
      // Mehrere Wochen übersprungen: die vorherige Woche ist unbekannt -> nicht erledigt.
      t.prev = wochen === 1 ? !!t.cur : false;
      t.cur = false;
    }
    state.weekKey = key;
    return true;
  }

  /* Entspricht wochenwechselTesten(): erzwingt den Wechsel unabhängig vom Datum. */
  function wochenwechselErzwingen(state, jetzt) {
    for (const t of state.tasks) {
      t.prev = !!t.cur;
      t.cur = false;
    }
    state.weekKey = schluessel(montagVon(jetzt || new Date()));
  }

  const api = {
    montagVon, schluessel, ausSchluessel, formatDatum, isoKW,
    ueberschrift, ueberschriften, wochenwechsel, wochenwechselErzwingen,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Woche = api;
})(typeof window !== "undefined" ? window : globalThis);
