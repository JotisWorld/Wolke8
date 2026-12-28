// ============================================================
//  Pico – die Figur
// ------------------------------------------------------------
//  Pico.erstelle(container, stimmung)  -> Pico zeichnen
//  Pico.silhouette(container)          -> dunkler Umriss fürs Intro
//  Pico.enthuelle()                    -> Outfit aus dem Schatten aufdecken
//  Pico.sag(text, {knoepfe, hinweis})  -> Sprechblase füllen
//  Pico.wetter(name)                   -> dauerhafte Wetter-Animation
//  Pico.ereignis(name, dauerMs)        -> einmalige Animation
//  Pico.andenken(liste, neu)           -> Andenken aus dem Reisepass tragen
//
//  Das Outfit hängt an data-stimmung, die Animation an data-anim.
//  Was wann sichtbar ist, steht in style.css (Abschnitt "Pico").
// ============================================================

const Pico = (() => {
  // Lorbeerkranz: Blätter auf einem Bogen über dem Kopf
  function lorbeer() {
    let s = "";
    for (let i = 0; i <= 12; i++) {
      const w = Math.PI * (1.1 + (0.8 * i) / 12);
      const x = 55 + 37 * Math.cos(w), y = 47 + 12 * Math.sin(w);
      const grad = (w * 180) / Math.PI + 90 + (i % 2 ? 35 : -35);
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.6" ry="5.5" fill="${i % 2 ? "#639922" : "#97C459"}" transform="rotate(${grad.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    return s;
  }

  const SVG = `
<svg viewBox="25 -30 150 195" role="img" aria-label="Pico">
  <!-- Hintergrund-Effekte -->
  <g class="gz-ov gz-ov-sonnenuntergang">
    <rect class="gz-malen" x="0" y="-30" width="200" height="22" fill="#EF9F27"/>
    <rect class="gz-malen" style="animation-delay:.8s" x="0" y="-8" width="200" height="22" fill="#D4537E"/>
    <rect class="gz-malen" style="animation-delay:1.6s" x="0" y="14" width="200" height="22" fill="#7F77DD"/>
    <circle cx="170" cy="40" r="14" fill="#FAC775"/>
  </g>
  <g class="gz-ov gz-ov-vollmond">
    <circle cx="165" cy="0" r="18" fill="#FAEEDA"/><circle cx="160" cy="-4" r="3" fill="#D3D1C7"/><circle cx="170" cy="6" r="2" fill="#D3D1C7"/>
  </g>
  <g class="gz-ov gz-ov-gewitter">
    <polygon class="gz-blitz" points="150,-28 136,6 148,6 138,36 166,-4 152,-4 162,-28" fill="#FAC775"/>
  </g>
  <g class="gz-ov gz-ov-hitze">
    <circle cx="172" cy="-6" r="16" fill="#EF9F27"/>
  </g>

  <g class="gz-koerper"><g transform="translate(45 0)">
    <!-- Pessimist: eigene kleine Regenwolke -->
    <g class="gz-o gz-o-pessimistisch">
      <g fill="#888780"><ellipse cx="45" cy="-8" rx="14" ry="9"/><ellipse cx="62" cy="-11" rx="16" ry="11"/><ellipse cx="75" cy="-6" rx="11" ry="8"/></g>
      <g stroke="#185FA5" stroke-width="2" stroke-linecap="round"><line class="gz-tropf" x1="48" y1="2" x2="47" y2="7"/><line class="gz-tropf" style="animation-delay:.33s" x1="60" y1="2" x2="59" y2="7"/><line class="gz-tropf" style="animation-delay:.66s" x1="72" y1="2" x2="71" y2="7"/></g>
    </g>

    <!-- Schirm-Antenne (Farbe je Outfit) -->
    <g class="gz-schirm">
      <g class="gz-o gz-o-sachlich"><path d="M33 28 Q55 2 77 28 Z" fill="#B4B2A9" stroke="#5F5E5A" stroke-width="1.5"/></g>
      <g class="gz-o gz-o-humorvoll"><path d="M33 28 Q36 14 44 9 L55 28Z" fill="#E24B4A"/><path d="M44 9 Q55 3 55 3 L55 28Z" fill="#EF9F27"/><path d="M55 3 Q66 5 66 9 L55 28Z" fill="#639922"/><path d="M66 9 Q74 14 77 28 L55 28Z" fill="#378ADD"/></g>
      <g class="gz-o gz-o-sarkastisch"><path d="M33 28 Q55 2 77 28 Z" fill="#2C2C2A"/></g>
      <g class="gz-o gz-o-optimistisch"><path d="M33 28 Q55 2 77 28 Z" fill="#FAC775" stroke="#BA7517" stroke-width="1.5"/><g transform="translate(55 6)"><circle r="3" cy="-4" fill="#ED93B1"/><circle r="3" cx="4" fill="#ED93B1"/><circle r="3" cy="4" fill="#ED93B1"/><circle r="3" cx="-4" fill="#ED93B1"/><circle r="2.2" fill="#EF9F27"/></g></g>
      <g class="gz-o gz-o-pessimistisch"><path d="M33 28 Q55 2 77 28 L70 24 L66 28 L60 22 L54 28 Z" fill="#444441"/></g>
      <g class="gz-ov gz-ov-wetterwechsel">
        <path class="gz-flacker" d="M33 28 Q55 2 77 28 Z" fill="#2C2C2A"/>
        <path class="gz-flacker" style="animation-delay:.3s" d="M33 28 Q55 2 77 28 Z" fill="#FAC775"/>
        <path class="gz-flacker" style="animation-delay:.6s" d="M33 28 Q55 2 77 28 Z" fill="#B4B2A9"/>
        <path class="gz-flacker" style="animation-delay:.9s" d="M33 28 Q55 2 77 28 Z" fill="#378ADD"/>
      </g>
      <line x1="55" y1="28" x2="55" y2="40" stroke="#5F5E5A" stroke-width="2.5"/>
    </g>

    <!-- Werwolf-Ohren -->
    <g class="gz-ov gz-ov-vollmond">
      <polygon points="24,50 30,26 42,44" fill="#5F5E5A"/><polygon points="86,50 80,26 68,44" fill="#5F5E5A"/>
      <polygon points="28,46 31,33 37,43" fill="#ED93B1"/><polygon points="82,46 79,33 73,43" fill="#ED93B1"/>
    </g>

    <!-- Kopf und Gesicht -->
    <rect x="18" y="40" width="74" height="56" rx="26" fill="#E6F1FB" stroke="#185FA5" stroke-width="2"/>
    <rect x="28" y="50" width="54" height="36" rx="16" fill="#042C53"/>
    <ellipse class="gz-auge" cx="44" cy="66" rx="5.5" ry="7" fill="#85B7EB"/>
    <ellipse class="gz-auge" cx="66" cy="66" rx="5.5" ry="7" fill="#85B7EB"/>
    <circle cx="46" cy="63" r="1.8" fill="#fff"/><circle cx="68" cy="63" r="1.8" fill="#fff"/>
    <path d="M49 78 Q55 82 61 78" stroke="#85B7EB" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="80" r="4.5" fill="#ED93B1"/><circle cx="86" cy="80" r="4.5" fill="#ED93B1"/>

    <g class="gz-ov gz-ov-vollmond">
      <ellipse cx="44" cy="66" rx="5.5" ry="7" fill="#FAC775"/><ellipse cx="66" cy="66" rx="5.5" ry="7" fill="#FAC775"/>
      <ellipse cx="44" cy="66" rx="1.5" ry="5" fill="#412402"/><ellipse cx="66" cy="66" rx="1.5" ry="5" fill="#412402"/>
      <path d="M50 79 L52 83 L54 79 M56 79 L58 83 L60 79" fill="#fff"/>
    </g>
    <g class="gz-ov gz-ov-keineVerbindung">
      <rect x="28" y="50" width="54" height="36" rx="16" fill="#042C53"/>
      <text x="55" y="76" text-anchor="middle" font-size="24" font-weight="700" fill="#F09595">?</text>
    </g>
    <g class="gz-ov gz-ov-frost">
      <polygon class="gz-zapfen" points="51,86 59,86 55,104" fill="#B5D4F4" stroke="#378ADD" stroke-width="1"/>
      <rect x="18" y="40" width="74" height="10" rx="5" fill="#fff" opacity=".8"/>
    </g>

    <!-- Körper, Arme, Rad -->
    <ellipse cx="55" cy="114" rx="26" ry="20" fill="#E6F1FB" stroke="#185FA5" stroke-width="2"/>
    <ellipse cx="25" cy="110" rx="6" ry="9" fill="#85B7EB"/>
    <ellipse class="gz-ov gz-ov-keineVerbindung gz-klopf" cx="85" cy="110" rx="6" ry="9" fill="#85B7EB"/>
    <ellipse cx="85" cy="110" rx="6" ry="9" fill="#85B7EB"/>
    <circle cx="55" cy="139" r="9" fill="#444441"/>

    <!-- Outfit-Zubehör -->
    <g class="gz-o gz-o-sachlich">
      <g fill="none" stroke="#F1EFE8" stroke-width="2"><rect x="36" y="58" width="16" height="15" rx="2"/><rect x="58" y="58" width="16" height="15" rx="2"/><line x1="52" y1="64" x2="58" y2="64"/></g>
      <path d="M51 96 L59 96 L57 102 L60 122 L55 128 L50 122 L53 102 Z" fill="#0C447C"/>
      <rect x="82" y="100" width="18" height="22" rx="2" fill="#BA7517"/><rect x="85" y="104" width="12" height="16" fill="#fff"/>
    </g>
    <g class="gz-o gz-o-humorvoll">
      <circle cx="55" cy="72" r="4.5" fill="#E24B4A"/>
      <path d="M55 98 L43 92 L43 104 Z M55 98 L67 92 L67 104 Z" fill="#D4537E"/><circle cx="55" cy="98" r="3" fill="#993556"/>
    </g>
    <g class="gz-o gz-o-sarkastisch">
      <rect x="34" y="58" width="19" height="13" rx="5" fill="#2C2C2A"/><rect x="57" y="58" width="19" height="13" rx="5" fill="#2C2C2A"/>
      <line x1="53" y1="62" x2="57" y2="62" stroke="#2C2C2A" stroke-width="2"/>
      <circle cx="64" cy="80" r="6" fill="#ED93B1" stroke="#D4537E" stroke-width="1"/>
    </g>
    <g class="gz-o gz-o-optimistisch">
      <circle cx="36" cy="96" r="4" fill="#ED93B1"/><circle cx="44" cy="99" r="4" fill="#FAC775"/><circle cx="52" cy="100" r="4" fill="#F0997B"/>
      <circle cx="60" cy="100" r="4" fill="#97C459"/><circle cx="68" cy="99" r="4" fill="#ED93B1"/><circle cx="76" cy="96" r="4" fill="#FAC775"/>
    </g>
    <g class="gz-o gz-o-pessimistisch">
      <rect x="30" y="92" width="50" height="10" rx="5" fill="#888780"/>
      <rect x="62" y="100" width="9" height="22" rx="3" fill="#888780"/>
    </g>

    <g class="gz-ov gz-ov-wetterwechsel">
      <path class="gz-flacker" d="M51 96 L59 96 L57 102 L60 122 L55 128 L50 122 L53 102 Z" fill="#0C447C"/>
      <rect class="gz-flacker" style="animation-delay:.3s" x="30" y="92" width="50" height="10" rx="5" fill="#888780"/>
      <g class="gz-flacker" style="animation-delay:.6s"><circle cx="40" cy="97" r="4" fill="#ED93B1"/><circle cx="55" cy="100" r="4" fill="#FAC775"/><circle cx="70" cy="97" r="4" fill="#97C459"/></g>
      <g class="gz-flacker" style="animation-delay:.9s"><rect x="34" y="58" width="19" height="13" rx="5" fill="#2C2C2A"/><rect x="57" y="58" width="19" height="13" rx="5" fill="#2C2C2A"/></g>
    </g>
    <g class="gz-ov gz-ov-hitze">
      <line x1="90" y1="112" x2="104" y2="100" stroke="#5F5E5A" stroke-width="2.5"/>
      <g transform="translate(108 96)"><g class="gz-dreh"><ellipse cy="-8" rx="3.5" ry="8" fill="#5DCAA5"/><ellipse cx="7" cy="4" rx="3.5" ry="8" fill="#5DCAA5" transform="rotate(120 7 4)"/><ellipse cx="-7" cy="4" rx="3.5" ry="8" fill="#5DCAA5" transform="rotate(240 -7 4)"/></g><circle r="2.5" fill="#0F6E56"/></g>
      <path d="M86 48 Q89 54 86 57 Q83 54 86 48Z" fill="#85B7EB"/>
    </g>
    <g class="gz-ov gz-ov-sonnenuntergang">
      <g class="gz-pinsel"><line x1="90" y1="110" x2="112" y2="80" stroke="#854F0B" stroke-width="3" stroke-linecap="round"/><path d="M110 82 L118 72 L114 84 Z" fill="#D4537E"/></g>
    </g>

    <!-- Andenken aus dem Reisepass (sichtbar über data-andenken) -->
    <g class="gz-a gz-a-maerchen">
      <rect x="28" y="91" width="54" height="10" rx="5" fill="#fff" stroke="#E24B4A" stroke-width="1"/>
      <g fill="#E24B4A"><rect x="33" y="91" width="5" height="10"/><rect x="43" y="91" width="5" height="10"/><rect x="53" y="91" width="5" height="10"/><rect x="63" y="91" width="5" height="10"/><rect x="73" y="91" width="5" height="10"/></g>
      <g transform="rotate(-8 66 99)"><rect x="62" y="98" width="10" height="24" rx="3" fill="#fff" stroke="#E24B4A" stroke-width="1"/>
      <g fill="#E24B4A"><rect x="62" y="102" width="10" height="4"/><rect x="62" y="110" width="10" height="4"/><rect x="62" y="118" width="10" height="3"/></g></g>
    </g>
    <g class="gz-a gz-a-bunker" transform="translate(40 116)">
      <circle r="6.5" fill="#FAC775" stroke="#2C2C2A" stroke-width="1.2"/>
      <g fill="#2C2C2A"><path d="M0 0 L-2.6 -4.5 A5.2 5.2 0 0 1 2.6 -4.5 Z"/><path d="M0 0 L5.2 0 A5.2 5.2 0 0 1 2.6 4.5 Z"/><path d="M0 0 L-2.6 4.5 A5.2 5.2 0 0 1 -5.2 0 Z"/></g>
      <circle r="1.6" fill="#FAC775" stroke="#2C2C2A" stroke-width=".8"/>
    </g>
    <g class="gz-a gz-a-geschichte">${lorbeer()}</g>
    <g class="gz-a gz-a-extrem">
      <path d="M40 94 L55 113 L70 94" fill="none" stroke="#378ADD" stroke-width="3.5"/>
      <circle cx="55" cy="118" r="7" fill="#EF9F27" stroke="#BA7517" stroke-width="1.5"/>
      <path d="M55 113.5 L56.4 116.6 L59.6 116.8 L57.1 118.9 L58 122 L55 120.3 L52 122 L52.9 118.9 L50.4 116.8 L53.6 116.6 Z" fill="#FAEEDA"/>
    </g>
    <g class="gz-a gz-a-kurios" transform="translate(64 19)">
      <circle r="5.2" fill="#fff" stroke="#2b59c3" stroke-width="1.4"/>
      <text y="2.2" text-anchor="middle" font-size="5.5" font-weight="700" fill="#E24B4A">BI!</text>
    </g>
    <g class="gz-a gz-a-versteck">
      <path d="M7 123 L31 123 L27 115 L11 115 Z" fill="#EF9F27" stroke="#BA7517" stroke-width="1.2"/>
      <path d="M12 116.5 L26 116.5" stroke="#FAEEDA" stroke-width="1.2"/>
      <ellipse cx="25" cy="112" rx="6" ry="8" fill="#85B7EB"/>
    </g>
  </g></g>

  <!-- Vordergrund-Effekte -->
  <g class="gz-ov gz-ov-gewitter">
    <path d="M70 30 Q100 -2 130 30 L148 160 L52 160 Z" fill="#7F77DD"/>
    <g fill="#FAC775"><circle cx="80" cy="120" r="2"/><circle cx="118" cy="100" r="2"/><circle cx="100" cy="140" r="2"/></g>
    <rect x="82" y="58" width="36" height="12" rx="6" fill="#26215C"/>
    <circle cx="92" cy="64" r="3.5" fill="#fff"/><circle cx="108" cy="64" r="3.5" fill="#fff"/>
    <circle cx="93" cy="65" r="1.6" fill="#042C53"/><circle cx="109" cy="65" r="1.6" fill="#042C53"/>
  </g>
  <g class="gz-ov gz-ov-regen">
    <ellipse cx="100" cy="153" rx="48" ry="7" fill="#85B7EB"/>
    <g stroke="#185FA5" stroke-width="2" stroke-linecap="round">
      <line class="gz-fall" x1="20" y1="-20" x2="18" y2="-12"/><line class="gz-fall" style="animation-delay:.3s" x1="50" y1="-20" x2="48" y2="-12"/>
      <line class="gz-fall" style="animation-delay:.7s" x1="150" y1="-20" x2="148" y2="-12"/><line class="gz-fall" style="animation-delay:1s" x1="180" y1="-20" x2="178" y2="-12"/>
    </g>
  </g>
  <g class="gz-ov gz-ov-sturm" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none">
    <path class="gz-wind" d="M0 10 Q20 4 40 10"/><path class="gz-wind" style="animation-delay:.4s" d="M0 70 Q25 64 50 70"/><path class="gz-wind" style="animation-delay:.8s" d="M0 120 Q20 114 40 120"/>
  </g>
  <g class="gz-ov gz-ov-schnee">
    <g fill="#fff"><circle class="gz-fall" cx="20" cy="-20" r="3"/><circle class="gz-fall" style="animation-delay:.4s" cx="60" cy="-20" r="2.5"/><circle class="gz-fall" style="animation-delay:.8s" cx="150" cy="-20" r="3"/><circle class="gz-fall" style="animation-delay:1.1s" cx="185" cy="-20" r="2.5"/></g>
    <g class="gz-wachsen" style="animation-delay:.3s"><circle cx="172" cy="140" r="12" fill="#fff" stroke="#B5D4F4"/></g>
    <g class="gz-wachsen" style="animation-delay:1.2s"><rect x="161" y="108" width="22" height="18" rx="7" fill="#fff" stroke="#B5D4F4"/><rect x="165" y="112" width="14" height="9" rx="4" fill="#042C53"/><circle cx="169" cy="116" r="1.5" fill="#85B7EB"/><circle cx="175" cy="116" r="1.5" fill="#85B7EB"/><line x1="172" y1="108" x2="172" y2="100" stroke="#854F0B" stroke-width="2"/><circle cx="172" cy="99" r="2.5" fill="#E24B4A"/></g>
  </g>
  <g class="gz-ov gz-ov-nebel">
    <g class="gz-treiben"><rect x="-10" y="40" width="150" height="16" rx="8" fill="#fff" opacity=".75"/><rect x="60" y="90" width="160" height="16" rx="8" fill="#fff" opacity=".75"/><rect x="-10" y="130" width="140" height="14" rx="7" fill="#fff" opacity=".75"/></g>
    <g class="gz-suchen"><circle cx="20" cy="60" r="13" fill="#fff" fill-opacity=".3" stroke="#444441" stroke-width="3"/><line x1="29" y1="69" x2="40" y2="80" stroke="#444441" stroke-width="4" stroke-linecap="round"/></g>
  </g>
  <g class="gz-ov gz-ov-schlechtesWetter">
    <rect x="150" y="118" width="40" height="32" rx="4" fill="#BA7517" stroke="#633806" stroke-width="2"/>
    <rect x="163" y="112" width="14" height="7" rx="3" fill="none" stroke="#633806" stroke-width="2.5"/>
    <g transform="translate(95 70)"><circle class="gz-werfen" r="6" fill="#E24B4A"/><rect class="gz-werfen" style="animation-delay:.4s" x="-5" y="-3" width="10" height="6" rx="3" fill="#2C2C2A"/></g>
  </g>
  <g class="gz-ov gz-ov-keineVerbindung">
    <text class="gz-klopftext" x="150" y="40" font-size="14" font-weight="700" fill="#A32D2D">Klopf!</text>
    <text class="gz-klopftext" style="animation-delay:.6s" x="20" y="10" font-size="14" font-weight="700" fill="#A32D2D">Klopf!</text>
  </g>
</svg>`;

  let figur = null;
  let blase = null;
  let dauerAnim = "";
  let ereignisTimer = null;

  function erstelle(container, stimmung) {
    container.innerHTML = `
      <div class="pico-figur" data-stimmung="${stimmung}" data-anim="">${SVG}<div class="pico-name">Pico</div></div>
      <div class="pico-blase" aria-live="polite"></div>`;
    figur = container.querySelector(".pico-figur");
    blase = container.querySelector(".pico-blase");
  }

  // Dunkler Umriss für den Startbildschirm: kein Outfit, nur Schirm und leuchtende Augen
  function silhouette(container) {
    container.innerHTML = `<div class="pico-figur pico-silhouette" data-stimmung="silhouette" data-anim="">${SVG}</div>`;
    container.querySelector("svg").setAttribute("aria-hidden", "true");
  }

  // Outfit aufdecken (nach dem Intro): aus dem Schatten in Farbe
  function enthuelle() {
    if (!figur) return;
    figur.classList.remove("enthuellen");
    void figur.offsetWidth;
    figur.classList.add("enthuellen");
  }

  // text: was Pico sagt
  // optionen.dann: zweiter Satz direkt dahinter (z. B. der Lockruf)
  // optionen.knoepfe: [{ text, aktion }] – kleine Knöpfe in der Sprechblase
  // optionen.hinweis: kleiner Zusatztext unter dem Satz
  function sag(text, optionen = {}) {
    if (!blase) return;
    blase.textContent = "";
    const satz = document.createElement("p");
    satz.className = "blase-text";
    satz.textContent = text;
    blase.appendChild(satz);
    if (optionen.dann) {
      const zweiter = document.createElement("p");
      zweiter.className = "blase-text blase-dann";
      zweiter.textContent = optionen.dann;
      blase.appendChild(zweiter);
    }
    if (optionen.hinweis) {
      const h = document.createElement("p");
      h.className = "blase-hinweis";
      h.textContent = optionen.hinweis;
      blase.appendChild(h);
    }
    if (optionen.knoepfe?.length) {
      const leiste = document.createElement("div");
      leiste.className = "blase-knoepfe";
      optionen.knoepfe.forEach(({ text: t, aktion, neben }) => {
        const k = document.createElement("button");
        k.type = "button";
        k.textContent = t;
        if (neben) k.classList.add("neben");
        k.addEventListener("click", aktion, { once: true });
        leiste.appendChild(k);
      });
      blase.appendChild(leiste);
    }
    blase.classList.remove("neu");
    void blase.offsetWidth; // Animation neu starten
    blase.classList.add("neu");
  }

  function setzeAnim(name) {
    figur.dataset.anim = "";
    void figur.offsetWidth;
    figur.dataset.anim = name || "";
  }

  function wetter(name) {
    dauerAnim = name || "";
    if (figur && !ereignisTimer) setzeAnim(dauerAnim);
  }

  function ereignis(name, dauerMs = 2500) {
    if (!figur) return;
    clearTimeout(ereignisTimer);
    setzeAnim(name);
    ereignisTimer = setTimeout(() => {
      ereignisTimer = null;
      setzeAnim(dauerAnim);
    }, dauerMs);
  }

  // Andenken anlegen: liste = ["maerchen", "bunker", ...]
  // neu: frisch verdientes Andenken bekommt einen kleinen Glanz-Effekt
  function andenken(liste, neu) {
    if (!figur) return;
    figur.dataset.andenken = liste.join(" ");
    figur.querySelectorAll(".gz-a.gz-a-neu").forEach((g) => g.classList.remove("gz-a-neu"));
    if (neu) figur.querySelector(`.gz-a-${neu}`)?.classList.add("gz-a-neu");
  }

  return { erstelle, silhouette, enthuelle, sag, wetter, ereignis, andenken };
})();
