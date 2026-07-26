/* ==========================================================================
   Frei Spiele – Filter & Sortierung
   Wichtig: filtert NUR bereits im HTML vorhandene Angebote.
   Die Angebote werden nie per JavaScript nachgeladen – sonst sieht Google
   eine leere Seite. Datenquelle ist /data/angebote.json + /tools/build.js.
   ========================================================================== */
(function () {
  "use strict";

  var liste = document.querySelector("[data-angebotsliste]");
  if (!liste) return;

  var knoepfe = document.querySelectorAll("[data-filter]");
  var hinweis = document.querySelector("[data-leer-hinweis]");
  var zaehler = document.querySelector("[data-treffer]");

  function anwenden(filter) {
    var sichtbar = 0;

    liste.querySelectorAll("[data-typ]").forEach(function (karte) {
      var typen = (karte.getAttribute("data-typ") || "").split(" ");
      var passt = filter === "alle" || typen.indexOf(filter) !== -1;
      karte.hidden = !passt;
      if (passt) sichtbar++;
    });

    if (hinweis) hinweis.hidden = sichtbar > 0;
    if (zaehler) {
      zaehler.textContent = sichtbar === 1
        ? "1 Angebot"
        : sichtbar + " Angebote";
    }
  }

  knoepfe.forEach(function (knopf) {
    knopf.addEventListener("click", function () {
      knoepfe.forEach(function (k) { k.setAttribute("aria-pressed", "false"); });
      knopf.setAttribute("aria-pressed", "true");
      anwenden(knopf.getAttribute("data-filter"));
    });
  });
})();
