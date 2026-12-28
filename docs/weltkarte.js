// ============================================================
//  Weltkarte – Pico zeigt das Wetter an 5 anderen Orten
// ------------------------------------------------------------
//  Weltkarte.oeffne({ stimmung, heim: { temp } })  -> Karte zeigen
//  Weltkarte.schliesse()                           -> Karte weg
//
//  - Jede Reisewelt hat ihren eigenen Kartenstil (STILE).
//  - Pico wählt 5 Orte nach dem echten Wetter, passend zur Stimmung.
//  - Jedes Ziel: Markierung auf Land, Strich zum Namensschild.
//  - Antippen: Brennglas vergrößert den Ort und zeigt das Wetter.
//  Kartendaten: data/weltkarte.js (WELTKARTE), Orte: reisewelten.js
// ============================================================

const Weltkarte = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const { breite: B, hoehe: H } = WELTKARTE;

  const STILE = {
    maerchen: {
      titel: "Wo ist das Wetter gerade schöner?", font: "Fredoka", fs: 15,
      meer: "#bfe6ff", land: "#ffe9a8", rand: "#e0569b", randBreite: 2.2,
      tinte: "#a0216a", schild: "#ffffff", ecke: 11, marke: "stern", farbe: "#ff3d8b", deko: "wolken",
    },
    bunker: {
      titel: "> WETTERSCAN: 5 ORTE ERFASST", font: "VT323", fs: 19, gross: true,
      meer: "#06140a", land: "#0b2a14", rand: "#39ff6a", randBreite: 1,
      tinte: "#39ff6a", schild: "#06140a", ecke: 0, marke: "punkt", farbe: "#39ff6a", deko: "radar", gestrichelt: true,
    },
    geschichte: {
      titel: "Terra Cognita – Wetter anderswo", font: "IM Fell English", fs: 16,
      meer: "#e3cf9c", land: "#f6e8c3", rand: "#5b3a14", randBreite: 1.3,
      tinte: "#5b3a14", schild: "#fbf2dc", ecke: 2, marke: "x", farbe: "#a3241b", deko: "kompass",
    },
    extrem: {
      titel: "ACHTUNG: WETTER ANDERSWO", font: "Bungee", fs: 13, gross: true,
      meer: "#fff6d6", land: "#ffd23f", rand: "#151515", randBreite: 1.6,
      tinte: "#151515", schild: "#ffd23f", ecke: 0, marke: "dreieck", farbe: "#e8261e", deko: "warnstreifen",
    },
    kurios: {
      titel: "und wie isses woanders??", font: "Permanent Marker", fs: 15,
      meer: "url(#wk-linien)", land: "url(#wk-schraffur)", rand: "#2b59c3", randBreite: 2.4,
      tinte: "#2b59c3", schild: "#fffef6", ecke: 6, marke: "kringel", farbe: "#e8261e", deko: null,
      lupenMeer: "#fffdf5",
    },
    versteck: {
      titel: "GEHEIMAKTE – BITTE NICHT WEITERSAGEN", font: "Special Elite", fs: 14, gross: true,
      meer: "#d8c48f", land: "#eadcb2", rand: "#2a2a2a", randBreite: 1.1,
      tinte: "#1f1f1f", schild: "#f5ecd2", ecke: 0, marke: "fadenkreuz", farbe: "#c8102e", deko: "akte", gestrichelt: true,
    },
  };

  // ---------- Hilfen ----------
  function el(tag, attrs = {}, eltern) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
    if (eltern) eltern.appendChild(e);
    return e;
  }

  // Natural-Earth-Projektion, gleich wie beim Erzeugen von data/weltkarte.js
  function projiziere(lat, lon) {
    const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180;
    const p2 = p * p, p4 = p2 * p2;
    const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [WELTKARTE.k * x + WELTKARTE.cx, -WELTKARTE.k * y + WELTKARTE.cy];
  }

  // Liegt ein Kartenpunkt auf Land? (über die Landfläche als Path2D)
  let landPfad = null, pruefer = null;
  function aufLand(x, y) {
    if (!landPfad) {
      landPfad = new Path2D(WELTKARTE.pfad);
      pruefer = document.createElement("canvas").getContext("2d");
    }
    return pruefer.isPointInPath(landPfad, x, y);
  }

  // Punkt nie ins Wasser – außer Inseln und Verstecke
  function landPunkt(ort) {
    let [x, y] = projiziere(ort.lat, ort.lon);
    if (ort.art || aufLand(x, y)) return [x, y];
    for (let r = 1; r <= 20; r += 1) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 2 * Math.PI;
        const nx = x + r * Math.cos(a), ny = y + r * Math.sin(a);
        if (aufLand(nx, ny)) return [nx, ny];
      }
    }
    return [x, y];
  }

  // ---------- Wetter an allen Orten einer Welt (eine Anfrage) ----------
  const wetterSpeicher = {};
  async function holeZielwetter(weltKey, orte) {
    if (wetterSpeicher[weltKey]) return wetterSpeicher[weltKey];
    const params = new URLSearchParams({
      latitude: orte.map((o) => o.lat).join(","),
      longitude: orte.map((o) => o.lon).join(","),
      current: "temperature_2m,weather_code,wind_speed_10m,precipitation",
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      timezone: "auto",
      forecast_days: "7",
    });
    const antwort = await holeJson(`${WETTER_URL}?${params}`);
    const liste = Array.isArray(antwort) ? antwort : [antwort];
    const wetter = liste.map((d) => ({
      temp: d.current.temperature_2m,
      code: d.current.weather_code,
      wind: d.current.wind_speed_10m,
      regen: d.current.precipitation,
      tage: d.daily, // 7-Tage-Vorschau für die Ankunft
    }));
    wetterSpeicher[weltKey] = wetter;
    return wetter;
  }

  // ---------- Picos Auswahl: 5 Ziele nach echtem Wetter ----------
  const istNass = (w) => w.code >= 51;
  const istSonnig = (w) => w.code <= 2;
  const WERTUNG = {
    sachlich: (w) => w.temp, // die 5 wärmsten
    humorvoll: (w, heim) => Math.abs(w.temp - heim.temp) + (istNass(w) !== heim.nass ? 5 : 0), // verrücktester Unterschied
    sarkastisch: (w, heim) => (heim.temp < 15 ? -w.temp : w.temp), // das Gegenteil von dem, was du bräuchtest
    optimistisch: (w) => w.temp + (istSonnig(w) ? 10 : w.code === 3 ? 3 : 0) - (istNass(w) ? 8 : 0) - w.regen * 3,
    pessimistisch: (w) => -w.temp + w.regen * 5 + w.wind / 3 + (istNass(w) ? 10 : 0) + (w.code === 45 || w.code === 48 ? 5 : 0),
  };

  function waehleZiele(orte, wetter, stimmung, heim) {
    const mitWetter = orte.map((o, i) => ({ ...o, wetter: wetter ? wetter[i] : null }));
    if (!wetter) return mitAbstand(mitWetter.sort(() => Math.random() - 0.5));
    const wert = WERTUNG[stimmung] || WERTUNG.sachlich;
    return mitAbstand(mitWetter
      .map((o) => ({ o, w: wert(o.wetter, heim) }))
      .sort((a, b) => b.w - a.w)
      .map((x) => x.o));
  }

  // Die ersten 5 Ziele, die auf der Karte nicht aufeinander liegen
  // (sonst verdeckt z. B. in Deutschland eine Markierung die andere)
  function mitAbstand(sortiert) {
    const wahl = [], zuNah = [];
    for (const o of sortiert) {
      const [x, y] = projiziere(o.lat, o.lon);
      const frei = wahl.every((z) => { const [a, b] = projiziere(z.lat, z.lon); return Math.hypot(a - x, b - y) >= 8; });
      (frei ? wahl : zuNah).push(o);
    }
    return [...wahl, ...zuNah].slice(0, 5);
  }

  // ---------- Zeichnen ----------
  let bereich = null, svg = null, lupeG = null, stil = null;
  let routeG = null, fahrzeugG = null, titelEl = null;
  let schilderAbY = 44; // unter dem Titelblock beginnen die Namensschilder
  let aktWelt = "", aktStimmung = "", heimPunkt = [340, 200];
  let reiseLaeuft = false, ueberspringen = false, reiseStart = 0;
  let alleOrte = [], aktZiele = [], zielPunkte = new Map(); // für die Liste aller Orte

  function marke(g, x, y, s = 1) {
    const c = stil.farbe;
    switch (stil.marke) {
      case "stern": {
        const pkt = [];
        for (let i = 0; i < 10; i++) {
          const r = (i % 2 ? 4.5 : 11) * s, a = (i / 10) * 2 * Math.PI - Math.PI / 2;
          pkt.push(`${x + r * Math.cos(a)},${y + r * Math.sin(a)}`);
        }
        el("polygon", { points: pkt.join(" "), fill: c, stroke: "#fff", "stroke-width": 1.5 }, g);
        break;
      }
      case "punkt":
        el("circle", { cx: x, cy: y, r: 4 * s, fill: c }, g);
        el("circle", { cx: x, cy: y, r: 9 * s, fill: "none", stroke: c, class: "wk-blinken" }, g);
        break;
      case "dreieck":
        el("polygon", { points: `${x},${y - 11 * s} ${x + 10 * s},${y + 7 * s} ${x - 10 * s},${y + 7 * s}`, fill: c, stroke: "#151515", "stroke-width": 1.5 }, g);
        el("text", { x, y: y + 5 * s, "text-anchor": "middle", fill: "#fff", style: `font:${10 * s}px Bungee` }, g).textContent = "!";
        break;
      case "kringel":
        el("ellipse", { cx: x, cy: y, rx: 9 * s, ry: 7 * s, fill: "none", stroke: c, "stroke-width": 2.5, transform: `rotate(-15 ${x} ${y})` }, g);
        break;
      case "fadenkreuz":
        el("circle", { cx: x, cy: y, r: 8 * s, fill: "none", stroke: c, "stroke-width": 2 }, g);
        el("path", { d: `M${x - 12 * s},${y}H${x + 12 * s}M${x},${y - 12 * s}V${y + 12 * s}`, stroke: c, "stroke-width": 1.5 }, g);
        break;
      default:
        el("path", { d: `M${x - 6 * s},${y - 6 * s}L${x + 6 * s},${y + 6 * s}M${x + 6 * s},${y - 6 * s}L${x - 6 * s},${y + 6 * s}`, stroke: c, "stroke-width": 3.5 * s, "stroke-linecap": "round" }, g);
    }
  }

  function deko(unten, oben) {
    const t = stil.tinte;
    if (stil.deko === "radar") {
      [60, 120, 180, 240].forEach((r) => el("circle", { cx: 340, cy: 250, r, fill: "none", stroke: t, opacity: 0.25 }, unten));
      el("path", { d: "M0,250H680M340,40V460", stroke: t, opacity: 0.25 }, unten);
      el("path", { d: "M340,250L760,250A420,420 0 0 1 708.6,451.4Z", fill: t, opacity: 0.13, class: "wk-radar" }, oben);
    }
    if (stil.deko === "kompass") {
      const k = el("g", { transform: "translate(70,380)" }, oben);
      [0, 45, 90, 135].forEach((a, i) =>
        el("path", { d: `M0,${i % 2 ? -22 : -36}L5,0L0,${i % 2 ? 22 : 36}L-5,0Z`, transform: `rotate(${a})`, fill: i % 2 ? "#f6e8c3" : t, stroke: t }, k));
      el("text", { y: -42, "text-anchor": "middle", fill: t, style: "font:15px 'IM Fell English'" }, k).textContent = "N";
    }
    if (stil.deko === "warnstreifen") {
      el("rect", { width: B, height: 10, fill: "url(#wk-warn)" }, oben);
      el("rect", { y: H - 10, width: B, height: 10, fill: "url(#wk-warn)" }, oben);
    }
    if (stil.deko === "akte") {
      const s = el("g", { transform: "translate(560,405) rotate(-12)", opacity: 0.8 }, oben);
      el("rect", { x: -92, y: -20, width: 184, height: 40, fill: "none", stroke: "#c8102e", "stroke-width": 3 }, s);
      el("text", { y: 8, "text-anchor": "middle", fill: "#c8102e", style: "font:22px 'Special Elite'" }, s).textContent = "STRENG GEHEIM";
    }
    if (stil.deko === "wolken") {
      [[120, 370], [470, 410], [610, 90]].forEach(([x, y]) => {
        const c = el("g", { transform: `translate(${x},${y})`, opacity: 0.9 }, unten);
        [[0, 0, 22], [18, -6, 16], [-18, -4, 14]].forEach(([a, b, r]) => el("circle", { cx: a, cy: b, r, fill: "#fff" }, c));
      });
    }
  }

  // Schilder platzieren: Für jedes Ziel werden Plätze rund um die Markierung
  // ausprobiert (nah zuerst). Genommen wird der erste Platz, der kein anderes
  // Schild und keine Markierung verdeckt und auf der Karte bleibt.
  function ordneSchilder(ziele, hoehe) {
    const rand = 10, oben = schilderAbY, unten = H - 6;
    const kandidaten = [];
    for (let ring = 1; ring <= 6; ring++) {
      for (const dy of [-(ring + 0.6) * hoehe, ring * hoehe * 0.9]) {
        for (const verschub of [0, -0.45, 0.45, -0.9, 0.9]) kandidaten.push({ dy, verschub });
      }
    }
    const belegt = [];
    const ueberlappt = (r) =>
      belegt.some((b) => r.x < b.x + b.w + 6 && r.x + r.w + 6 > b.x && r.y < b.y + b.h + 6 && r.y + r.h + 6 > b.y) ||
      ziele.some((z) => z.x > r.x - rand && z.x < r.x + r.w + rand && z.y > r.y - rand && z.y < r.y + r.h + rand);
    // Wer weit oben liegt, bekommt zuerst seinen Platz
    const reihenfolge = ziele.map((z, i) => i).sort((i, j) => ziele[i].y - ziele[j].y);
    const ergebnis = [];
    for (const i of reihenfolge) {
      const z = ziele[i];
      let wahl = null;
      for (const k of kandidaten) {
        const r = { x: z.x - z.w / 2 + k.verschub * z.w, y: z.y + k.dy, w: z.w, h: hoehe };
        r.x = Math.max(6, Math.min(B - 6 - r.w, r.x));
        if (r.y < oben || r.y + r.h > unten) continue;
        if (!ueberlappt(r)) { wahl = r; break; }
      }
      if (!wahl) wahl = { x: Math.max(6, Math.min(B - 6 - z.w, z.x - z.w / 2)), y: Math.max(oben, z.y - 2 * hoehe), w: z.w, h: hoehe };
      belegt.push(wahl);
      ergebnis[i] = { ...z, lx: wahl.x, ly: wahl.y };
    }
    return ergebnis;
  }

  // Auf kleinen Bildschirmen Schrift größer, damit sie lesbar bleibt
  function schriftFaktor() {
    const w = svg.getBoundingClientRect().width || B;
    return Math.min(1.6, Math.max(1, (B / w) * 0.75));
  }

  function zeichne(weltKey, ziele) {
    stil = STILE[weltKey];
    svg.innerHTML = `
      <defs>
        <clipPath id="wk-linse"><circle r="80"/></clipPath>
        <pattern id="wk-schraffur" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="7" fill="#fffef6"/><line x1="0" y1="0" x2="0" y2="7" stroke="#2b59c3" stroke-width="1.4" opacity=".55"/></pattern>
        <pattern id="wk-warn" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#ffd23f"/><rect width="8" height="16" fill="#151515"/></pattern>
        <pattern id="wk-linien" width="20" height="22" patternUnits="userSpaceOnUse"><rect width="20" height="22" fill="#fffdf5"/><line x1="0" y1="21" x2="20" y2="21" stroke="#9cc3ea"/></pattern>
      </defs>`;
    svg.setAttribute("aria-label", `Weltkarte: ${ziele.map((z) => z.name).join(", ")}`);
    el("rect", { width: B, height: H, fill: stil.meer }, svg);
    const unten = el("g", {}, svg);
    el("path", {
      id: "wk-land", d: WELTKARTE.pfad, fill: stil.land, stroke: stil.rand,
      "stroke-width": stil.randBreite, "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke",
    }, svg);
    const oben = el("g", {}, svg);
    deko(unten, oben);

    const f = schriftFaktor();
    const fs = stil.fs * f, hoehe = 24 * f;
    // Titelblock: groß die Welt (damit klar ist, welche Karte das ist),
    // darunter klein der Untertitel – während der Reise steht dort das Ziel.
    const fk = Math.min(f, 1.25);
    const weltGroesse = (stil.fs + 8) * fk, unterGroesse = (stil.fs - 1) * fk;
    const weltY = weltGroesse + 4, unterY = weltY + unterGroesse + 5;
    schilderAbY = unterY + 10;
    const icon = typeof Reisepass !== "undefined" ? Reisepass.WELTEN[weltKey].icon + " " : "";
    const weltName = REISEWELTEN[weltKey].name;
    el("text", {
      x: B / 2, y: weltY, "text-anchor": "middle", fill: stil.tinte, class: "wk-weltname",
      style: `font:${weltGroesse}px '${stil.font}'`,
    }, oben).textContent = icon + (stil.gross ? weltName.toUpperCase() : weltName);
    titelEl = el("text", { x: B / 2, y: unterY, "text-anchor": "middle", fill: stil.tinte, opacity: 0.85, style: `font:${unterGroesse}px '${stil.font}'` }, oben);
    titelEl.textContent = stil.titel;

    // Schildbreiten messen
    const mess = el("text", { style: `font:${fs}px '${stil.font}'` }, svg);
    const punkte = ziele.map((z) => {
      const [x, y] = landPunkt(z);
      mess.textContent = z.name;
      return { ...z, x, y, w: mess.getComputedTextLength() + 16 * f };
    });
    mess.remove();

    // Alle übrigen Orte als kleine Punkte – auch sie lassen sich antippen
    const punkteG = el("g", {}, svg);
    for (const o of alleOrte) {
      if (ziele.some((z) => z.name === o.name)) continue;
      const [x, y] = landPunkt(o);
      const g = el("g", { class: "wk-punkt", "aria-hidden": "true" }, punkteG);
      el("title", {}, g).textContent = o.name;
      el("circle", { cx: x, cy: y, r: 8, fill: "transparent" }, g);
      el("circle", { cx: x, cy: y, r: 3.2, fill: stil.farbe, stroke: stil.schild, "stroke-width": 1 }, g);
      g.addEventListener("click", () => reiseZu(o.name));
    }

    const linien = el("g", {}, svg);
    routeG = el("g", {}, svg);
    const pins = el("g", {}, svg);
    fahrzeugG = el("g", {}, svg);
    lupeG = el("g", {}, svg);
    zielPunkte = new Map();
    ordneSchilder(punkte, hoehe).forEach((p, i) => {
      zielPunkte.set(p.name, p);
      const verz = `${0.15 + i * 0.16}s`;
      const cx = Math.max(p.lx, Math.min(p.lx + p.w, p.x));
      const cy = p.ly + hoehe / 2 < p.y ? p.ly + hoehe : p.ly;
      el("line", {
        x1: p.x, y1: p.y, x2: cx, y2: cy, stroke: stil.tinte, "stroke-width": 1.4,
        "stroke-dasharray": stil.gestrichelt ? "4 3" : null, class: "wk-rein", style: `animation-delay:${verz}`,
      }, linien);
      const g = el("g", { class: "wk-ziel wk-rein", style: `animation-delay:${verz}`, tabindex: 0, role: "button", "aria-label": p.name }, pins);
      if (p.art === "geheim") el("circle", { cx: p.x, cy: p.y, r: 15, fill: "none", stroke: stil.farbe, "stroke-dasharray": "3 2" }, g);
      marke(g, p.x, p.y);
      el("rect", { x: p.lx, y: p.ly, width: p.w, height: hoehe, rx: stil.ecke, fill: stil.schild, stroke: stil.tinte, "stroke-width": weltKey === "extrem" ? 2 : 1.2 }, g);
      el("text", { x: p.lx + 8 * f, y: p.ly + hoehe * 0.7, fill: stil.tinte, style: `font:${fs}px '${stil.font}'` }, g).textContent = p.name;
      const auswahl = () => reiseZu(p.name);
      g.addEventListener("click", auswahl);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); auswahl(); } });
    });
  }

  // ---------- Brennglas ----------
  function lupe(p) {
    lupeG.innerHTML = "";
    const R = 80, Z = 5;
    const gross = Math.min(schriftFaktor(), 1.4); // auf dem Handy größeres Glas
    const lx = p.x + (p.x < B / 2 ? 125 : -125) * gross;
    const ly = Math.max(R * gross + 10, Math.min(H - R * gross * 1.5, p.y));
    const g = el("g", { class: "wk-lupe" }, lupeG);
    g.style.transform = `translate(${p.x}px,${p.y}px) scale(.2)`;
    g.style.opacity = "0";

    el("line", { x1: R * 0.7, y1: R * 0.7, x2: R * 1.55, y2: R * 1.55, stroke: "#5a3a1a", "stroke-width": 16, "stroke-linecap": "round" }, g);
    const innen = el("g", { "clip-path": "url(#wk-linse)" }, g);
    el("circle", { r: R, fill: stil.lupenMeer || stil.meer }, innen);
    el("use", { href: "#wk-land", transform: `scale(${Z}) translate(${-p.x},${-p.y})` }, innen);
    marke(innen, 0, 0, 2);
    el("rect", { x: -R, y: R * 0.28, width: 2 * R, height: R * 0.75, fill: stil.schild, stroke: stil.tinte }, innen);
    const kurzName = p.name.split(" · ")[0];
    const nameGroesse = kurzName.length > 16 ? 11 : 13;
    const nameEl = el("text", { "text-anchor": "middle", y: R * 0.5, fill: stil.tinte, style: `font:${nameGroesse}px '${stil.font}'` }, innen);
    nameEl.textContent = kurzName;
    const nameBreite = nameEl.getComputedTextLength(); // lange Namen kleiner, damit das Glas sie nicht abschneidet
    if (nameBreite > 126) nameEl.setAttribute("style", `font:${(nameGroesse * 126 / nameBreite).toFixed(1)}px '${stil.font}'`);
    let wetterZeile = "Wetter gerade nicht erreichbar", lupenWetter = "?";
    if (p.wetter) {
      const [text, symbol] = wetterInfo(p.wetter.code);
      wetterZeile = `${symbol} ${Math.round(p.wetter.temp)}° · ${text}`;
      lupenWetter = `${symbol} ${Math.round(p.wetter.temp)}°`;
    }
    const tempEl = el("text", { "text-anchor": "middle", y: R * 0.82, fill: stil.tinte, style: `font:20px '${stil.font}'` }, innen);
    tempEl.textContent = lupenWetter;
    el("circle", { r: R, fill: "none", stroke: "#3b2a14", "stroke-width": 9 }, g);
    el("path", { d: `M${-R + 17},${-28}A${R - 17},${R - 17} 0 0 1 ${-28},${-R + 17}`, stroke: "#fff", "stroke-width": 6, fill: "none", opacity: 0.7, "stroke-linecap": "round" }, g);

    g.addEventListener("click", () => { if (!reiseLaeuft) lupeG.innerHTML = ""; });
    void g.getBoundingClientRect();
    requestAnimationFrame(() => {
      g.style.transform = `translate(${lx}px,${ly}px) scale(${gross})`;
      g.style.opacity = "1";
    });
    return { tempEl, lx, ly, R: R * gross, wetterZeile };
  }

  // ---------- Reise ----------
  const keineBewegung = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sanft = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  // Läuft über "dauer" ms und ruft schritt(0..1). Überspringen springt ans Ende.
  function animiere(dauer, schritt = () => {}) {
    return new Promise((fertig) => {
      if (ueberspringen || dauer <= 0) { schritt(1); fertig(); return; }
      const t0 = performance.now();
      const takt = (jetzt) => {
        if (ueberspringen) { schritt(1); fertig(); return; }
        const t = Math.min(1, (jetzt - t0) / dauer);
        schritt(t);
        if (t < 1) requestAnimationFrame(takt); else fertig();
      };
      requestAnimationFrame(takt);
    });
  }

  function setzeAusschnitt(x, y, w, h) {
    svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  }

  // Kamera: vom ganzen Bild auf einen Punkt zoomen (oder zurück)
  function kamera(punkt, faktor, dauer, rein) {
    const [px, py] = punkt;
    const w = B * faktor, h = H * faktor;
    const zx = Math.max(0, Math.min(B - w, px - w / 2)), zy = Math.max(0, Math.min(H - h, py - h / 2));
    return animiere(dauer, (t) => {
      const k = sanft(rein ? t : 1 - t);
      setzeAusschnitt(zx * k, zy * k, B + (w - B) * k, H + (h - H) * k);
    });
  }

  // Reiseweg als Bogen; Extremwetter im Zickzack, Kurios gekrakelt
  function reiseweg(von, nach, welt) {
    const [x1, y1] = von, [x2, y2] = nach;
    const dx = x2 - x1, dy = y2 - y1, laenge = Math.hypot(dx, dy) || 1;
    let nx = -dy / laenge, ny = dx / laenge;
    if (ny > 0) { nx = -nx; ny = -ny; } // Bogen nach oben
    const bogen = Math.min(120, laenge * 0.3);
    const kx = (x1 + x2) / 2 + nx * bogen, ky = (y1 + y2) / 2 + ny * bogen;
    const pkt = [];
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t;
      let x = u * u * x1 + 2 * u * t * kx + t * t * x2;
      let y = u * u * y1 + 2 * u * t * ky + t * t * y2;
      const tx = 2 * u * (kx - x1) + 2 * t * (x2 - kx), ty = 2 * u * (ky - y1) + 2 * t * (y2 - ky);
      const tl = Math.hypot(tx, ty) || 1, ox = -ty / tl, oy = tx / tl;
      const daempf = Math.sin(Math.PI * t); // am Anfang und Ende ruhig
      let versatz = 0;
      if (welt === "extrem") versatz = (Math.floor(i / 4) % 2 ? 6 : -6) * daempf;
      if (welt === "kurios") versatz = (3 * Math.sin(i * 0.7) + 2 * Math.sin(i * 1.9)) * daempf;
      x += ox * versatz; y += oy * versatz;
      pkt.push([x, y, Math.atan2(ty, tx)]);
    }
    return pkt;
  }

  const LINIEN = {
    maerchen: { stroke: "#ff3d8b", "stroke-width": 3.5, "stroke-dasharray": "0.1 7", "stroke-linecap": "round" },
    bunker: { stroke: "#39ff6a", "stroke-width": 2, opacity: 0.9 },
    geschichte: { stroke: "#a3241b", "stroke-width": 2.2, "stroke-dasharray": "7 5" },
    extrem: { stroke: "#e8261e", "stroke-width": 2.5, "stroke-linejoin": "bevel" },
    kurios: { stroke: "#2b59c3", "stroke-width": 2.6, "stroke-linecap": "round", "stroke-linejoin": "round" },
    versteck: { stroke: "#111111", "stroke-width": 7 }, // geschwärzt wie in einer Akte
  };

  // Pico in klein, fährt im Reisemittel mit
  function miniPico(g, x, y) {
    const m = el("g", { transform: `translate(${x},${y})` }, g);
    el("line", { x1: 0, y1: -5, x2: 0, y2: -10, stroke: "#5f5e5a", "stroke-width": 1.2 }, m);
    el("path", { d: "M-6,-9 Q0,-17 6,-9Z", fill: stil.farbe }, m);
    el("circle", { r: 5, fill: "#eef0f8", stroke: "#1e1e3f", "stroke-width": 1.2 }, m);
    el("circle", { cx: -1.8, cy: -0.5, r: 1, fill: "#1e1e3f" }, m);
    el("circle", { cx: 1.8, cy: -0.5, r: 1, fill: "#1e1e3f" }, m);
  }

  // Das Reisemittel jeder Welt. dreht: richtet sich nach der Flugrichtung aus
  function fahrzeug(welt, ziel) {
    const g = el("g", {}, fahrzeugG);
    const innen = el("g", {}, g);
    let dreht = false;
    if (welt === "maerchen") { // fliegender Teppich
      el("path", { d: "M-18,0 Q-9,-4 0,0 T18,0 L18,5 Q9,1 0,5 T-18,5Z", fill: "#c2185b", stroke: "#ffd54f", "stroke-width": 1.5 }, innen);
      [-14, -7, 0, 7, 14].forEach((x) => el("line", { x1: x, y1: 5, x2: x, y2: 9, stroke: "#ffd54f", "stroke-width": 1 }, innen));
      miniPico(innen, 0, -6);
    } else if (welt === "bunker") { // Rakete als Radarpunkt
      dreht = true;
      el("circle", { r: 12, fill: "none", stroke: "#39ff6a", class: "wk-blinken" }, innen);
      el("path", { d: "M-12,-4 L6,-4 Q14,0 6,4 L-12,4Z", fill: "#0b2a14", stroke: "#39ff6a", "stroke-width": 1.5 }, innen);
      el("path", { d: "M-12,-3 L-19,0 L-12,3Z", fill: "#ffb347" }, innen);
      el("circle", { cx: 0, r: 2.2, fill: "#39ff6a" }, innen);
    } else if (welt === "geschichte") { // Segelschiff
      el("path", { d: "M-16,0 L16,0 L10,7 L-10,7Z", fill: "#6b4a1e" }, innen);
      el("line", { x1: 0, y1: 0, x2: 0, y2: -22, stroke: "#3b2a14", "stroke-width": 1.5 }, innen);
      el("path", { d: "M1,-21 L1,-3 L14,-4Z", fill: "#fbf2dc", stroke: "#5b3a14" }, innen);
      el("path", { d: "M-1,-18 L-1,-4 L-11,-5Z", fill: "#fbf2dc", stroke: "#5b3a14" }, innen);
      miniPico(innen, -9, -5);
    } else if (welt === "extrem") { // Wetterballon
      el("circle", { cy: -22, r: 11, fill: "#e8261e", stroke: "#151515", "stroke-width": 1.5 }, innen);
      el("path", { d: "M-6,-13 L-4,-2 M6,-13 L4,-2", stroke: "#151515" }, innen);
      el("rect", { x: -6, y: -2, width: 12, height: 8, fill: "#ffd23f", stroke: "#151515" }, innen);
      miniPico(innen, 0, -5);
    } else if (welt === "kurios") { // Papierflieger
      dreht = true;
      el("path", { d: "M-14,-7 L16,0 L-14,7 L-8,0Z", fill: "#fffef6", stroke: "#2b59c3", "stroke-width": 1.5, "stroke-linejoin": "round" }, innen);
      el("path", { d: "M-8,0 L16,0", stroke: "#2b59c3" }, innen);
      miniPico(innen, -3, -9);
    } else { // Verstecke: Mini-U-Boot ins Wasser, sonst Agentenjet
      if (ziel.art === "geheim" || ziel.art === "insel") {
        el("ellipse", { rx: 16, ry: 6, fill: "#2a2a2a" }, innen);
        el("rect", { x: -4, y: -11, width: 8, height: 6, fill: "#2a2a2a" }, innen);
        el("path", { d: "M2,-11 L2,-16 L6,-16", stroke: "#2a2a2a", "stroke-width": 1.5, fill: "none" }, innen);
        el("circle", { cx: 7, r: 2, fill: "#d8c48f" }, innen);
      } else {
        dreht = true;
        el("path", { d: "M-16,-3 L10,-3 L18,0 L10,3 L-16,3Z", fill: "#2a2a2a" }, innen);
        el("path", { d: "M-2,-3 L-10,-13 L-5,-13 L5,-3Z M-2,3 L-10,13 L-5,13 L5,3Z", fill: "#444" }, innen);
        el("path", { d: "M-16,-2 L-22,0 L-16,2Z", fill: "#ff9f1c" }, innen);
      }
    }
    return { g, innen, dreht };
  }

  // Peilton für den Radar
  let audio = null;
  function peilton() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), v = audio.createGain();
      o.frequency.value = 880;
      v.gain.setValueAtTime(0.04, audio.currentTime);
      v.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.15);
      o.connect(v).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + 0.16);
    } catch { /* ohne Ton weiter */ }
  }

  function umbrechen(text, max) {
    const zeilen = [];
    let zeile = "";
    for (const wort of text.split(" ")) {
      if ((zeile + " " + wort).trim().length > max && zeile) { zeilen.push(zeile); zeile = wort; }
      else zeile = (zeile + " " + wort).trim();
    }
    if (zeile) zeilen.push(zeile);
    return zeilen;
  }

  // Stempel: echter Ort (Fantasieorte) oder verrückte Tatsache (echte Orte)
  function stempel(p, lupenInfo) {
    const f = Math.min(schriftFaktor(), 1.4);
    const kopf = p.fantasie ? "ECHTE WETTERDATEN AUS:" : "WUSSTEST DU?";
    const zeilen = umbrechen(p.fantasie ? p.echt : p.fakt || p.echt, p.fantasie ? 26 : 30);
    const fs = 13 * f, zh = fs * 1.3;
    const breite = Math.min(B - 20, Math.max(...[kopf, ...zeilen].map((z) => z.length)) * fs * 0.62 + 28);
    const hoehe = (zeilen.length + 1) * zh + 22;
    // neben das Brennglas – auf der Seite, wo Platz ist
    const rechts = lupenInfo.lx + lupenInfo.R + 12 + breite <= B - 6;
    const links = lupenInfo.lx - lupenInfo.R - 12 - breite >= 6;
    let cx, cy;
    if (rechts || links) {
      cx = rechts ? lupenInfo.lx + lupenInfo.R + 12 + breite / 2 : lupenInfo.lx - lupenInfo.R - 12 - breite / 2;
      cy = lupenInfo.ly - lupenInfo.R * 0.3;
    } else { // kein Platz daneben (Handy): über oder unter das Glas
      cx = B / 2;
      cy = lupenInfo.ly > H / 2 ? lupenInfo.ly - lupenInfo.R - hoehe / 2 - 8 : lupenInfo.ly + lupenInfo.R + hoehe / 2 + 8;
    }
    cx = Math.max(breite / 2 + 6, Math.min(B - breite / 2 - 6, cx));
    cy = Math.max(hoehe / 2 + 40, Math.min(H - hoehe / 2 - 6, cy));
    const aussen = el("g", { transform: `translate(${cx},${cy})` }, lupeG);
    const s = el("g", { class: "wk-stempel" }, aussen);
    el("rect", { x: -breite / 2, y: -hoehe / 2, width: breite, height: hoehe, rx: 5, fill: "rgba(255,255,255,.92)", stroke: "#c8102e", "stroke-width": 3 }, s);
    el("rect", { x: -breite / 2 + 4, y: -hoehe / 2 + 4, width: breite - 8, height: hoehe - 8, rx: 3, fill: "none", stroke: "#c8102e", "stroke-width": 1 }, s);
    const font = `font:${fs}px 'Special Elite', monospace`;
    el("text", { "text-anchor": "middle", y: -hoehe / 2 + 11 + zh * 0.8, fill: "#c8102e", style: font }, s).textContent = kopf;
    zeilen.forEach((z, i) => {
      el("text", { "text-anchor": "middle", y: -hoehe / 2 + 11 + zh * (i + 1.8), fill: "#7a0a1c", style: font }, s).textContent = z;
    });
    s.addEventListener("click", () => { if (!reiseLaeuft) lupeG.innerHTML = ""; });
  }

  // Picos Satz bei der Ankunft: eigener Figurensatz oder allgemeiner Satz
  function ankunftsSatz(p) {
    const kurz = p.name.split(" · ")[0];
    if (!p.wetter) return `${kurz}! Das Wetter hier bleibt heute ein Geheimnis.`;
    const w = p.wetter;
    const temp = Math.round(w.temp);
    const lage = picoWetterlage(w.code, w.temp, w.wind);
    const eigen = PICO.orte?.[p.name]?.saetze?.[lage]?.[aktStimmung];
    if (eigen) return picoText(eigen, { temp });
    const [text] = wetterInfo(w.code);
    return picoText(PICO.ankunftAllgemein[aktStimmung], { ort: kurz, temp, wetter: text.toLowerCase() });
  }

  // Ankunft: Stempel in den Reisepass, Picos Satz mit Knopf zum Pass
  // 7-Tage-Vorschau des Ziels unter der Karte
  function zeigeZielVorschau(p) {
    const box = bereich.querySelector(".wk-vorschau");
    if (!p?.wetter?.tage) { box.hidden = true; return; }
    box.querySelector(".wk-vorschau-titel").textContent = `📅 7 Tage in ${p.name.split(" · ")[0]}`;
    fuelleVorhersage(box.querySelector(".vorhersage"), p.wetter.tage);
    box.hidden = false;
  }

  // Neustart: Seite neu laden -> neue Stimmung, neuer Claim, neue Welt (Stempel bleiben)
  const neustartKnopf = { text: PICO.knoepfe.neustart, neben: true, aktion: () => location.reload() };

  function reisepassStempel(p) {
    const welt = aktWelt;
    zeigeZielVorschau(p);
    Reisepass.merke(welt, p.name, p.wetter);
    Pico.sag(ankunftsSatz(p), {
      knoepfe: [
        { text: PICO.reisepass.stempelAnsehen, neben: true, aktion: () => Reisepass.oeffne(welt, p.name) },
        neustartKnopf,
      ],
    });
  }

  // Welt gerade voll geworden? Dann Andenken anlegen und verkünden
  async function andenkenVerkuenden() {
    const welt = aktWelt, stimmung = aktStimmung;
    const neu = Reisepass.pruefeAndenken(welt);
    if (!neu) return;
    await new Promise((ok) => setTimeout(ok, 2600));
    Pico.andenken(Reisepass.andenkenListe(), welt);
    Pico.ereignis("wetterwechsel", 1200);
    const a = PICO.andenken[welt];
    Pico.sag(neu.alle ? PICO.alleAndenken[stimmung] : a.satz[stimmung], {
      hinweis: `🎁 ${a.name}`,
      knoepfe: [{ text: PICO.reisepass.stempelAnsehen, neben: true, aktion: () => Reisepass.oeffne(welt) }, neustartKnopf],
    });
  }

  async function reise(p) {
    if (reiseLaeuft) return;
    reiseLaeuft = true;
    ueberspringen = false;
    reiseStart = performance.now();
    lupeG.innerHTML = "";
    routeG.innerHTML = "";
    fahrzeugG.innerHTML = "";
    bereich.querySelector(".wk-vorschau").hidden = true;
    setzeAusschnitt(0, 0, B, H);

    const merker = `reise_${aktWelt}`;
    const lang = !localStorage.getItem(merker) && !keineBewegung();
    localStorage.setItem(merker, "1");
    if (keineBewegung()) ueberspringen = true;
    const kurz = p.name.split(" · ")[0];
    if (typeof Pico !== "undefined") Pico.sag(PICO.reiseStart[aktStimmung]);

    // Startpunkt: dein Ort
    const [hx, hy] = heimPunkt;
    el("circle", { cx: hx, cy: hy, r: 5, fill: "#fff", stroke: stil.tinte, "stroke-width": 2 }, routeG);
    el("text", { x: hx + 8, y: hy - 6, fill: stil.tinte, style: `font:12px '${stil.font}'` }, routeG).textContent = "Du";

    // 1. Nur beim ersten Mal: Kamera zoomt auf deinen Ort und wieder heraus
    if (lang) {
      await kamera(heimPunkt, 0.35, 1000, true);
      await animiere(600);
      await kamera(heimPunkt, 0.35, 900, false);
    }

    // 2. Reise: Linie wächst, Fahrzeug fährt mit, Zielname wird getippt
    const weg = reiseweg(heimPunkt, [p.x, p.y], aktWelt);
    const linie = el("path", { fill: "none", ...LINIEN[aktWelt] }, routeG);
    const fz = fahrzeug(aktWelt, p);
    const gross = Math.max(1.4, Math.min(schriftFaktor() * 1.3, 1.8));
    const zielText = `Ziel: ${kurz}`;
    let letzterTon = -1;
    await animiere(lang ? 4300 : 2800, (t) => {
      const k = sanft(t);
      const n = Math.max(1, Math.round(k * (weg.length - 1)));
      linie.setAttribute("d", "M" + weg.slice(0, n + 1).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L"));
      const [x, y, winkel] = weg[n];
      const links = Math.cos(winkel) < 0;
      let dreh = "";
      if (fz.dreht) dreh = ` rotate(${(winkel * 180) / Math.PI})`;
      else if (links) dreh = " scale(-1,1)";
      const wackel = aktWelt === "extrem" && t < 1 ? ` rotate(${Math.sin(t * 60) * 12})` : "";
      fz.g.setAttribute("transform", `translate(${x},${y}) scale(${gross})${dreh}${wackel}`);
      titelEl.textContent = zielText.slice(0, Math.ceil(t * zielText.length));
      if (aktWelt === "bunker" && !ueberspringen) {
        const takt = Math.floor(t * 5);
        if (takt !== letzterTon && t < 1) { letzterTon = takt; peilton(); }
      }
    });
    titelEl.textContent = zielText;
    fahrzeugG.innerHTML = "";

    // 3. Ankunft: Brennglas, Temperatur rattert, Picos Satz, Stempel
    const info = lupe(p);
    const ziel = p.wetter ? `${wetterInfo(p.wetter.code)[1]} ${Math.round(p.wetter.temp)}°` : "?";
    if (p.wetter) {
      await animiere(lang ? 1400 : 900, (t) => {
        info.tempEl.textContent = t < 1 ? `${Math.round(Math.random() * 75 - 30)}°` : ziel;
      });
    }
    info.tempEl.textContent = ziel;
    reisepassStempel(p);
    await animiere(lang ? 1600 : 1000);
    await document.fonts.load("16px 'Special Elite'").catch(() => {});
    stempel(p, info);
    reiseLaeuft = false;
    ueberspringen = false;
    andenkenVerkuenden();
  }

  // ---------- Liste aller Orte unter der Karte ----------
  function zeigeOrtsliste(weltKey) {
    const box = bereich.querySelector(".wk-orte");
    box.innerHTML = "<h3></h3><p></p><div></div>";
    box.querySelector("h3").textContent = `Alle ${alleOrte.length} Orte auf dieser Karte`;
    box.querySelector("p").textContent = "Klick auf einen Ort, dann reist Pico dorthin.";
    const liste = box.querySelector("div");
    for (const o of alleOrte) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.ort = o.name;
      b.textContent = o.name;
      if (o.wetter) {
        const w = document.createElement("span");
        w.textContent = `${wetterInfo(o.wetter.code)[1]} ${Math.round(o.wetter.temp)}°`;
        b.append(w);
      }
      b.onclick = () => reiseZu(o.name);
      liste.append(b);
    }
    box.hidden = false;
  }

  // Zu einem beliebigen Ort reisen. Ist er nicht unter den 5 Schildern,
  // bekommt er eins (dafür fällt das letzte weg).
  function reiseZu(name) {
    if (reiseLaeuft) return;
    if (!zielPunkte.has(name)) {
      const ort = alleOrte.find((o) => o.name === name);
      aktZiele = mitAbstand([ort, ...aktZiele]);
      zeichne(aktWelt, aktZiele);
    }
    bereich.querySelectorAll(".wk-orte button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.ort === name));
    svg.scrollIntoView({ behavior: keineBewegung() ? "auto" : "smooth", block: "center" });
    reise(zielPunkte.get(name));
  }

  // ---------- Öffnen / Schließen ----------
  async function oeffne({ stimmung, heim, welt: wunsch }) {
    bereich = document.getElementById("weltkarte");
    svg = bereich.querySelector("svg");
    const status = bereich.querySelector(".wk-status");
    bereich.hidden = false;
    bereich.querySelector(".wk-vorschau").hidden = true;
    bereich.querySelector(".wk-orte").hidden = true;
    svg.innerHTML = "";
    const weltKey = wunsch || reiseweltFuer(stimmung);
    const welt = REISEWELTEN[weltKey];
    bereich.dataset.welt = weltKey;
    status.textContent = `Pico prüft das Wetter an ${welt.orte.length} Orten …`;
    // Pico und Karte gemeinsam zeigen (Pico erzählt, was passiert)
    document.getElementById(wunsch ? "weltwahl" : "pico").scrollIntoView({ behavior: "smooth", block: "start" });

    let wetter = null;
    try {
      wetter = await holeZielwetter(weltKey, welt.orte);
    } catch (e) {
      console.warn("Zielwetter nicht erreichbar:", e);
    }
    const ziele = waehleZiele(welt.orte, wetter, stimmung, heim);
    aktWelt = weltKey;
    aktStimmung = stimmung;
    const heimLat = Math.max(-48, Math.min(78, heim.lat ?? 52.52));
    heimPunkt = projiziere(heimLat, heim.lon ?? 13.4);
    if (!svg.dataset.ueberspringen) {
      // Antippen während der Reise überspringt sie
      svg.dataset.ueberspringen = "1";
      svg.addEventListener("click", () => {
        if (reiseLaeuft && performance.now() - reiseStart > 150) ueberspringen = true;
      });
    }
    await document.fonts.load(`16px '${STILE[weltKey].font}'`).catch(() => {});
    alleOrte = welt.orte.map((o, i) => ({ ...o, wetter: wetter ? wetter[i] : null }));
    aktZiele = ziele;
    zeichne(weltKey, ziele);
    zeigeOrtsliste(weltKey);
    status.textContent = wetter ? "" : "Wetter gerade nicht erreichbar – Pico hat geraten.";
    return { weltKey, ziele };
  }

  function schliesse() {
    if (!bereich) return;
    ueberspringen = true;
    bereich.hidden = true;
    svg.innerHTML = "";
  }

  return { oeffne, schliesse, unterwegs: () => reiseLaeuft };
})();
