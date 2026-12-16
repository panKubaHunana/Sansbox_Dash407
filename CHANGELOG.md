# Historie změn

## 15. 12. 2026 – Kontrola automatických aktualizací

- Popsali jsme pravidla pro nabídku aktualizace PWA a Androidu v souboru MEMORY.md.
- Porovnali jsme veřejný version.json se soubory js/core.js a sw.js. Všechny odpovídají verzi 4.7.2, sestavení 5.
- Ověřili jsme podmínky v Updater.kt a přítomnost APK ve vydání v4.7.1.46.
- Změnila se pouze dokumentace. Čísla verzí i kód aplikací zůstaly beze změny.

## 16. 12. 2026 – Sandbox 4.7.2, sestavení 12

- Domů zachovává mřížku a používá nový průhledný widget Hodiny a předpověď. Původní hodiny zůstávají v katalogu. Horní ikony mají nové barvy a rychlá volba kovová tlačítka.
- Spodní lišta DASH nahrazuje Dok 6 tlačítek. Pět zkratek podle předlohy, telefon je dostupný podržením hudby. Hlasitost a ventilace jsou lokální simulace.
- V Chromu ověřen vzhled s ukázkovými daty, ventilátor, směr vzduchu, hudba, podržení pro telefon a přepnutí na lištu výrobce. Zbývá ověřit čitelnost a dotyk na iPhonu. Android a CAN bez změn.


## 16. 12. 2026 – Sandbox build 13 a návrh BT telefonu

- Přidán náhled návrhu v4.7.2 s bezpečnou simulací telefonu a ukončení hovoru.
- Opraveno porovnání plné verze návrhu, zvýšen build 13 a cache.
- Android: pouze návrh, kompilace běží, test HW zbývá. Cloudflare bez nasazení.

- Živý náhled: ověřeno přijetí, vzdálené/lokální zavěšení a opakované volání; JS syntakticky validní. Android kompilace úspěšná, artefakt zatím ve výrobě.

- Kontrolní sestavení APK #35 úspěšné; APK staženo, SHA-256 a podpis v2 ověřeny. Vydání zůstává testovací, radio HW test čeká.
