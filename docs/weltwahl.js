// ============================================================
//  Weltwahl: kleine runde Knöpfe direkt über der Weltkarte (Idee: Tea)
//  Ein Knopf pro Karte: antippen -> genau diese Weltkarte geht auf.
//  "Überrasch mich" lost weiterhin selbst aus.
// ============================================================
(() => {
  const NAMEN = { maerchen: "Märchen", geschichte: "Antike", extrem: "Extrem", kurios: "Verrückt", versteck: "Geheim", bunker: "Bunker" };
  const leiste = document.getElementById("weltwahl");
  leiste.innerHTML = `<h2>Such dir eine Karte aus</h2><div class="ww-liste">${Object.entries(NAMEN).map(([welt, name]) => {
    const w = Reisepass.WELTEN[welt];
    return `<button type="button" data-welt="${welt}" aria-pressed="false" title="${REISEWELTEN[welt].name}">
      <span aria-hidden="true" style="background:${w.papier}">${w.icon}</span>${name}</button>`; }).join("")}</div>`;
  const knoepfe = [...leiste.querySelectorAll("[data-welt]")];

  knoepfe.forEach((b) => (b.onclick = async () => {
    Weltkarte.schliesse();                          // eine laufende Reise zuerst beenden
    for (let i = 0; i < 60 && Weltkarte.unterwegs(); i++) await warte(50);
    oeffneWeltkarte(b.dataset.welt);
  }));

  // Der Knopf der offenen Karte leuchtet (auch wenn "Überrasch mich" sie ausgelost hat)
  const karte = document.getElementById("weltkarte");
  new MutationObserver(() => knoepfe.forEach((b) =>
    b.setAttribute("aria-pressed", !karte.hidden && karte.dataset.welt === b.dataset.welt)))
    .observe(karte, { attributes: true, attributeFilter: ["hidden", "data-welt"] });
})();
