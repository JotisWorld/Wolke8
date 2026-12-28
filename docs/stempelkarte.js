// ============================================================
//  Stempelkarte: das kleine Wettertagebuch von Wolke 8 (Idee: Tea)
//  - Jeden Tag darf das Kind EINMAL selbst stempeln.
//  - Der Stempel zeigt das Wetter von diesem Tag.
//  - 10 Stempel = Karte voll = eine kleine Überraschung, dann kommt eine neue Karte.
//  - Verpasste Tage sind nicht schlimm, es geht nichts verloren.
//  Alles bleibt nur auf diesem Gerät. Kein Name, keine Anmeldung.
// ============================================================

// PROBE = true zeigt unten Knöpfe zum Ausprobieren ("nächster Tag").
// Bevor Kinder die App bekommen: auf false stellen!
const PROBE = true;

const Stempelkarte = (() => {
  const FELDER = 10;
  const SPEICHER = "wolke8_stempelkarte";
  const FARBEN = ["#ffcc33", "#ff6b6b", "#4ecdc4", "#7b5cff", "#ff9f1c"];
  const PREISE = [
    { bild: "🌈", name: "Regenbogen-Medaille" },
    { bild: "☂️", name: "Zauberschirm" },
    { bild: "🌟", name: "Glücksstern" },
    { bild: "👑", name: "Wolkenkrone" },
    { bild: "🎈", name: "Wetterballon" },
  ];
  const dlg = document.getElementById("stempelkarte");
  let wetterHeute = null;   // { art, temp, ort }
  let frisch = -1;          // Feld, das gerade gestempelt wurde (für das Hüpfen)
  let ton = null;

  // ---------- Speichern ----------
  let d = { karte: [], fertig: [], probeTage: 0 };
  try { d = { ...d, ...JSON.parse(localStorage.getItem(SPEICHER)) }; } catch { /* neue Karte */ }
  const merke = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(d)); } catch { /* ohne Gedächtnis */ } };

  function heute() {
    const t = new Date();
    if (PROBE) t.setDate(t.getDate() + d.probeTage);
    const z = (n) => String(n).padStart(2, "0");
    return `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`;
  }
  const datum = (s, lang) => new Date(s + "T12:00").toLocaleDateString("de-DE",
    lang ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "numeric" });
  const schonGestempelt = () => [...d.karte, ...d.fertig.flatMap((k) => k.stempel)].some((s) => s.tag === heute());

  // ---------- Wetter -> Stempel ----------
  const NAMEN = { sonne: "Sonne", heiter: "Sonne und Wolken", wolke: "Wolken", nebel: "Nebel", regen: "Regen", schnee: "Schnee", gewitter: "Gewitter" };
  function wetterArt(code) {
    if (code <= 1) return "sonne";
    if (code === 2) return "heiter";
    if (code === 3) return "wolke";
    if (code <= 48) return "nebel";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "schnee";
    if (code >= 95) return "gewitter";
    return "regen";
  }

  // Alle Stempel sind selbst gezeichnet, mit Gesicht und roten Bäckchen
  const gesicht = (x, y) => `<circle cx="${x - 9}" cy="${y}" r="3" fill="#1e1e3f"/><circle cx="${x + 9}" cy="${y}" r="3" fill="#1e1e3f"/>
    <path d="M${x - 5} ${y + 6}q5 6 10 0" fill="none" stroke="#1e1e3f" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="${x - 16}" cy="${y + 6}" r="3.6" fill="#ff8fa3"/><circle cx="${x + 16}" cy="${y + 6}" r="3.6" fill="#ff8fa3"/>`;
  const wolke = (y, farbe) => `<path d="M26 ${y + 20}a14 14 0 0 1 1-28 20 20 0 0 1 37-7 16 16 0 0 1 11 35z" fill="${farbe}" stroke="#1e1e3f" stroke-width="3" stroke-linejoin="round"/>`;
  const strahlen = (x, y, r) => Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5; const p = (l) => `${(x + Math.cos(a) * l).toFixed(1)} ${(y + Math.sin(a) * l).toFixed(1)}`;
    return `<path d="M${p(r + 5)}L${p(r + 13)}" stroke="#ff9f1c" stroke-width="5" stroke-linecap="round"/>`; }).join("");
  const tropfen = (x, y) => `<path d="M${x} ${y}q7 10 0 14q-7-4 0-14z" fill="#3aa0ff" stroke="#1e1e3f" stroke-width="1.8"/>`;
  const flocke = (x, y) => `<g stroke="#3aa0ff" stroke-width="3" stroke-linecap="round"><path d="M${x} ${y - 7}v14M${x - 6} ${y - 3.5}l12 7M${x + 6} ${y - 3.5}l-12 7"/></g>`;
  const BILDER = {
    sonne: () => strahlen(50, 50, 25) + `<circle cx="50" cy="50" r="25" fill="#ffd84d" stroke="#1e1e3f" stroke-width="3"/>` + gesicht(50, 47),
    heiter: () => strahlen(66, 34, 15) + `<circle cx="66" cy="34" r="16" fill="#ffd84d" stroke="#1e1e3f" stroke-width="3"/>` + wolke(56, "#fff") + gesicht(50, 57),
    wolke: () => wolke(50, "#dfe8f5") + gesicht(50, 51),
    nebel: () => wolke(38, "#e8ebf2") + gesicht(50, 39) + `<path d="M22 70h50M32 80h48" stroke="#9aa6bd" stroke-width="5" stroke-linecap="round"/>`,
    regen: () => wolke(38, "#bcd9ff") + gesicht(50, 39) + tropfen(32, 66) + tropfen(50, 72) + tropfen(68, 66),
    schnee: () => wolke(38, "#fff") + gesicht(50, 39) + flocke(32, 74) + flocke(50, 80) + flocke(68, 74),
    gewitter: () => wolke(36, "#b9b2e8") + gesicht(50, 37) + `<path d="M54 58l-14 17h10l-5 16 18-21H52l7-12z" fill="#ffd84d" stroke="#1e1e3f" stroke-width="2.5" stroke-linejoin="round"/>`,
  };
  const bild = (art) => `<svg viewBox="0 0 100 100" aria-hidden="true">${(BILDER[art] || BILDER.wolke)()}</svg>`;

  // ---------- Plopp ----------
  function plopp(hoehen = [420]) {
    try {
      ton = ton || new (window.AudioContext || window.webkitAudioContext)();
      ton.resume();
      hoehen.forEach((hz, i) => {
        const o = ton.createOscillator(), g = ton.createGain(), t = ton.currentTime + i * 0.13;
        o.type = "sine";
        o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * (hoehen.length > 1 ? 1.02 : 0.28), t + 0.12);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g).connect(ton.destination); o.start(t); o.stop(t + 0.18);
      });
    } catch { /* ohne Ton geht es auch */ }
  }

  // ---------- Zeichnen ----------
  function zeichne() {
    const voll = d.karte.length >= FELDER;
    const gestempelt = schonGestempelt();
    const darf = !voll && !gestempelt && wetterHeute;
    const letzter = d.karte[d.karte.length - 1];
    let satz;
    if (voll) satz = "Hurra, deine Karte ist voll!";
    else if (gestempelt) satz = letzter && letzter.tag === heute()
      ? `Gestempelt: ${NAMEN[letzter.art]}! Morgen darfst du wieder.` : "Für heute hast du schon gestempelt. Morgen geht es weiter!";
    else if (!wetterHeute) satz = "Ich schaue noch, wie das Wetter ist …";
    else satz = `Heute in ${wetterHeute.ort}: ${NAMEN[wetterHeute.art]}, ${wetterHeute.temp}°. Drück deinen Stempel auf das Feld!`;

    const felder = Array.from({ length: FELDER }, (_, i) => {
      const s = d.karte[i];
      const farbe = FARBEN[i % FARBEN.length];
      if (s) return `<li class="sk-feld voll${i === frisch ? " frisch" : ""}" style="--f:${farbe};--dreh:${[-5, 4, -3, 6, -6][i % 5]}deg"
        title="${datum(s.tag, true)}" aria-label="${datum(s.tag, true)}: ${NAMEN[s.art]}, ${s.temp} Grad"><span class="sk-stempel">${bild(s.art)}</span><small>${datum(s.tag)} · ${s.temp}°</small></li>`;
      if (darf && i === d.karte.length) return `<li class="sk-feld dran" style="--f:${farbe}"><button type="button" class="sk-druecken" aria-label="Hier stempeln">Hier!</button></li>`;
      return `<li class="sk-feld" style="--f:${farbe}" aria-label="Feld ${i + 1}, noch frei"><b>${i + 1}</b></li>`;
    }).join("");

    const preis = PREISE[d.fertig.length % PREISE.length];
    dlg.innerHTML = `
      <div class="sk-kopf"><h2>Meine Stempelkarte</h2><button type="button" class="sk-zu" aria-label="Stempelkarte schließen">✕</button></div>
      <p class="sk-satz" role="status"></p>
      <ol class="sk-karte">${felder}</ol>
      ${voll ? `<div class="sk-preis"><span>${preis.bild}</span><p>Du hast gewonnen:<br><strong>${preis.name}</strong></p><button type="button" class="sk-neu">Neue Karte anfangen</button></div>` : ""}
      ${d.fertig.length ? `<div class="sk-regal"><h3>Meine Schätze</h3><ul>${d.fertig.map((k, i) => `<li title="${PREISE[i % PREISE.length].name}">${PREISE[i % PREISE.length].bild}</li>`).join("")}</ul></div>` : ""}
      ${PROBE ? `<div class="sk-probe"><span>Nur zum Ausprobieren:</span><button type="button" data-p="tag">Nächster Tag</button><button type="button" data-p="leer">Alles leeren</button></div>` : ""}`;
    dlg.querySelector(".sk-satz").textContent = satz;   // Ortsname nur als Text einsetzen
    dlg.querySelector(".sk-zu").onclick = () => dlg.close();
    const knopf = dlg.querySelector(".sk-druecken");
    if (knopf) knopf.onclick = stempeln;
    const neu = dlg.querySelector(".sk-neu");
    if (neu) neu.onclick = () => { d.fertig.push({ stempel: d.karte }); d.karte = []; frisch = -1; merke(); zeichne(); };
    dlg.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => probe(b.dataset.p)));
    knopfPunkt();
  }

  function stempeln() {
    if (!wetterHeute || schonGestempelt() || d.karte.length >= FELDER) return;
    d.karte.push({ tag: heute(), ...wetterHeute });
    frisch = d.karte.length - 1;
    merke();
    plopp();
    zeichne();
    dlg.querySelector(".sk-zu").focus({ preventScroll: true });
    if (d.karte.length === FELDER) setTimeout(() => { plopp([523, 659, 784, 1047]); konfetti(); dlg.querySelector(".sk-preis")?.scrollIntoView({ behavior: "smooth", block: "center" }); }, 700);
  }

  function konfetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 40; i++) {
      const k = document.createElement("i");
      k.className = "sk-konfetti";
      k.style.cssText = `left:${Math.random() * 100}%;background:${FARBEN[i % 5]};animation-delay:${Math.random() * 0.8}s`;
      k.onanimationend = () => k.remove();
      dlg.append(k);
    }
  }

  // Nur zum Ausprobieren: so tun, als wäre ein Tag vergangen (mit wechselndem Wetter)
  function probe(was) {
    if (was === "leer") d = { karte: [], fertig: [], probeTage: 0 };
    else {
      d.probeTage++;
      const arten = Object.keys(NAMEN);
      const art = arten[d.probeTage % arten.length];
      wetterHeute = { art, temp: { schnee: -3, sonne: 24, heiter: 18, gewitter: 21 }[art] ?? 9, ort: wetterHeute?.ort || "Berlin" };
    }
    frisch = -1; merke(); zeichne();
  }

  // Kleiner Punkt am Knopf: Heute darf noch gestempelt werden
  function knopfPunkt() {
    document.getElementById("stempel-knopf").classList.toggle("wartet", !!wetterHeute && !schonGestempelt() && d.karte.length < FELDER);
  }

  // Wird von app.js aufgerufen, sobald das Wetter geladen ist
  function wetter(ort, daten) {
    wetterHeute = { art: wetterArt(daten.current.weather_code), temp: Math.round(daten.current.temperature_2m), ort: ort.split(",")[0].replace("Mein Standort", "deinem Ort") };
    if (dlg.open) zeichne(); else knopfPunkt();
  }
  function oeffne() { frisch = -1; zeichne(); if (!dlg.open) dlg.showModal(); }

  document.getElementById("stempel-knopf").addEventListener("click", oeffne);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  return { wetter, oeffne };
})();
