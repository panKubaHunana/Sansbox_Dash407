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


## 16. 12. 2026 – Návrh opravy BT hovorů 4.7.2

- Produkční základ c303591, stabilní APK v4.7.1.46; návrh Android ve větvi navrh-4.7.2, commit ac5c1f7. Kontrola návrhu: https://github.com/panKubaHunana/Dashboard_Peugeot_407/actions/runs/49763245251 .
- Nový náhled `navrh/` kopíruje současné rozložení se samostatným tlačítkem Telefon. Simuluje příchozí, odchozí, přijatý a ukončený hovor včetně ukončení protistranou; nikdy nepředává číslo do `tel:`.
- Kořen 4.7.2 build 13 opravuje porovnání celého čísla verze návrhu (dosud jen major/minor). Produkce rádia zůstává beze změny. Cloudflare neaktualizujeme.
- Známá chyba: pád rádia na konci hovoru. Oprava skutečného firmware zatím neověřena; test na stojícím vozidle v nativním režimu, pak volitelná lišta DASH. Při zamrznutí získat logcat/ANR bez kontaktů.

- Ověření živého náhledu GitHub Pages: 16. 12. 2026 zobrazeno tlačítko Telefon; příchozí hovor → přijmout → ukončení protistranou → opět nečinný telefon. Odchozí z fiktivního kontaktu → přijetí → ukončit → nový hovor fungují. Syntaktická kontrola upraveného JS a test přechodů stavu/porovnávání verzí prošly. Android: krok Kompilace v Actions 49763245251 úspěšný; tvorba APK artefaktu zatím probíhá.
- Návrh má PWA build 14 (kořen build 13), aby po případném schválení nebyla verze pro PWA nižší. Bez produkčního sloučení.

## Výsledek sestavení 16. 12. 2026

- Kontrola návrhu [#35](https://github.com/panKubaHunana/Dashboard_Peugeot_407/actions/runs/49763245251), zdrojový commit `ac5c1f7dcd30904f8ad9d5da0ca7dc79f31c7aa7`: SUCCESS; Kotlin/R8 sestavení i task testDebugUnitTest/recordPaparazziDebug dokončeny. Artefakt `Dash407-navrh-apk` (ID 16981447860, platnost do 23. 12. 2026) stažen a zkontrolován.
- APK `DASH407_4.7.2_BT_TEST.apk`: 3 983 418 B, applicationId `cz.kuba.dash407`, versionName `4.7.1.46.0-test`, versionCode 46, SHA-256 `c7577c5ae8786efff95a803148da7dd29f6bcb5ab9e5207133c869957335eb6a`. Integrita ZIP/APK a kryptografický v2 podpis včetně digestu obsahu ověřeny, shoda certifikátu s již nainstalovaným APK na konkrétním rádiu zatím neověřena.
- Skutečné BT volání a černá obrazovka: stále čeká na HW test. Produkční main a stabilní release v4.7.1.46 beze změny. Bez nasazení na Cloudflare.

## 17. 12. 2026 – verze 5.0

- Hlavní Sandbox zobrazuje novou lištu s pěti zkratkami a ovládáním hlasitosti. V Chromu prošlo všech sedm tlačítek ve dvou velikostech okna.
- [Ostré vydání pro rádio](https://github.com/panKubaHunana/Dashboard_Peugeot_407/releases/tag/v5.0) má stejný podpis jako 4.7.1.46 a vyšší instalační číslo 47. [Test na Androidu 10](https://github.com/panKubaHunana/Dashboard_Peugeot_407/actions/runs/50004984215) ověřil všech sedm tlačítek, tři testovací aplikace v plovoucích oknech, hlasitost médií a obě obrazovky. Další krok je zkouška v konkrétním autorádiu.

## 17. 12. 2026 – výsledek fyzického testu: NEPROŠEL

- Rádio podle uživatele mělo APK `4.7.1.46.0-test`, nativní režim (experimentální lišta vypnutá) stále končí černou obrazovkou; okno hovoru a ovládání chybí. Předchozí návrh se nesmí schválit jako opravený.
- Foto/video ukazuje staré kruhové kontakty, rychloměr s obloukem, svislý vůz, Knihu vozu a bílou OEM lištu klimatizace; v obraze je také nový dok. Při vytáčení je vidět hláška o předání telefonu, nikoli důkaz aktivního spojení. Číslo APK na fotografii není doložené, potvrzená verze pochází od uživatele.
- PWA 5.0 build 16 je prototyp; vizuální změny PWA z 16. 12. se automaticky nepřenesly do Kotlinu. V5.0 (main f801b718) přidalo nativní dok a neobsahovalo BT návrh ac5c1f7.
- Nový čistý testovací [návrh 5.0.1](https://github.com/panKubaHunana/Dashboard_Peugeot_407/tree/navrh-5.0.1-radio), zdroj `169e23b`, přidává nativní kovové widgety a volitelnou předlohu Domů (s obnovou původního rozložení), fallback doku na normální otevření aplikace, zachovává volitelnou BT lištu a loguje životní cyklus/předání hovoru bez kontaktních dat. [Kontrola](https://github.com/panKubaHunana/Dashboard_Peugeot_407/actions/runs/50062657591) – stav ověřit v Actions, dokud neskončí.
- Příčinu úplného zamrznutí nelze potvrdit z videa. Zdrojem může být interakce se službou horní lišty, automatickým návratem DASH na obrazovku, nebo OEM telefon/firmware. Nutný izolovaný hovor s DASH zcela ukončeným a logcat (uživatel může zkusit ADB), včetně ověření reakce na fyzické ovladače. Test pouze ve stojícím autě.
- OEM HVAC není obyčejná Android navigační lišta; funkční náhrada vyžaduje ověřený výrobní interface; nepoužívat simulaci k potvrzení funkčního CAN/MCU. Hlasitost musí potvrdit konkrétní HW.
- Priorita: hovor a bezpečné obnovení po zavěšení; potom verze, nativní předloha, všech 7 tlačítek doku, původní klimatizace. Žádné schválení, produkční vydání ani Cloudflare.

## 17. 12. 2026 – dokončený nativní test 5.0.1.47-test2

- Zdroj `c6df3f75be75258c7bc6f586b902fa5e71c8c27b`, [Actions #41](https://github.com/panKubaHunana/Dashboard_Peugeot_407/actions/runs/50064621322): SUCCESS, Kotlin/R8 a jednotkové testy prošly. Nativní snímek Paparazzi vytvořen, vizuálně zkontrolován; zobrazuje celou předlohu Domů a dok, bez OEM HVAC a služby horní lišty. Údaje v něm jsou ukázkové.
- APK `DASH407_5.0.1_RADIO_TEST.apk`, 4 017 342 B, manifest `cz.kuba.dash407`, versionName `5.0.1.47-test2`, versionCode 47, SHA-256 `b8cf3854a78c1195770790189dba8227cdd47a4a5b457fd75fc59cac74d72066`. Integrita ZIP, APK v2 kryptografický podpis a digest obsahu ověřeny; certifikát shodný s předchozím testovacím APK. Uložen APK a PNG do souborů uživatele.
- Předchozí interní test1 měl oříznuté teploty v kompaktní předpovědi; test2 je opravil. Volitelná nativní předloha z Nastavení > Widgety. Test2 ještě NENÍ ověřen na fyzickém rádiu a NEŘEŠÍ potvrzeně černý displej při telefonu; viz [test a diagnostika](RADIO_TEST_5.0.1.md).
- Produkční main f801b718 a latest v5.0 beze změny. PWA kód/verze nezměněny, Cloudflare bez nasazení.

## 17. 12. 2026 – nové závazné pravidlo testování

- Uživatel schválil povinné nativní snímkové testy Paparazzi pro každou změnu widgetů a rozmístění; podmínky jsou v MEMORY.md a AGENTS.md. Změna pouze dokumentace, APK, zdrojový kód, verze a Cloudflare beze změny. Fyzický BT/HW test nadále čeká.

## 19. 12. 2026 – Sandbox vrácen na 3.0 (na Kubovo přání)

- Kořen Sandboxu = webová aplikace ze sandbox commitu `3e43b90` („Sandbox 3.0 – schválený návrh je v rádiu“), odpovídá vydání Dash 407 v3.0 (tag `v3.0`, `697a67f`). Proti originálu jen dvě technické úpravy: `sw.js` (nová mezipaměť `sbx407-3.0-obnova-b1`, stahování mimo HTTP cache) a `js/core.js` (vlastní klíč úložiště `sbx407_v30_obnova`, aby 3.0 nepadala na uloženém stavu 5.x).
- Předchozí stav (kořen 5.0 build 16 + `navrh/` 5.2) je celý ve větvi `zaloha-sandbox-5.0` (`fcf7d6e`). Složky `navrh/` (5.2), `meridian/`, `designy/`, `test-spodni-lista/` a dokumentace zůstaly beze změny.
- Rádio ani repozitář Dashboard_Peugeot_407 se neměnily. Pozor: `promote.yml` přesune `navrh/` 5.2 do kořene, jakmile v rádiu vyjde tag v5.2 nebo vyšší.
- Návrat na 5.0: `git checkout zaloha-sandbox-5.0 -- .` v kořeni main, commit a push (nebo obnovit main na `fcf7d6e`).

## 24. 12. 2026 – Sandbox 6.0.3 sestavení 2: ukázka okna hovoru (návrh 6.0.4)

- Nový `js/hovor.js` a styl `#callbar`: okno hovoru pod horní lištou (jméno, délka, Zavěsit, Přijmout, křížek). Jen ukázka, nic neovládá; Rychlá volba dál otevírá `tel:`.
- Vyzkoušení: Nastavení › Okno hovoru (návrh 6.0.4). Playwright: vytáčení, běh délky, zavěšení, přijetí, křížek a změna plochy prošly.
- Rádio: větev `navrh-6.0.4` v Dashboard_Peugeot_407, NEVYDÁNO, čeká na Kubovo schválení. Číslo verze Sandboxu zůstává 6.0.3 jako v rádiu.

## 29. 12. 2026 – návrh 6.8 (čeká na schválení)

- Složka `navrh/`: nová spodní lišta a hodnoty Trip 1 / Trip 2, rádio ve větvi `navrh-6.8`. Kořen zůstává 6.7.
- Obrázky lišty vyrábí `tools/spodni-lista.js`. Po schválení doplnit do `FILES` v `sw.js`: `assets/spodni_lista_ikony.png` a čtyři `assets/carlito-*.woff2` (do té doby by na nich instalace mezipaměti spadla).
