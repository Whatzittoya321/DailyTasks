(function () {
  "use strict";

  const STORAGE_KEY = "wochenliste:v1";
  const $ = (id) => document.getElementById(id);

  function laden() {
    try {
      const roh = localStorage.getItem(STORAGE_KEY);
      if (roh) {
        const s = JSON.parse(roh);
        if (s && Array.isArray(s.tasks)) return s;
      }
    } catch (e) { /* defekte Daten ignorieren */ }
    return { weekKey: null, tasks: [] };
  }

  let state = laden();

  function speichern() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* voll/gesperrt */ }
  }

  const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function pruefeWochenwechsel() {
    if (Woche.wochenwechsel(state, new Date())) speichern();
    render();
  }

  function render() {
    const montag = Woche.montagVon(new Date());
    const h = Woche.ueberschriften(montag);
    const liste = $("liste");
    liste.textContent = "";

    const kopf = document.createElement("div");
    kopf.className = "row head";
    kopf.innerHTML = `
      <div>Vorherige Woche<span class="sub"></span></div>
      <div class="aktuell">Aktuelle Woche<span class="sub"></span></div>
      <div>Aufgabe</div><div></div>`;
    kopf.children[0].querySelector(".sub").textContent = h.vorherige;
    kopf.children[1].querySelector(".sub").textContent = h.aktuelle;
    liste.appendChild(kopf);

    if (!state.tasks.length) {
      const leer = document.createElement("div");
      leer.className = "empty";
      leer.textContent = "Noch keine Aufgaben. Unten die erste hinzufügen.";
      liste.appendChild(leer);
      return;
    }

    for (const t of state.tasks) {
      const zeile = document.createElement("div");
      zeile.className = "row";

      const prev = checkbox(t.prev, (v) => { t.prev = v; speichern(); });
      const cur = checkbox(t.cur, (v) => { t.cur = v; speichern(); render(); });

      const name = document.createElement("div");
      name.className = "name" + (t.cur ? " done" : "");
      name.textContent = t.name;
      name.title = "Doppelklick zum Umbenennen";
      name.addEventListener("dblclick", () => {
        const neu = prompt("Aufgabe umbenennen:", t.name);
        if (neu && neu.trim()) { t.name = neu.trim(); speichern(); render(); }
      });

      const del = document.createElement("button");
      del.className = "icon";
      del.type = "button";
      del.textContent = "✕";
      del.setAttribute("aria-label", `„${t.name}“ löschen`);
      del.addEventListener("click", () => {
        if (confirm(`„${t.name}“ löschen?`)) {
          state.tasks = state.tasks.filter((x) => x.id !== t.id);
          speichern(); render();
        }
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

  $("neu").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("neuName").value.trim();
    if (!name) return;
    state.tasks.push({ id: neueId(), name, prev: false, cur: false });
    $("neuName").value = "";
    speichern(); render();
  });

  $("testen").addEventListener("click", () => {
    if (!confirm("Wochenwechsel jetzt erzwingen? Aktuelle Woche wird zur vorherigen, Häkchen werden zurückgesetzt.")) return;
    Woche.wochenwechselErzwingen(state, new Date());
    speichern(); render();
  });

  $("export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `wochenliste-${Woche.schluessel(new Date())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $("import").addEventListener("click", () => $("datei").click());
  $("datei").addEventListener("change", async (e) => {
    const datei = e.target.files[0];
    e.target.value = "";
    if (!datei) return;
    try {
      const s = JSON.parse(await datei.text());
      if (!s || !Array.isArray(s.tasks)) throw new Error("Format");
      if (!confirm("Aktuelle Daten durch die Sicherung ersetzen?")) return;
      state = {
        weekKey: typeof s.weekKey === "string" ? s.weekKey : null,
        tasks: s.tasks.map((t) => ({
          id: t.id || neueId(),
          name: String(t.name || "").slice(0, 300),
          prev: !!t.prev,
          cur: !!t.cur,
        })).filter((t) => t.name),
      };
      speichern(); pruefeWochenwechsel();
    } catch (err) {
      alert("Die Datei konnte nicht gelesen werden.");
    }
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

  // Wochenwechsel beim Start und wenn die App wieder in den Vordergrund kommt
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") pruefeWochenwechsel();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) { state = laden(); render(); }
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  pruefeWochenwechsel();
})();
