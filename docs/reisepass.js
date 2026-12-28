// ============================================================
//  Reisepass
//  Der Knopf dazu erscheint erst nach dem ersten entdeckten Ort.
// ------------------------------------------------------------
//  Reisepass.oeffne(welt?, ortName?)  -> Pass zeigen (optional Seite + frischer Stempel)
//  Reisepass.merke(welt, ort, wetter) -> Besuch speichern
//  Reisepass.pruefeAndenken(welt)     -> neu verdientes Andenken? { welt, alle } oder null
//  Reisepass.andenkenListe()          -> Welten, deren Andenken Pico trägt
//
//  - Eine Doppelseite pro Welt (links: Fortschritt + Andenken, rechts: Stempel).
//  - Jeder Stempel im Stil seiner Welt, mit Datum und dem Wetter an dem Tag.
//  - Welt voll -> Andenken (Texte: PICO.andenken in gonzo-dialoge.js).
//  Gespeichert im Gerät: localStorage "reisepass" (Besuche),
//  "andenkenGemeldet" (welche Andenken Pico schon verkündet hat).
// ============================================================

const Reisepass = (() => {
  const WELTEN = {
    maerchen:   { icon: "🧚", font: "Fredoka",          farbe: "#d63384", papier: "#fff3f8", form: "rund" },
    bunker:     { icon: "☢️", font: "VT323",            farbe: "#39ff6a", papier: "#0b1f10", form: "eckig", dunkel: true },
    geschichte: { icon: "🏛️", font: "IM Fell English",  farbe: "#a3241b", papier: "#f6e8c3", form: "oval" },
    extrem:     { icon: "🌪️", font: "Bungee",           farbe: "#d9201a", papier: "#fff3c4", form: "warn" },
    kurios:     { icon: "🤪", font: "Permanent Marker", farbe: "#2b59c3", papier: "#fffef6", form: "krakel" },
    versteck:   { icon: "🕵️", font: "Special Elite",    farbe: "#c8102e", papier: "#eadcb2", form: "akte" },
  };
  const SEITEN = ["uebersicht", ...Object.keys(WELTEN)];

  // ---------- Daten ----------
  function lies(schluessel) {
    try { return JSON.parse(localStorage.getItem(schluessel) || "[]"); } catch { return []; }
  }

  function merke(welt, ort, wetter) {
    try {
      const pass = lies("reisepass");
      const heute = new Date().toISOString().slice(0, 10);
      if (!pass.some((b) => b.name === ort && b.datum === heute)) {
        pass.push({ welt, name: ort, datum: heute, temp: wetter ? Math.round(wetter.temp) : null, code: wetter?.code ?? null });
        localStorage.setItem("reisepass", JSON.stringify(pass));
      }
    } catch { /* Reisepass ist nicht lebenswichtig */ }
    knoepfeZeigen();
  }

  // Pass-Knöpfe (data-pass-knopf) erst zeigen, wenn es mindestens einen Stempel gibt
  function knoepfeZeigen() {
    const da = lies("reisepass").length > 0;
    document.querySelectorAll("[data-pass-knopf]").forEach((k) => { k.hidden = !da; });
  }
  knoepfeZeigen();

  // Name -> { anzahl, letzter Besuch }
  function stand(welt) {
    const s = new Map();
    for (const b of lies("reisepass")) {
      if (b.welt !== welt || !REISEWELTEN[welt].orte.some((o) => o.name === b.name)) continue;
      const alt = s.get(b.name);
      s.set(b.name, { anzahl: (alt?.anzahl || 0) + 1, letzter: !alt || b.datum >= alt.letzter.datum ? b : alt.letzter });
    }
    return s;
  }

  const istVoll = (welt) => {
    const s = stand(welt);
    return REISEWELTEN[welt].orte.every((o) => s.has(o.name));
  };

  const andenkenListe = () => Object.keys(WELTEN).filter(istVoll);

  function pruefeAndenken(welt) {
    if (!istVoll(welt)) return null;
    const gemeldet = lies("andenkenGemeldet");
    if (gemeldet.includes(welt)) return null;
    gemeldet.push(welt);
    try { localStorage.setItem("andenkenGemeldet", JSON.stringify(gemeldet)); } catch { /* egal */ }
    return { welt, alle: andenkenListe().length === Object.keys(WELTEN).length };
  }

  // ---------- Hilfen ----------
  function h(tag, attrs = {}, ...kinder) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "style" && typeof v === "object") Object.assign(e.style, v);
      else if (k.startsWith("--")) e.style.setProperty(k, v);
      else if (k === "onclick") e.addEventListener("click", v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kinder.flat()) if (k != null) e.append(k);
    return e;
  }
  const datum = (iso) => { const [j, m, t] = iso.split("-"); return `${t}.${m}.${j.slice(2)}`; };
  const kurz = (name) => name.split(" · ")[0];
  const symbol = (code) => (code == null || typeof wetterInfo !== "function" ? "" : wetterInfo(code)[1]);
  // gleiche Schräglage bei jedem Öffnen
  function schraeg(text) {
    let n = 0;
    for (const z of text) n = (n * 31 + z.charCodeAt(0)) % 997;
    return (n % 17) - 8;
  }

  // ---------- Anzeige ----------
  let dlg = null, seite = 0, frisch = null;

  function baue() {
    dlg = document.getElementById("reisepass");
    dlg.replaceChildren(
      h("div", { class: "rp-kopf" },
        h("h2", {}, "📘 " + PICO.reisepass.titel),
        h("button", { type: "button", class: "rp-zu", "aria-label": "Reisepass schließen", onclick: () => dlg.close() }, "✕")),
      h("nav", { class: "rp-reiter", "aria-label": "Seiten" }),
      h("div", { class: "rp-buch" }),
      h("div", { class: "rp-fuss" },
        h("button", { type: "button", class: "rp-blaettern", "aria-label": "Vorige Seite", onclick: () => blaettern(-1) }, "◀"),
        h("span", { class: "rp-seitenzahl" }),
        h("button", { type: "button", class: "rp-blaettern", "aria-label": "Nächste Seite", onclick: () => blaettern(1) }, "▶")),
    );
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") blaettern(1);
      if (e.key === "ArrowLeft") blaettern(-1);
    });
    // Klick auf den abgedunkelten Hintergrund schließt
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  function blaettern(schritt) {
    seite = (seite + schritt + SEITEN.length) % SEITEN.length;
    frisch = null;
    zeichne();
  }

  function zeichne() {
    const reiter = dlg.querySelector(".rp-reiter");
    reiter.replaceChildren(...SEITEN.map((key, i) => {
      const text = key === "uebersicht"
        ? "Pass"
        : `${WELTEN[key].icon} ${stand(key).size}/${REISEWELTEN[key].orte.length}`;
      return h("button", {
        type: "button", class: "rp-reiter-knopf", "aria-current": i === seite ? "page" : null,
        title: key === "uebersicht" ? "Übersicht" : REISEWELTEN[key].name,
        onclick: () => { seite = i; frisch = null; zeichne(); },
      }, text);
    }));
    const key = SEITEN[seite];
    const buch = dlg.querySelector(".rp-buch");
    buch.dataset.welt = key;
    buch.replaceChildren(...(key === "uebersicht" ? uebersicht() : weltSeiten(key)));
    dlg.querySelector(".rp-seitenzahl").textContent = `Seite ${seite + 1} von ${SEITEN.length}`;
  }

  // Doppelseite 0: Passbild, Zahlen, alle Andenken
  function uebersicht() {
    const alle = lies("reisepass");
    const orteGesamt = Object.keys(WELTEN).reduce((n, k) => n + REISEWELTEN[k].orte.length, 0);
    const besucht = Object.keys(WELTEN).reduce((n, k) => n + stand(k).size, 0);
    const getragen = andenkenListe();

    const bild = h("div", { class: "rp-passbild" });
    const figur = document.querySelector("#pico .pico-figur");
    if (figur) {
      const kopie = figur.cloneNode(true);
      kopie.classList.remove("enthuellen");
      kopie.dataset.anim = "";
      kopie.querySelectorAll(".gz-a-neu").forEach((g) => g.classList.remove("gz-a-neu"));
      bild.append(kopie);
    }

    const links = h("section", { class: "rp-seite rp-links" },
      bild,
      h("dl", { class: "rp-daten" },
        h("dt", {}, "Inhaber"), h("dd", {}, "Pico"),
        h("dt", {}, "Begleitung"), h("dd", {}, "du"),
        h("dt", {}, "Stempel"), h("dd", {}, `${besucht} von ${orteGesamt} Orten`),
        h("dt", {}, "Reisen"), h("dd", {}, String(alle.length)),
        h("dt", {}, "Welten voll"), h("dd", {}, `${getragen.length} von 6`)),
      alle.length ? null : h("p", { class: "rp-hinweis" }, PICO.reisepass.leer));

    const rechts = h("section", { class: "rp-seite rp-rechts" },
      h("h3", {}, "Andenken"),
      h("ul", { class: "rp-andenken-liste" }, ...Object.keys(WELTEN).map((k) => andenkenZeile(k, getragen.includes(k)))));
    return [links, rechts];
  }

  function andenkenZeile(welt, hat) {
    const a = PICO.andenken[welt];
    const fehlt = REISEWELTEN[welt].orte.length - stand(welt).size;
    return h("li", { class: hat ? "rp-hat" : "rp-gesperrt" },
      h("span", { class: "rp-andenken-icon", "aria-hidden": "true" }, hat ? "🎁" : "🔒"),
      h("span", {},
        h("strong", {}, `${WELTEN[welt].icon} ${REISEWELTEN[welt].name}: `),
        hat ? `${a.name} – trägt Pico ${a.wo}` : `noch ${fehlt} ${fehlt === 1 ? "Ort" : "Orte"}`));
  }

  // Doppelseite pro Welt
  function weltSeiten(welt) {
    const w = WELTEN[welt];
    const orte = REISEWELTEN[welt].orte;
    const s = stand(welt);
    const hat = istVoll(welt);
    const a = PICO.andenken[welt];
    const detail = h("p", { class: "rp-detail", "aria-live": "polite" }, "Tipp einen Stempel an.");

    const links = h("section", { class: "rp-seite rp-links" },
      h("div", { class: "rp-weltkopf" },
        h("span", { class: "rp-weltsymbol", "aria-hidden": "true" }, w.icon),
        h("h3", { style: { fontFamily: `'${w.font}', sans-serif` } }, REISEWELTEN[welt].name)),
      h("div", { class: "rp-balken", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": orte.length, "aria-valuenow": s.size },
        h("span", { style: { width: `${(100 * s.size) / orte.length}%` } })),
      h("p", { class: "rp-zahl" }, `${s.size} von ${orte.length} Stempeln`),
      h("div", { class: "rp-andenken " + (hat ? "rp-hat" : "rp-gesperrt") },
        h("span", { class: "rp-andenken-icon", "aria-hidden": "true" }, hat ? "🎁" : "🔒"),
        hat
          ? h("span", {}, h("strong", {}, a.name), h("br"), `Pico trägt es ${a.wo}.`)
          : h("span", {}, h("strong", {}, "Andenken: ???"), h("br"), "Sammle alle Stempel dieser Welt.")),
      detail);

    const raster = h("div", { class: "rp-raster" }, ...orte.map((o) => {
      const b = s.get(o.name);
      if (!b) return h("div", { class: "rp-stempel rp-leer", title: "noch nicht besucht" }, h("span", { class: "rp-name" }, kurz(o.name)), h("span", { class: "rp-frage" }, "?"));
      const l = b.letzter;
      const wetter = l.temp == null ? "Wetter ?" : `${symbol(l.code)} ${l.temp}°`;
      return h("button", {
        type: "button",
        class: `rp-stempel rp-form-${w.form}` + (frisch === o.name ? " rp-frisch" : ""),
        "--dreh": `${schraeg(o.name)}deg`,
        style: { fontFamily: `'${w.font}', sans-serif` },
        "aria-label": `${kurz(o.name)}, ${datum(l.datum)}, ${wetter}`,
        onclick: () => {
          const info = o.fantasie ? `Echte Wetterdaten aus: ${o.echt}.` : (o.fakt || o.echt);
          const mal = b.anzahl > 1 ? ` · ${b.anzahl}× besucht` : "";
          detail.textContent = `${kurz(o.name)} – ${info} (zuletzt ${datum(l.datum)}, ${wetter}${mal})`;
        },
      },
      h("span", { class: "rp-name" }, kurz(o.name)),
      h("span", { class: "rp-datum" }, datum(l.datum)),
      h("span", { class: "rp-wetter" }, wetter),
      b.anzahl > 1 ? h("span", { class: "rp-mal" }, `×${b.anzahl}`) : null);
    }));

    const rechts = h("section", { class: "rp-seite rp-rechts" }, raster);
    return [links, rechts];
  }

  function oeffne(welt, ortName) {
    if (!dlg) baue();
    seite = welt ? Math.max(0, SEITEN.indexOf(welt)) : 0;
    frisch = ortName || null;
    zeichne();
    if (!dlg.open) dlg.showModal();
    dlg.querySelector(".rp-frisch")?.scrollIntoView({ block: "nearest" });
  }

  return { oeffne, merke, pruefeAndenken, andenkenListe, WELTEN };
})();
