(function () {
  "use strict";

  const CFG_KEY = "wochenliste:cfg";
  const CACHE_KEY = "wochenliste:cache";
  const $ = (id) => document.getElementById(id);

  let cfg = lese(CFG_KEY) || { url: "", token: "" };
  let daten = lese(CACHE_KEY) || { kopfPrev: "", kopfCur: "", aufgaben: [] };
  let laeuft = 0;

  function lese(k) {
    try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; }
  }
  function schreibe(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function status(text, fehler) {
    const el = $("status");
    el.textContent = text || "";
    el.className = fehler ? "fehler" : "";
  }

  async function api(aktion, extra) {
    if (!cfg.url || !cfg.token) throw new Error("Bitte zuerst die Verbindung einrichten.");
    laeuft++;
    status("Synchronisiere …");
    try {
      const res = await fetch(cfg.url, {
        method: "POST",
        // text/plain vermeidet eine CORS-Vorabprüfung, die Apps Script nicht beantwortet
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(Object.assign({ token: cfg.token, aktion }, extra || {})),
      });
      const j = await res.json();
      if (!j.ok) throw new Error(j.fehler || "Unbekannter Fehler");
      return j;
    } finally {
      laeuft--;
    }
  }

  function uebernehmen(j) {
    daten = { kopfPrev: j.kopfPrev, kopfCur: j.kopfCur, aufgaben: j.aufgaben };
    schreibe(CACHE_KEY, daten);
    if (!laeuft) status("");
    render();
  }

  async function aktion(name, extra) {
    try {
      uebernehmen(await api(name, extra));
    } catch (e) {
      status(String(e.message || e), true);
      render();
    }
  }

  const laden = () => aktion("liste");

  function render() {
    const liste = $("liste");
    liste.textContent = "";

    const kopf = document.createElement("div");
    kopf.className = "row head";
    kopf.innerHTML =
      '<div>Vorherige Woche<span class="sub"></span></div>' +
      '<div class="aktuell">Aktuelle Woche<span class="sub"></span></div>' +
      "<div>Aufgabe</div><div></div>";
    kopf.children[0].querySelector(".sub").textContent = daten.kopfPrev;
    kopf.children[1].querySelector(".sub").textContent = daten.kopfCur;
    liste.appendChild(kopf);

    if (!daten.aufgaben.length) {
      const leer = document.createElement("div");
      leer.className = "empty";
      leer.textContent = cfg.url ? "Keine Aufgaben vorhanden." : "Noch nicht verbunden. Unten auf „Verbindung“ tippen.";
      liste.appendChild(leer);
      return;
    }

    for (const t of daten.aufgaben) {
      const zeile = document.createElement("div");
      zeile.className = "row";

      const prev = checkbox(t.prev, (v) => haken(t, "prev", v));
      const cur = checkbox(t.cur, (v) => haken(t, "cur", v));

      const name = document.createElement("div");
      name.className = "name" + (t.cur ? " done" : "");
      name.textContent = t.name;
      name.title = "Doppelklick zum Umbenennen";
      name.addEventListener("dblclick", () => {
        const neu = prompt("Aufgabe umbenennen:", t.name);
        if (neu && neu.trim() && neu.trim() !== t.name) {
          aktion("umbenennen", { row: t.row, name: t.name, neuerName: neu.trim() });
        }
      });

      const del = document.createElement("button");
      del.className = "icon";
      del.type = "button";
      del.textContent = "✕";
      del.setAttribute("aria-label", "„" + t.name + "“ löschen");
      del.addEventListener("click", () => {
        if (confirm("„" + t.name + "“ löschen?")) aktion("loeschen", { row: t.row, name: t.name });
      });

      zeile.append(prev, cur, name, del);
      liste.appendChild(zeile);
    }
  }

  function checkbox(wert, onChange) {
    const wrap = document.createElement("div");
    wrap.className = "check";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!wert;
    cb.addEventListener("change", () => onChange(cb.checked));
    wrap.appendChild(cb);
    return wrap;
  }

  // Sofort anzeigen, im Hintergrund speichern; bei Fehler Zustand neu laden.
  async function haken(t, spalte, wert) {
    t[spalte] = wert;
    schreibe(CACHE_KEY, daten);
    if (spalte === "cur") render();
    try {
      uebernehmen(await api("haken", { row: t.row, name: t.name, spalte, wert }));
    } catch (e) {
      status(String(e.message || e), true);
      laden();
    }
  }

  $("neu").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("neuName").value.trim();
    if (!name) return;
    $("neuName").value = "";
    aktion("neu", { name });
  });

  $("aktualisieren").addEventListener("click", laden);

  $("testen").addEventListener("click", () => {
    if (confirm("Wochenwechsel jetzt erzwingen? Aktuelle Woche wird zur vorherigen, Häkchen werden zurückgesetzt.")) {
      aktion("wochenwechselTest");
    }
  });

  // Verbindung einrichten
  const dlg = $("dialog");
  function verbindungOeffnen() {
    $("cfgUrl").value = cfg.url;
    $("cfgToken").value = cfg.token;
    dlg.showModal();
  }
  $("verbindung").addEventListener("click", verbindungOeffnen);
  $("abbrechen").addEventListener("click", () => dlg.close());
  $("cfgForm").addEventListener("submit", (e) => {
    e.preventDefault();
    cfg = { url: $("cfgUrl").value.trim(), token: $("cfgToken").value.trim() };
    schreibe(CFG_KEY, cfg);
    dlg.close();
    laden();
  });

  // Installieren-Button (Chrome/Edge/Android)
  let installEvent = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvent = e;
    $("install").style.display = "inline-block";
  });
  $("install").addEventListener("click", async () => {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice;
    installEvent = null;
    $("install").style.display = "none";
  });
  window.addEventListener("appinstalled", () => { $("install").style.display = "none"; });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && cfg.url && !laeuft) laden();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  render();
  if (cfg.url && cfg.token) laden(); else verbindungOeffnen();
})();
