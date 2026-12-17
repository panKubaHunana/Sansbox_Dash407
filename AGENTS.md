# DASH 407 – pravidla pro vývojové asistenty

Před změnou načti `MEMORY.md` a `STATE.md`; po dokončení zaznamenej stav a změny. Produkce až po schválení, bez nasazení na Cloudflare.

## Povinné ověřování widgetů a rozložení – Paparazzi (schváleno 17. 12. 2026)

- **Každá úprava nativních widgetů, jejich stylu, rozměrů, umístění a rozložení ploch DASH 407 musí projít snímkovými testy Paparazzi ze stejného zdrojového kódu (větev/commit) jako připravované APK.** Nestačí webový Sandbox, obrázkový návrh ani úspěšná kompilace.
- Pokrýt jednotlivé dotčené widgety, celé rozložení Domů a dalších dotčených ploch v cílovém rozlišení autorádia 768 × 1024 (i skutečné výšce dostupné pod systémovými/OEM lištami). Ověřit relevantní stavy, velikosti a dlouhé texty, prázdné/nedostupné hodnoty, čitelnost, zarovnání, ořez, překryvy a správné rozmístění. Použít reprezentativní testovací data, ne soukromá data uživatele.
- Zkontrolovat výsledek snímkových testů, **skutečně otevřít a vizuálně zkontrolovat nativní PNG**, porovnat s předchozím schváleným snímkem nebo cílovou předlohou a opravit zjištěné nedostatky; zopakovat test. Chybějící či neúspěšný snímek je nesplněná kontrola i při zeleném workflow.
- K testovacímu APK doložit revizi kódu, verzi, výsledek testů a nativní obrazový náhled z Paparazzi. Bez splnění této kontroly neoznačovat widgety/rozložení za ověřené a nepředávat návrh k produkčnímu schválení.
- Paparazzi ověřuje nativní vykreslení a rozložení; interakce, Bluetooth, CAN/MCU, systémové/OEM lišty a fyzické chování rádia vyžadují navíc odpovídající jednotkové/integrační a HW testy. Výsledky jasně oddělovat. Nejde o náhradu testu skutečného autorádia.

Další dlouhodobá rozhodnutí a omezení viz [MEMORY.md](MEMORY.md).
