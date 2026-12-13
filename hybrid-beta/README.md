# H-02 · Dąbie na silniku REGATTA+

Z katalogu głównego repozytorium wykonaj `python3 hybrid-beta/build.py`. Otwórz Regatta-Beta-H02.html w przeglądarce z WebGL 2 i wybierz turkusowy przycisk na górze menu.

Generator składa osobny HTML z gra-beta oraz używanego przez betę skryptu regatta-headtrack.js. Zachowuje fizykę, modele, kamery, akwen OSM 1:3 i oryginalny HUD. Pomija zewnętrzną mapę 1:1 i oddziela klucze zapisu ustawień. Łączność sieciowa i śledzenie głowy mogą wymagać dostępu do sieci. Sama próba działa lokalnie.

Podczas próby ster klawiaturowy ma łagodniejszy przyrost i limit 36°. Przycisk Ster przełącza na standardowe 90°. Przeciąganie skali nadal daje pełen zakres. X zmienia trym, T wykonuje zwrot, C przełącza kamerę. Krzyżyk kończy próbę i przywraca zwykłe sterowanie.

Trasa powstaje z trzech odcinków na podstawie kierunku wiatru i maski lądu. Zaliczanie w promieniu 15 m, bez obowiązku obchodzenia znaku konkretną burtą. VMG i wiatr pozorny korzystają z prędkości wzdłużnej jak w przyrządach bety. Czas to kroki pętli dodatków, nie zegar regat oficjalnych.

Testy w Chromium offline obejmowały start, ruch pod żaglami, limit steru, tryb ręczny i zmianę zakresu. Pełnego rejsu i wydajności na sprzęcie gracza nie zweryfikowano. Generator przerywa pracę po zmianie rozpoznawanych fragmentów sterowania w skompilowanym kodzie bety.
