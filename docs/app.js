// Wetter-App mit der Open-Meteo-API (kein API-Schlüssel nötig)

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WETTER_URL = "https://api.open-meteo.com/v1/forecast";

// WMO-Wettercodes -> Beschreibung + Symbol
const WETTERCODES = {
  0: ["Klar", "☀️"],
  1: ["Überwiegend klar", "🌤️"],
  2: ["Teilweise bewölkt", "⛅"],
  3: ["Bedeckt", "☁️"],
  45: ["Nebel", "🌫️"],
  48: ["Reifnebel", "🌫️"],
  51: ["Leichter Nieselregen", "🌦️"],
  53: ["Nieselregen", "🌦️"],
  55: ["Starker Nieselregen", "🌧️"],
  56: ["Gefrierender Nieselregen", "🌧️"],
  57: ["Starker gefrierender Nieselregen", "🌧️"],
  61: ["Leichter Regen", "🌦️"],
  63: ["Regen", "🌧️"],
  65: ["Starker Regen", "🌧️"],
  66: ["Gefrierender Regen", "🌧️"],
  67: ["Starker gefrierender Regen", "🌧️"],
  71: ["Leichter Schneefall", "🌨️"],
  73: ["Schneefall", "🌨️"],
  75: ["Starker Schneefall", "❄️"],
  77: ["Schneegriesel", "🌨️"],
  80: ["Leichte Regenschauer", "🌦️"],
  81: ["Regenschauer", "🌧️"],
  82: ["Heftige Regenschauer", "⛈️"],
  85: ["Leichte Schneeschauer", "🌨️"],
  86: ["Starke Schneeschauer", "❄️"],
  95: ["Gewitter", "⛈️"],
  96: ["Gewitter mit Hagel", "⛈️"],
  99: ["Schweres Gewitter mit Hagel", "⛈️"],
};

const $ = (id) => document.getElementById(id);

function wetterInfo(code) {
  return WETTERCODES[code] || ["Unbekannt", "❔"];
}

function zeigeStatus(text, fehler = false) {
  $("status").textContent = text;
  $("status").classList.toggle("fehler", fehler);
}

async function holeJson(url) {
  let antwort;
  try {
    antwort = await fetch(url);
  } catch {
    const fehler = new Error("Keine Verbindung. Bitte Internet prüfen.");
    fehler.offline = true;
    throw fehler;
  }
  if (!antwort.ok) throw new Error(`Serverfehler (${antwort.status})`);
  return antwort.json();
}

async function sucheOrt(name) {
  const url = `${GEO_URL}?name=${encodeURIComponent(name)}&count=1&language=de&format=json`;
  const daten = await holeJson(url);
  if (!daten.results || daten.results.length === 0) {
    throw new Error(`Kein Ort mit dem Namen „${name}“ gefunden.`);
  }
  const o = daten.results[0];
  const teile = [o.name, o.admin1, o.country].filter(Boolean);
  return { lat: o.latitude, lon: o.longitude, label: [...new Set(teile)].join(", ") };
}

async function holeWetter(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunset",
    timezone: "auto",
    forecast_days: "7",
  });
  return holeJson(`${WETTER_URL}?${params}`);
}

function runde(wert) {
  return Math.round(wert);
}

function zeigeWetter(label, daten) {
  const c = daten.current;
  const u = daten.current_units;
  const [text, symbol] = wetterInfo(c.weather_code);

  $("ort").textContent = label;
  $("symbol").textContent = symbol;
  $("temp").textContent = `${runde(c.temperature_2m)}°`;
  $("beschreibung").textContent = text;
  $("gefuehlt").textContent = `${runde(c.apparent_temperature)}°`;
  $("feuchte").textContent = `${c.relative_humidity_2m} %`;
  $("wind").textContent = `${runde(c.wind_speed_10m)} ${u.wind_speed_10m}`;
  $("niederschlag").textContent = `${c.precipitation} ${u.precipitation}`;
  fuelleVorhersage($("vorhersage"), daten.daily);
  // Ist gerade die Karte offen, bleibt das eigene Wetter ausgeblendet
  eigenesWetterZeigen($("weltkarte").hidden);

  Stempelkarte.wetter(label, daten); // für den Stempel von heute
  picoKommentar(daten);
}

// 7-Tage-Vorschau in einen Container zeichnen (eigener Ort und Orte auf der Karte)
function fuelleVorhersage(vorhersage, d) {
  vorhersage.innerHTML = "";
  d.time.forEach((datum, i) => {
    const tagName = i === 0
      ? "Heute"
      : new Date(datum + "T12:00").toLocaleDateString("de-DE", { weekday: "short" });
    const [beschr, icon] = wetterInfo(d.weather_code[i]);
    const el = document.createElement("div");
    el.className = "tag";
    el.title = beschr;
    el.innerHTML = `
      <div class="name">${tagName}</div>
      <div class="icon">${icon}</div>
      <div class="max">${runde(d.temperature_2m_max[i])}°</div>
      <div class="min">${runde(d.temperature_2m_min[i])}°</div>`;
    vorhersage.appendChild(el);
  });
}

function fehlerAnzeigen(e) {
  zeigeStatus(e.message || "Fehler beim Laden.", true);
  if (e.offline) {
    picoAblauf++; // geplante Sätze abbrechen
    Pico.sag(PICO.keineVerbindung[START.stimmung]);
    Pico.wetter("keineVerbindung");
  }
}

// Was gerade angezeigt wird (für Picos Sätze und das Standort-Angebot)
const aktuell = { ortName: "", vomStandort: false, lat: 52.52, lon: 13.405 };

async function ladeFuerOrt(name) {
  zeigeStatus("Lade Wetter …");
  try {
    const ort = await sucheOrt(name);
    const daten = await holeWetter(ort.lat, ort.lon);
    aktuell.ortName = ort.label.split(",")[0];
    aktuell.vomStandort = false;
    aktuell.lat = ort.lat;
    aktuell.lon = ort.lon;
    zeigeWetter(ort.label, daten);
    zeigeStatus("");
    localStorage.setItem("letzteStadt", name);
  } catch (e) {
    fehlerAnzeigen(e);
  }
}

async function ladeFuerKoordinaten(lat, lon) {
  zeigeStatus("Lade Wetter …");
  try {
    const daten = await holeWetter(lat, lon);
    aktuell.ortName = "deinem Standort";
    aktuell.vomStandort = true;
    aktuell.lat = lat;
    aktuell.lon = lon;
    zeigeWetter("Mein Standort", daten);
    zeigeStatus("");
  } catch (e) {
    fehlerAnzeigen(e);
  }
}

$("suche").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("stadt").value.trim();
  if (!name) return;
  zurueckZumEigenenWetter();
  ladeFuerOrt(name);
});

// Standort abfragen. Bei Ablehnung reagiert Pico in seiner Stimmung.
function holeStandort() {
  zurueckZumEigenenWetter();
  if (!navigator.geolocation) {
    zeigeStatus("Dein Browser unterstützt keine Standortabfrage.", true);
    return;
  }
  zeigeStatus("Ermittle Standort …");
  navigator.geolocation.getCurrentPosition(
    (pos) => ladeFuerKoordinaten(pos.coords.latitude, pos.coords.longitude),
    () => {
      zeigeStatus("");
      picoAblauf++;
      Pico.sag(PICO.standortAbgelehnt[START.stimmung], {
        knoepfe: [{ text: PICO.knoepfe.reise, aktion: oeffneWeltkarte }],
      });
    }
  );
}

$("standort").addEventListener("click", holeStandort);

// ============================================================
//  Start: Farbe, Claim und Picos Stimmung einmal auslosen.
//  Gilt für Intro UND App, damit es keinen Stilbruch gibt.
// ============================================================
const FARBTHEMEN = [
  { bg: "#ffcc33", fg: "#1e1e3f", schatten: "#ffffff", karte: "rgba(255,255,255,.45)", karte2: "rgba(255,255,255,.55)" },
  { bg: "#ff6b6b", fg: "#ffffff", schatten: "#1e1e3f", karte: "rgba(255,255,255,.18)", karte2: "rgba(255,255,255,.22)" },
  { bg: "#4ecdc4", fg: "#1e1e3f", schatten: "#ffffff", karte: "rgba(255,255,255,.45)", karte2: "rgba(255,255,255,.55)" },
  { bg: "#7b5cff", fg: "#ffffff", schatten: "#1e1e3f", karte: "rgba(255,255,255,.18)", karte2: "rgba(255,255,255,.22)" },
  { bg: "#ff9f1c", fg: "#1e1e3f", schatten: "#ffffff", karte: "rgba(255,255,255,.45)", karte2: "rgba(255,255,255,.55)" },
];

// Zufall ohne Wiederholung: Jede Liste wird wie ein Kartenstapel gemischt
// und Karte für Karte gezogen (gespeichert im Gerät). Erst wenn alle dran
// waren, wird neu gemischt – und nie kommt dasselbe zweimal hintereinander.
// So gibt es bei jedem Start ein neues Szenario (Stimmung -> Welt, Claim, Farbe).
function zufallNeu(name, liste) {
  const schluessel = `stapel_${name}`;
  let s = null;
  try { s = JSON.parse(localStorage.getItem(schluessel)); } catch { /* neu mischen */ }
  if (!s || s.anzahl !== liste.length) s = { anzahl: liste.length, rest: [], letzte: -1 };
  if (!s.rest.length) {
    const neu = liste.map((_, i) => i);
    for (let i = neu.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [neu[i], neu[j]] = [neu[j], neu[i]];
    }
    // nicht mit der zuletzt gezogenen Karte anfangen
    if (neu.length > 1 && neu[neu.length - 1] === s.letzte) [neu[0], neu[neu.length - 1]] = [neu[neu.length - 1], neu[0]];
    s.rest = neu;
  }
  const i = s.rest.pop();
  s.letzte = i;
  try { localStorage.setItem(schluessel, JSON.stringify(s)); } catch { /* dann eben ohne Gedächtnis */ }
  return liste[i];
}

const START = {
  farbe: zufallNeu("farbe", FARBTHEMEN),
  claim: zufallNeu("claim", PICO.claims),
  stimmung: zufallNeu("stimmung", PICO.stimmungen), // geheim – nur das Outfit verrät sie
};

function setzeFarbthema(f) {
  const r = document.documentElement.style;
  r.setProperty("--thema-bg", f.bg);
  r.setProperty("--thema-fg", f.fg);
  r.setProperty("--thema-schatten", f.schatten);
  r.setProperty("--thema-karte", f.karte);
  r.setProperty("--thema-karte2", f.karte2);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", f.bg);
}

setzeFarbthema(START.farbe);
$("app-titel").textContent = PICO.app.name;
$("app-claim").textContent = START.claim;

// Pico zeichnen und begrüßen lassen
Pico.erstelle($("pico"), START.stimmung);
Pico.andenken(Reisepass.andenkenListe()); // Andenken aus früheren Reisen
Pico.sag(PICO.begruessung[START.stimmung]);

// Wird erfüllt, sobald das Intro verschwunden ist
let introFertigMelden;
const introFertig = new Promise((ok) => (introFertigMelden = ok));
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------- Picos Ablauf auf der Startseite ----------
// Pico kommentiert das Wetter und lockt im selben Atemzug:
// „Du willst bestimmt woanders das Wetter abchecken …“ (je nach Stimmung).
// Beim ersten Mal steht in der Sprechblase nebenbei ein Standort-Knopf.
// Bei Unwetter kein Lockruf (Sicherheit geht vor).
// Jede neue Suche startet den Ablauf neu; picoAblauf bricht alte Schritte ab.
let picoAblauf = 0;
let standortAngeboten = false;
let letztesHeimwetter = { temp: 15, nass: false }; // für Picos Auswahl der Orte auf der Karte

function picoSagMitLockruf(text, lage) {
  if (PICO.unwetter[lage]) {
    Pico.sag(text);
    return;
  }
  const art = lage === "sonne" ? "schoen" : "schlecht";
  if (art === "schlecht") Pico.ereignis("schlechtesWetter", 3000); // packt den Koffer
  const knoepfe = [{ text: PICO.knoepfe.reise, aktion: oeffneWeltkarte }];
  if (!standortAngeboten && !aktuell.vomStandort && navigator.geolocation) {
    standortAngeboten = true;
    knoepfe.push({ text: PICO.knoepfe.standort, neben: true, aktion: () => { picoAblauf++; holeStandort(); } });
  }
  Pico.sag(text, { dann: PICO.reiseLockruf[art][START.stimmung], knoepfe });
}

// Solange die Karte offen ist, zählt nur das Wetter der Orte dort:
// die eigene Wetterkarte und 7-Tage-Vorschau sind so lange ausgeblendet.
function eigenesWetterZeigen(zeigen) {
  const geladen = $("ort").textContent !== "";
  $("aktuell").hidden = !(zeigen && geladen);
  $("vorhersage").hidden = !(zeigen && geladen);
}

// Karte zu, eigenes Wetter wieder da (Schließen-Knopf, neue Suche, Standort)
function zurueckZumEigenenWetter() {
  Weltkarte.schliesse();
  eigenesWetterZeigen(true);
}

// welt: selbst ausgesuchte Welt (weltwahl.js); ohne Angabe wird ausgelost
async function oeffneWeltkarte(welt) {
  if (typeof welt !== "string") welt = null; // Klick-Ereignis
  const nr = ++picoAblauf;
  eigenesWetterZeigen(false);
  Pico.sag(PICO.reiseUeberleitung[START.stimmung]);
  const { weltKey } = await Weltkarte.oeffne({
    stimmung: START.stimmung,
    welt,
    heim: { ...letztesHeimwetter, lat: aktuell.lat, lon: aktuell.lon, name: aktuell.ortName },
  });
  await warte(1800);
  if (nr === picoAblauf) Pico.sag(picoText(PICO.lockruf[START.stimmung], { welt: REISEWELTEN[weltKey].name }));
}

$("ueberrasch-knopf").addEventListener("click", oeffneWeltkarte);
$("reisepass-knopf").addEventListener("click", () => Reisepass.oeffne());
$("weltkarte").querySelector(".wk-pass").addEventListener("click", () => Reisepass.oeffne($("weltkarte").dataset.welt));

$("weltkarte").querySelector(".wk-zu").addEventListener("click", () => {
  zurueckZumEigenenWetter();
  $("pico").scrollIntoView({ behavior: "smooth", block: "center" });
});

// Picos Kommentar zum Wetter beim Nutzer
let ersterKommentar = true;
async function picoKommentar(daten) {
  const nr = ++picoAblauf;
  const c = daten.current;
  const temp = Math.round(c.temperature_2m);
  const lage = picoWetterlage(c.weather_code, c.temperature_2m, c.wind_speed_10m);
  letztesHeimwetter = { temp: c.temperature_2m, nass: c.weather_code >= 51 };
  const text = PICO.unwetter[lage]
    ? PICO.unwetter[lage] // Unwetter: immer sachlich
    : picoText(PICO.zuhause[lage][START.stimmung], { temp });
  const anim = picoAnimation({
    code: c.weather_code,
    temp: c.temperature_2m,
    wind: c.wind_speed_10m,
    istTag: c.is_day,
    sonnenuntergang: daten.daily.sunset ? new Date(daten.daily.sunset[0]) : null,
    jetzt: new Date(c.time), // gleiche Ortszeit wie sunset
  });

  if (ersterKommentar) {
    // Erst Intro abwarten, dann Begrüßung kurz stehen lassen
    ersterKommentar = false;
    await introFertig;
    await warte(2500);
  } else {
    Pico.ereignis("wetterwechsel", 1400);
  }
  if (nr !== picoAblauf) return;
  Pico.wetter(anim);
  picoSagMitLockruf(text, lage);
}

// ---------- Startbildschirm ----------
function zeigeIntro() {
  const intro = $("intro");
  if (!intro) {
    introFertigMelden();
    return;
  }
  const titel = PICO.app.name;
  const claim = START.claim;

  // Titel Buchstabe für Buchstabe aufbauen; Wörter bleiben zusammen
  const titelEl = $("intro-titel");
  titelEl.style.fontSize = `min(6.5rem, ${Math.floor(120 / Math.max(...titel.split(" ").map((w) => w.length)))}vw)`;
  let nr = 0;
  titel.split(" ").forEach((wort, i) => {
    if (i > 0) titelEl.append(" ");
    const w = document.createElement("span");
    w.style.whiteSpace = "nowrap";
    for (const z of wort) {
      const b = document.createElement("span");
      b.className = "b";
      b.textContent = z;
      b.style.animationDelay = `${nr++ * 0.06}s`;
      w.appendChild(b);
    }
    titelEl.appendChild(w);
  });
  titelEl.setAttribute("aria-label", titel);

  const claimEl = $("intro-claim");
  claimEl.textContent = claim;

  // Pico nur als Schatten – sein Outfit (= Stimmung) bleibt bis zur Startseite geheim
  Pico.silhouette($("intro-pico"));

  // Ablauf hängt an den Animationen selbst (nicht an festen Zeiten):
  // So bleibt alles im Takt, auch wenn der Browser Animationen
  // pausiert, z. B. in einem Hintergrund-Tab.
  // 1. Letzter Buchstabe gelandet -> Claim knallt rein
  // 2. Claim gelandet -> 2 Sekunden stehen lassen -> ausblenden
  let timer = null;
  let geschlossen = false;
  const buchstaben = titelEl.querySelectorAll(".b");
  const letzter = buchstaben[buchstaben.length - 1];
  const keineBewegung = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function claimRein() {
    claimEl.classList.add("los");
    intro.classList.add("wackeln");
    if (keineBewegung) timer = setTimeout(schliessen, 2000);
  }
  claimEl.addEventListener("animationend", () => {
    timer = setTimeout(schliessen, 2000);
  }, { once: true });

  if (keineBewegung || !letzter) claimRein();
  else letzter.addEventListener("animationend", claimRein, { once: true });

  function schliessen() {
    if (geschlossen) return;
    geschlossen = true;
    clearTimeout(timer);
    intro.classList.add("weg");
    setTimeout(() => {
      intro.remove();
      Pico.enthuelle();
      introFertigMelden();
    }, 600);
  }
  intro.addEventListener("click", schliessen, { once: true });
}

zeigeIntro();

// Service Worker registrieren (macht die App installierbar und offline nutzbar).
// Funktioniert nur über http(s), nicht beim direkten Öffnen der Datei.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch((e) =>
    console.warn("Service Worker konnte nicht registriert werden:", e)
  );
}

// Beim Start die zuletzt gesuchte Stadt laden (oder Berlin)
const start = localStorage.getItem("letzteStadt") || "Berlin";
$("stadt").value = start;
ladeFuerOrt(start);
