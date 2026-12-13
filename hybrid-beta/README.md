# H-03 · Dąbie na silniku bety

W katalogu głównym repozytorium wykonaj `python3 hybrid-beta/build.py`. Otwórz Regatta-Beta-H03.html w Chrome lub Edge z WebGL 2. Przycisk „Dąbie · Zacznij płynąć” rozpoczyna swobodną żeglugę. „Dąbie · 3 boje” uruchamia próbę. Oba warianty otwierają ten sam kompaktowy interfejs. Pełny pulpit bety jest w menu.

## Sterowanie

- A i D lub strzałki w lewo i prawo sterują. W prostym trybie wychylenie klawiaturą ograniczone jest do 36°. Suwak steru działa podczas przeciągania.
- T wykonuje zwrot. W i S wybierają i luzują szot, wyłączając automatyczny trym. X przełącza trym. C zmienia kamerę, P otwiera menu.
- Przy małej prędkości i kącie wiatru poniżej 32° pojawia się pomoc. B lub kliknięcie uruchamia wspomagane odpadanie. Gra przywraca automatyczny trym i obraca jacht z prędkością 17°/s do osiągnięcia 58° względem wiatru. Ręczne sterowanie anuluje manewr. To asysta szkoleniowa. Start z rozpędem 1,45 m/s. W pozostałym czasie ruch wyznacza fizyka bety.
- Zbliż się na 15 m do boi. Kliknięcie licznika boi kończy próbę. Czas pochodzi z pętli dodatków.

## Zakres

Generator tworzy osobny plik z gra-beta oraz używanego przez betę skryptu regatta-headtrack.js. Zachowuje modele, kamery i mapę Dąbia OSM 1:3. Pomija zewnętrzną mapę 1:1 i oddziela klucze zapisu ustawień. Funkcje sieciowe i śledzenie głowy mogą wymagać internetu. Sam rejs działa offline. Po zmianie rozpoznawanych fragmentów kodu bety generator zatrzyma się do weryfikacji.
