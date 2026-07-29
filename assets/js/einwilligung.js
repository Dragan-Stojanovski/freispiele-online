/* Einwilligung fuer die Reichweitenmessung.
   Grundsatz: Vor einer ausdruecklichen Zustimmung wird nichts von Google
   angefordert. Es wird kein Skript geladen, keine Verbindung aufgebaut und
   nichts gespeichert. Erst "Einverstanden" laedt gtag.js nach. */
(function () {
  "use strict";

  var SCHLUESSEL = "fs-einwilligung";
  var JA = "erteilt";
  var NEIN = "abgelehnt";
  var ID = window.FS_MESS_ID;
  var geladen = false;

  function gtag() { window.dataLayer.push(arguments); }

  /* ---------- Speicher (kann in privaten Fenstern werfen) ---------- */
  function lesen() {
    try { return window.localStorage.getItem(SCHLUESSEL); }
    catch (e) { return null; }
  }
  function schreiben(wert) {
    try { window.localStorage.setItem(SCHLUESSEL, wert); }
    catch (e) { /* ohne Speicher gilt die Wahl nur fuer diesen Besuch */ }
  }

  /* ---------- Google erst jetzt nachladen ---------- */
  function messungStarten() {
    if (geladen || !ID) { return; }
    geladen = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    document.head.appendChild(s);
    gtag("config", ID);
  }

  /* Zugestimmt wird ausschliesslich der Reichweitenmessung. Die drei
     Werbeparameter bleiben auch danach abgelehnt - es gibt auf dieser Seite
     keine Werbe- oder Remarketing-Funktion, also gibt es auch nichts
     freizugeben. So steht es auch in der Datenschutzerklaerung. */
  function erteilen() {
    gtag("consent", "update", { analytics_storage: "granted" });
    schreiben(JA);
    messungStarten();
    bannerSchliessen();
    statusZeichnen();
  }

  function ablehnen() {
    gtag("consent", "update", { analytics_storage: "denied" });
    schreiben(NEIN);
    bannerSchliessen();
    statusZeichnen();
  }

  /* ---------- Banner ---------- */
  var banner = null;
  var vorherFokus = null;

  function bannerBauen() {
    if (banner) { return banner; }
    banner = document.createElement("section");
    banner.className = "einwilligung";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Einwilligung in die Reichweitenmessung");
    banner.innerHTML =
      '<div class="huelle einwilligung__innen">' +
        '<div class="einwilligung__text">' +
          '<p class="einwilligung__titel">Dürfen wir messen, welche Seiten gelesen werden?</p>' +
          '<p>Dafür würden wir Google Analytics einsetzen – das setzt Cookies und überträgt ' +
          'Daten an Google, auch in die USA. Ohne deine Zustimmung wird nichts geladen und ' +
          'nichts gespeichert; die Seite funktioniert vollständig.</p>' +
          '<p class="einwilligung__links"><a href="/cookies/">Was genau passiert</a>' +
          '<a href="/datenschutz/#analyse">Datenschutzerklärung</a></p>' +
        '</div>' +
        '<div class="einwilligung__knoepfe">' +
          '<button type="button" class="knopf knopf--gleich knopf--nein" data-einwilligung="ablehnen">Ablehnen</button>' +
          '<button type="button" class="knopf knopf--gleich knopf--ja" data-einwilligung="erteilen">Einverstanden</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(banner);
    banner.addEventListener("click", function (e) {
      var b = e.target.closest("[data-einwilligung]");
      if (!b) { return; }
      if (b.getAttribute("data-einwilligung") === "erteilen") { erteilen(); } else { ablehnen(); }
    });
    return banner;
  }

  function bannerOeffnen() {
    bannerBauen();
    document.documentElement.classList.add("hat-einwilligungsbanner");
    var ersterKnopf = banner.querySelector("[data-einwilligung]");
    if (ersterKnopf && vorherFokus !== null) { ersterKnopf.focus(); }
  }

  function bannerSchliessen() {
    document.documentElement.classList.remove("hat-einwilligungsbanner");
    if (banner && banner.parentNode) { banner.parentNode.removeChild(banner); }
    banner = null;
    if (vorherFokus && document.contains(vorherFokus)) { vorherFokus.focus(); }
    vorherFokus = null;
  }

  /* ---------- Statusanzeige auf der Cookie-Seite ---------- */
  function statusZeichnen() {
    var ziel = document.querySelector("[data-einwilligung-status]");
    if (!ziel) { return; }
    var wert = lesen();
    var text, knopfText, aktion;
    if (wert === JA) {
      text = "Aktueller Stand: Du hast der Reichweitenmessung zugestimmt. Google Analytics ist auf diesem Gerät aktiv.";
      knopfText = "Einwilligung widerrufen";
      aktion = "ablehnen";
    } else if (wert === NEIN) {
      text = "Aktueller Stand: Du hast abgelehnt. Es wird nichts von Google geladen und nichts gespeichert.";
      knopfText = "Doch zustimmen";
      aktion = "erteilen";
    } else {
      text = "Aktueller Stand: Du hast noch nicht entschieden. Solange das so ist, wird nichts von Google geladen.";
      knopfText = "Jetzt entscheiden";
      aktion = "fragen";
    }
    ziel.innerHTML = '<p class="hinweis__titel">Deine Entscheidung</p><p>' + text + '</p>';
    var b = document.createElement("button");
    b.type = "button";
    b.className = "knopf knopf--rand";
    b.textContent = knopfText;
    b.addEventListener("click", function () {
      vorherFokus = b;
      if (aktion === "erteilen") { erteilen(); }
      else if (aktion === "ablehnen") { ablehnen(); }
      else { bannerOeffnen(); }
    });
    ziel.appendChild(b);
  }

  /* ---------- Start ---------- */
  function start() {
    var wert = lesen();
    if (wert === JA) {
      gtag("consent", "update", { analytics_storage: "granted" });
      messungStarten();
    } else if (wert !== NEIN) {
      bannerOeffnen();
    }
    statusZeichnen();

    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-einwilligung-oeffnen]");
      if (!a) { return; }
      e.preventDefault();
      vorherFokus = a;
      bannerOeffnen();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
