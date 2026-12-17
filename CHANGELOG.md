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

## 17. 12. 2026 – neúspěšný HW test a nativní testovací návrh

- Fyzický test 4.7.1.46.0-test neprošel ani s vypnutou experimentální lištou; předchozí kompilace a PWA simulace nejsou důkazem funkčnosti telefonu.
- Zkontrolován rozdíl PWA vs. skutečný nativní zdroj v5.0. Založena větev navrh-5.0.1-radio s nativními widgety, volitelným rozložením a návratem k původním widgetům, barevnými piktogramy, kovovou rychlou volbou a fallbackem doku. BT diagnostika, nikoli potvrzená oprava pádu. Zdroj `169e23b5e9693f608d1b4a85332558ad24100a9e`.
- Sandbox: jen dokumentace fyzického testu a plánu, jeho kořenový kód, verze i cache beze změny. Bez produkčního sloučení a bez Cloudflare.

- Dokončena kompilace a jednotkové testy nativního test2 (#41); po neúspěšném prvním snímkovém testu opraven jeho setup a následně ořez kompaktní předpovědi. Skutečný nativní snímek z Paparazzi vizuálně ověřen. Test APK a náhled předány uživateli, test fyzického rádia a diagnostika hovoru čekají.

## 17. 12. 2026 – pravidlo Paparazzi

- Do dlouhodobé paměti a projektových instrukcí uloženo povinné ověřování widgetů a rozložení Paparazzi, včetně ruční kontroly výsledných snímků a oddělení od ověření skutečného HW. Bez změny kódu, APK či nasazení.
