/* ==========================================================================
   Frei Spiele – Bonus-Rechner
   Vanilla JS, keine Abhängigkeiten, keine Datenübertragung.
   Alles rechnet im Browser; es wird nichts gespeichert und nichts gesendet.
   ========================================================================== */
(function () {
  "use strict";
  var form = document.querySelector("[data-rechner]");
  if (!form) return;

  var aus = document.querySelector("[data-ergebnis]");
  var euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  var euro2 = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });

  function zahl(name, ersatz) {
    var el = form.elements[name];
    if (!el) return ersatz;
    var v = parseFloat(String(el.value).replace(",", "."));
    return isFinite(v) ? v : ersatz;
  }

  function rechne() {
    var einzahlung = Math.max(0, zahl("einzahlung", 0));
    var prozent    = Math.max(0, zahl("prozent", 0));
    var deckel     = Math.max(0, zahl("deckel", 0));
    var faktor     = Math.max(0, zahl("faktor", 0));
    var frist      = Math.max(0, zahl("frist", 0));
    var rtp        = Math.min(99.9, Math.max(50, zahl("rtp", 96)));
    var basis      = form.elements["basis"].value;          // "bonus" | "beides"
    var deckelArt  = form.elements["auszahlungsart"].value; // "keine" | "faktor" | "fest"
    var auszFaktor = Math.max(0, zahl("auszfaktor", 5));
    var auszFest   = Math.max(0, zahl("auszfest", 50));

    var bonus = deckel > 0 ? Math.min(einzahlung * prozent / 100, deckel) : einzahlung * prozent / 100;
    var bezug = basis === "beides" ? einzahlung + bonus : bonus;
    var umsatz = faktor * bezug;
    var hausvorteil = (100 - rtp) / 100;
    var verlust = hausvorteil * umsatz;
    var verhaeltnis = bonus > 0 ? verlust / bonus : 0;
    var proTag = frist > 0 ? umsatz / frist : null;

    var maxAus = null;
    if (deckelArt === "faktor") maxAus = auszFaktor * bonus;
    else if (deckelArt === "fest") maxAus = auszFest;

    // Urteil
    var stufe, titel, text;
    if (bonus <= 0) {
      stufe = "neutral"; titel = "Noch keine Angaben";
      text = "Trag oben eine Einzahlung und einen Bonusprozentsatz ein.";
    } else if (verhaeltnis >= 1) {
      stufe = "warnung"; titel = "Im Erwartungswert bleibt nichts übrig";
      text = "Das Umsetzen kostet dich im Durchschnitt " + euro.format(verlust) +
             " – mehr als der Bonus von " + euro.format(bonus) + " wert ist. Wer hier etwas behält, " +
             "hat Glück gehabt, nicht richtig gerechnet.";
    } else if (verhaeltnis >= 0.6) {
      stufe = "warnung"; titel = "Grenzwertig";
      text = "Vom Bonus über " + euro.format(bonus) + " bleiben im Erwartungswert nur rund " +
             euro.format(bonus - verlust) + " übrig. Das ist knapp, aber nicht aussichtslos.";
    } else {
      stufe = "gut"; titel = "Rechnerisch brauchbar";
      text = "Vom Bonus über " + euro.format(bonus) + " bleiben im Erwartungswert rund " +
             euro.format(bonus - verlust) + " übrig. Solche Bedingungen sind selten.";
    }

    var zeilen = [
      ["Bonusbetrag", euro2.format(bonus), deckel > 0 && einzahlung * prozent / 100 > deckel ? "durch den Deckel begrenzt" : ""],
      ["Umsatz nötig", euro.format(umsatz), faktor + "× auf " + (basis === "beides" ? "Einzahlung plus Bonus" : "den Bonus")],
      ["Erwarteter Verlust dabei", euro.format(verlust), "bei " + rtp.toString().replace(".", ",") + " % Auszahlungsquote"],
      ["Verhältnis zum Bonus", (verhaeltnis).toFixed(2).replace(".", ",") + "×",
        verhaeltnis >= 1 ? "über 1 bedeutet: im Schnitt aufgebraucht" : "unter 1 bedeutet: im Schnitt bleibt etwas"]
    ];
    if (proTag !== null && frist > 0) {
      zeilen.push(["Umsatz pro Tag", euro.format(proTag), "bei " + frist + " Tagen Frist"]);
    }
    if (maxAus !== null) {
      zeilen.push(["Maximale Auszahlung", euro.format(maxAus),
        deckelArt === "faktor" ? auszFaktor + "× des Bonus" : "fester Deckel"]);
      if (maxAus < bonus) {
        zeilen.push(["Achtung", "Deckel unter Bonushöhe", "Mehr als " + euro.format(maxAus) + " sind nie auszahlbar"]);
      }
    }

    var html = '<div class="hinweis hinweis--' + (stufe === "gut" ? "gut" : stufe === "warnung" ? "achtung" : "") + '">' +
      '<p class="hinweis__titel">' + titel + "</p><p>" + text + "</p></div>" +
      '<div class="tabellen-huelle"><table class="vergleich vergleich--text">' +
      '<caption class="nur-screenreader">Ergebnis der Bonusberechnung</caption><tbody>';
    zeilen.forEach(function (z) {
      html += "<tr><th scope=\"row\">" + z[0] + '</th><td class="zahl">' + z[1] + "</td><td>" + z[2] + "</td></tr>";
    });
    html += "</tbody></table></div>";
    aus.innerHTML = html;
  }

  /* --- Voreinstellungen aus den geprüften Anbietern ---------------------- */
  form.querySelectorAll("[data-preset]").forEach(function (knopf) {
    knopf.addEventListener("click", function () {
      var d = JSON.parse(knopf.getAttribute("data-preset"));
      Object.keys(d).forEach(function (k) {
        if (form.elements[k]) form.elements[k].value = d[k];
      });
      form.querySelectorAll("[data-preset]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      knopf.setAttribute("aria-pressed", "true");
      umschalten();
      rechne();
      aus.focus({ preventScroll: true });
    });
  });

  /* --- Abhängige Felder ein- und ausblenden ------------------------------ */
  function umschalten() {
    var art = form.elements["auszahlungsart"].value;
    var f = document.querySelector("[data-feld-auszfaktor]");
    var g = document.querySelector("[data-feld-auszfest]");
    if (f) f.hidden = art !== "faktor";
    if (g) g.hidden = art !== "fest";
  }

  form.addEventListener("input", rechne);
  form.addEventListener("change", function () { umschalten(); rechne(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); rechne(); });

  umschalten();
  rechne();
})();
