# Aktuální stav projektu DASH 407

## Ověřeno 15. 12. 2026

- [Webový Sandbox](https://pankubahunana.github.io/Sansbox_Dash407/) uvádí 4.7.2, sestavení 5. Kontrolovaný kód je v revizi `6b0f237`.
- [Vydání pro autorádio](https://github.com/panKubaHunana/Dashboard_Peugeot_407/releases/tag/v4.7.1.46) obsahuje `Dash407-4.7.1.46.apk`. Kontrolovaný kód aktualizátoru je v revizi `c303591`.
- Kontrola zahrnovala veřejný soubor verze, zdrojový kód obou aktualizátorů a seznam souborů vydání. Instalace na iPhonu ani v rádiu se nezkoušela.

## Známé problémy a další test

- PWA čte verzi ze serveru, odkud byla spuštěna. Zástupce jiné kopie Sandboxu může ukazovat odlišné sestavení.
- Při další změně ověřit na starším sestavení PWA nabídku aktualizace a po načtení zkontrolovat číslo sestavení. Zvlášť ověřit chování při návratu z pozadí.

## 16. 12. 2026 – Sandbox 4.7.2, sestavení 12

- Domů zachovává mřížku a používá nový průhledný widget Hodiny a předpověď. Původní hodiny zůstávají v katalogu. Horní ikony mají nové barvy a rychlá volba kovová tlačítka.
- Spodní lišta DASH nahrazuje Dok 6 tlačítek. Pět zkratek podle předlohy, telefon je dostupný podržením hudby. Hlasitost a ventilace jsou lokální simulace.
- V Chromu ověřen vzhled s ukázkovými daty, ventilátor, směr vzduchu, hudba, podržení pro telefon a přepnutí na lištu výrobce. Zbývá ověřit čitelnost a dotyk na iPhonu. Android a CAN bez změn.
