# freispiele.online — Frei Spiele

Statische Affiliate-Website für den deutschen Markt. HTML, CSS und Vanilla JS,
kein Build-Prozess, direkt über GitHub Pages ausspielbar.

---

## Ordnerstruktur

```
freispiele-online/
├── CNAME                          Custom Domain für GitHub Pages
├── .nojekyll                      verhindert Jekyll-Verarbeitung
├── robots.txt
├── sitemap.xml                    bei jeder neuen Seite ergänzen
├── index.html                     Startseite — Referenz für alle anderen Seiten
├── 404.html
│
├── assets/
│   ├── css/
│   │   ├── tokens.css             Farben, Schriften, Abstände (hier anfangen)
│   │   ├── base.css               Reset, Typografie, Raster
│   │   ├── layout.css             Kopf, Navigation, Fuß, Pflichtband
│   │   ├── components.css         Datenblatt, Tabelle, Plaketten, Knöpfe
│   │   └── seiten.css             Aufmacher, Seitenkopf, Randspalte
│   ├── js/
│   │   ├── app.js                 Menü, aktive Navigation, Partnerlink-Handling
│   │   └── filter.js              Filter für die Angebotsliste
│   ├── img/
│   │   ├── logos/                 Casino-Logos (SVG oder WebP, 150×60)
│   │   ├── icons/
│   │   └── brand/                 Favicon, OG-Bild
│   └── fonts/                     für lokal gehostete Schriften (siehe DSGVO)
│
├── data/
│   └── angebote.json              zentrale Angebotsdaten (Platzhalter!)
│
├── freispiele-ohne-einzahlung/    Geldseite 1
├── freispiele-mit-einzahlung/     Geldseite 2
├── casinos/
│   └── beispiel-casino/           Vorlage für Testberichte
├── spielautomaten/
├── ratgeber/
│   └── was-sind-freispiele/
├── ueber-uns/
├── kontakt/
├── impressum/                     Pflicht
├── datenschutz/                   Pflicht
└── verantwortungsvolles-spielen/  Pflicht in der Praxis
```

Jede Seite liegt als `ordner/index.html`. Dadurch entstehen saubere URLs ohne
Dateiendung: `freispiele.online/freispiele-ohne-einzahlung/`.

---

## Wichtige Architekturentscheidung

**Kopf, Fuß und alle Angebote stehen direkt im HTML jeder Seite — nicht per
JavaScript nachgeladen.**

Das ist bewusst so. Ein Loader, der `partials/header.html` oder `angebote.json`
per `fetch()` einbindet, wäre bequemer zu pflegen, liefert Suchmaschinen aber
zunächst eine leere Seite. Bei einer Affiliate-Seite, die vollständig von
organischem Traffic lebt, ist das der teuerste Fehler überhaupt.

`data/angebote.json` ist die Datenquelle für dich, nicht für den Browser.
Wenn die Pflege zu aufwendig wird, schreib ein kleines Node-Skript unter
`tools/`, das aus dem JSON fertiges HTML erzeugt — die generierten Dateien
werden dann committet. JavaScript filtert nur, was ohnehin schon da ist.

---

## Bei GitHub Pages veröffentlichen

1. Repository anlegen und Dateien pushen (Inhalt des Ordners, nicht den Ordner selbst).
2. `Settings → Pages → Source: Deploy from a branch`, Branch `main`, Ordner `/ (root)`.
3. Unter `Custom domain` `freispiele.online` eintragen, `Enforce HTTPS` aktivieren.
4. Beim Domain-Registrar setzen:

   | Typ   | Name | Wert |
   |-------|------|------|
   | A     | @    | 185.199.108.153 |
   | A     | @    | 185.199.109.153 |
   | A     | @    | 185.199.110.153 |
   | A     | @    | 185.199.111.153 |
   | CNAME | www  | `<benutzername>.github.io` |

Das TLS-Zertifikat braucht nach der DNS-Umstellung meist 15 bis 60 Minuten.

Lokal testen — wegen der absoluten Pfade (`/assets/...`) nicht per Doppelklick öffnen:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

---

## Neue Seite anlegen

1. Ordner mit sprechendem deutschem Slug erstellen, z. B. `freispiele-ohne-umsatzbedingungen/`.
2. Eine bestehende `index.html` hineinkopieren.
3. `<title>`, `<meta name="description">`, `<link rel="canonical">`, `og:*` und die
   Brotkrumen anpassen.
4. Eintrag in `sitemap.xml` ergänzen.
5. Von einer thematisch passenden Seite aus verlinken.

---

## Vor dem Livegang

- [ ] Alle Platzhalterdaten in `data/angebote.json` und `index.html` durch geprüfte
      Angebote ersetzen. Die aktuellen Betreiber, Zahlen und Bedingungen sind
      **frei erfunden** und dienen nur dem Layout.
- [ ] Impressum vollständig ausfüllen (§ 5 DDG) — fehlende Angaben sind der
      häufigste Abmahngrund in Deutschland.
- [ ] Datenschutzerklärung an die tatsächlich eingesetzte Technik anpassen und
      juristisch prüfen lassen.
- [ ] Google Fonts lokal hosten (`assets/fonts/`) und die beiden `<link>`-Zeilen
      ersetzen. Die Einbindung über Googles CDN überträgt IP-Adressen in die USA
      und wurde in Deutschland bereits abgemahnt.
- [ ] Autorenprofile mit Namen und Qualifikation unter `/ueber-uns/` anlegen.
      Google stuft Glücksspielinhalte als „Your Money or Your Life" ein und
      bewertet nachweisbare Verantwortlichkeit entsprechend streng.
- [ ] Jeden Partnerlink mit `data-partner` auszeichnen — `app.js` setzt darauf
      automatisch `rel="sponsored nofollow noopener"`. Ohne `sponsored` riskierst
      du eine manuelle Maßnahme.
- [ ] `/verantwortungsvolles-spielen/` ausarbeiten und aus jedem Fuß verlinken.
- [ ] Prüfen, welche Anbieter du überhaupt bewerben darfst: Der
      Glücksspielstaatsvertrag beschränkt Werbung für virtuelle Automatenspiele
      erheblich, und die Whitelist der GGL entscheidet, wer in Deutschland
      lizenziert ist. Das ist die Frage, die vor allen SEO-Fragen kommt —
      lass sie von jemandem beantworten, der auf deutsches Glücksspielrecht
      spezialisiert ist.

---

## Gestaltung

Die Bildsprache folgt dem deutschen Prüfbericht: nüchtern, datiert, nachrechenbar.
Kein Neon, keine Verläufe, keine runden Ecken.

- **Signatur:** Jedes Angebot ist ein *Datenblatt* mit Prüfstempel und
  Spezifikationsstreifen. Umsatz, Frist und Höchstgewinn stehen gleichberechtigt
  neben der Freispielzahl — nicht im Kleingedruckten.
- **Schrift:** Archivo (Display) · IBM Plex Sans (Text) · IBM Plex Mono (Zahlen).
  Der Monospace-Satz für alle Kennzahlen ist funktional, nicht dekorativ: er
  lässt Spalten untereinander bündig laufen.
- **Farbe:** Tiefblau als Struktur, Gold als einziger Akzent, Rot ausschließlich
  für Warnungen und Pflichthinweise, Grün für verifizierte Lizenzen.

Farben und Schriftgrößen liegen zentral in `assets/css/tokens.css`. Änderungen
dort wirken auf die gesamte Seite.
