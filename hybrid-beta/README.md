# H-04 · Dąbie na silniku bety

W katalogu głównym repozytorium wykonaj `python3 hybrid-beta/build.py`. Otwórz Regatta-Beta-H04.html w Chrome lub Edge z WebGL 2. Przycisk „Dąbie · Zacznij płynąć” rozpoczyna swobodną żeglugę. „Dąbie · 3 boje” uruchamia próbę. Oba warianty otwierają ten sam kompaktowy interfejs. Pełny pulpit bety jest w menu.

## Sterowanie

- A i D lub strzałki w lewo i prawo sterują. W prostym trybie wychylenie klawiaturą ograniczone jest do 36°. Suwak steru działa podczas przeciągania.
- T wykonuje zwrot. W i S wybierają i luzują szot, wyłączając automatyczny trym. X przełącza trym. C zmienia kamerę, P otwiera menu.
- Przy małej prędkości i kącie wiatru poniżej 32° pojawia się pomoc. B lub kliknięcie uruchamia wspomagane odpadanie. Gra przywraca automatyczny trym i obraca jacht z prędkością 17°/s do osiągnięcia 58° względem wiatru. Ręczne sterowanie anuluje manewr. To asysta szkoleniowa. Start z rozpędem 1,45 m/s. W pozostałym czasie ruch wyznacza fizyka bety.
- Zbliż się na 15 m do boi. Kliknięcie licznika boi kończy próbę. Czas pochodzi z pętli dodatków.

## Zakres

Generator tworzy osobny plik z gra-beta oraz używanego przez betę skryptu regatta-headtrack.js. Zachowuje modele, kamery i mapę Dąbia OSM 1:3. Pomija zewnętrzną mapę 1:1 i oddziela klucze zapisu ustawień. Funkcje sieciowe i śledzenie głowy mogą wymagać internetu. Sam rejs działa offline. Po zmianie rozpoznawanych fragmentów kodu bety generator zatrzyma się do weryfikacji.

## Zmiany H-04

W menu wybierz IMOCA. Widok żagli przechodzi płynnie na nawietrzną. Przycisk „Widok rufy” przywraca kamerę w osi. Tarczę można przesunąć za nagłówek. TRUE/APP przełącza między wiatrem rzeczywistym i pozornym. VMG i TACK zmieniają odczyt LCD.

W rig.js profil grota i foka zależy od halsu, napełnienia i trymu. Bom IMOCA skrócono do 76,5% pierwotnej długości. Zawietrzny baksztag jest prowadzony do przodu, nawietrzny pozostaje napięty. To uproszczona animacja bez obliczania sił w linach. Siła napędowa łączy biegunową bety z przybliżonym modelem aerodynamicznym. Współczynniki nie zostały skalibrowane na pomiarach IMOCA.

Po kompilacji można uruchomić python3 hybrid-beta/test_rig.py z opcjonalną ścieżką do Chromium. Test wymaga Playwright. Sprawdza różę, 593 położenia osi bomu od −74° do 74° oraz symetrię sił i wierzchołków obu żagli na siedmiu parach kursów. Test dotyczy pełnego grota i foka IMOCA w ustalonych warunkach. Minimalny odstęp w próbkach od osi bomu do linii baksztagu wyniósł 0,782 m przed skalowaniem sceny. Nie jest to walidacja całej powierzchni żagli ani wszystkich modeli jachtów.
