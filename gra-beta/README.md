# Gra — BETA
Wersja testowa: https://regattabystawicki.github.io/gra-beta/
Tu testujesz nowe rzeczy. Gdy działa — skopiuj index.html do folderu gra.

## Akwen Dąbie
Wybór w menu: **Akwen → 🏞️ Dąbie** (Małe + Duże Dąbie, Szczecin, skala 1:3).
- `akwen-dabie.js` — ląd 3D, szuwary, drzewa, kolizje (`window.__rgLand`), minimapa (`window.__rgMini`), fale jeziora.
- `akwen-dabie-data.js` — linia brzegowa, wyspy i kanały z OpenStreetMap (© OpenStreetMap contributors, ODbL).
- Odświeżenie danych: pobierz z overpass-api.de wodę/wyspy/mariny dla bbox `53.37,14.54,53.55,14.75` (`out geom`) i uruchom
  `python3 narzedzia/build_dabie.py water.json akwen-dabie-data.js` (wymaga `shapely`).
