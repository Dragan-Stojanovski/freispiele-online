/* ==========================================================================
   Frei Spiele – Grundfunktionen
   Vanilla JS, keine Abhängigkeiten. Läuft auf GitHub Pages ohne Build.
   ========================================================================== */
(function () {
  "use strict";

  /* --- Mobiles Menü ----------------------------------------------------- */
  function menueVorbereiten() {
    var schalter = document.querySelector("[data-menue-schalter]");
    var navigation = document.querySelector("[data-hauptnavigation]");
    if (!schalter || !navigation) return;

    schalter.addEventListener("click", function () {
      var offen = navigation.getAttribute("data-offen") === "true";
      navigation.setAttribute("data-offen", String(!offen));
      schalter.setAttribute("aria-expanded", String(!offen));
      schalter.textContent = offen ? "Menü" : "Schließen";
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navigation.getAttribute("data-offen") === "true") {
        schalter.click();
        schalter.focus();
      }
    });
  }

  /* --- Aktive Seite in der Navigation markieren ------------------------- */
  function aktiveSeiteMarkieren() {
    var pfad = window.location.pathname.replace(/index\.html$/, "");
    if (pfad.length > 1 && pfad.slice(-1) !== "/") pfad += "/";

    document.querySelectorAll("[data-hauptnavigation] a").forEach(function (link) {
      var ziel = new URL(link.href, window.location.origin).pathname;
      if (ziel.length > 1 && ziel.slice(-1) !== "/") ziel += "/";
      if (ziel === pfad) link.setAttribute("aria-current", "page");
    });
  }

  /* --- Jahreszahl im Fuß ------------------------------------------------ */
  function jahrSetzen() {
    document.querySelectorAll("[data-jahr]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* --- Ausgehende Partnerlinks -----------------------------------------
     Zentraler Haken für spätere Klickmessung. Bewusst leer gelassen –
     hier später Plausible/GA-Ereignis einhängen, kein Fremdcode im Repo.
  ---------------------------------------------------------------------- */
  function partnerlinksVorbereiten() {
    document.querySelectorAll('a[data-partner]').forEach(function (link) {
      link.setAttribute("rel", "sponsored nofollow noopener");
      link.setAttribute("target", "_blank");
      link.addEventListener("click", function () {
        var betreiber = link.getAttribute("data-partner");
        if (window.freiSpieleKlick) window.freiSpieleKlick(betreiber);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    menueVorbereiten();
    aktiveSeiteMarkieren();
    jahrSetzen();
    partnerlinksVorbereiten();
  });
})();
