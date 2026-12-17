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
