# DASH 407 – pravidla aktualizací

## Automatické aktualizace

- Sandbox načítá `version.json` relativně k otevřené stránce. Hlavní verze na GitHub Pages používá soubor v kořeni repozitáře. `js/sandbox.js` porovnává `version` a při shodě `build` s hodnotami `APP_VERSION` a `APP_BUILD` v `js/core.js`. Sestavení je celé číslo a `notes` musí být pole. Hodnota `radioVersion` nabídku stažení PWA neřídí.
- Při vydání PWA sladit údaje v `version.json` a `js/core.js`, změnit název mezipaměti `CACHE` v `sw.js` a publikovat je společně s upraveným kódem. Kontrola probíhá po spuštění, při návratu do popředí a každých 30 minut.
- Android používá `Updater.kt`. Jednou po spuštění procesu a při ruční kontrole porovná číselné části tagu posledního stabilního vydání na GitHubu s `BuildConfig.VERSION_NAME`. Vyžaduje soubor APK. Základ verze určuje `app/build.gradle.kts`, výsledný název a tag nastavuje `.github/workflows/build.yml`.


## Bluetooth telefon – poznatky z porovnání 16. 12. 2026

- v3.0 předávala ACTION_CALL/ACTION_DIAL bez vlastního sledování hovorů; vlastní panel a polling AudioManageru byly přidány ve v4.3. Verze 4.7.1 používá oznámení z důvěryhodné aplikace telefonu, nikoli Telecom ani klávesu sluchátka.
- U proprietárního BT telefonu Hizpo nelze bez potvrzeného oznámení vydávat stav nebo akci za ověřenou. Návrh 4.7.2: nativní výchozí režim, opt-in lišta DASH; schválení až po testu HW.
- Náhled návrhu se považuje za vydaný pouze při porovnání celého čísla verze; shoda major/minor nestačí.

## Ověřená zkušenost z fyzického testu 17. 12. 2026

- APK 4.7.1.46.0-test na rádiu problém s černou obrazovkou NEVYŘEŠILO ani s vypnutým pozorováním hovorů. Neprohlašovat předchozí BT návrh za funkční. Příčina čeká na logcat a izolaci OEM aplikace bez DASH.
- PWA a nativní Android mají oddělené implementace; shoda vzhledu ani samotné úspěšné sestavení není ověření fyzické funkce. Vždy doložit konkrétní SHA, versionName, versionCode, snímek skutečného nativního kódu a následně HW test. Uživatelské widgety a kontakty nemažeme při testu; předvolba musí mít obnovu nebo souhlas.
- Nezaměňovat Android navigační lištu s vlastní OEM klimatizací. Přímé ovládání vozu musí používat ověřené rozhraní rádia, nikdy jen simulované hodnoty. Diagnostické záznamy nezveřejňovat s kontakty nebo telefonními čísly.

- Pro snímky nových widgetů spouštět Paparazzi ze stejné větve jako APK, nikoli náhled ze Sandboxu nebo produkční main; při volání rememberLauncherForActivityResult v preview musí mít Paparazzi izolovaný ActivityResult registr. Kontrolovat nejen výsledek workflow, ale reálnou existenci a obsah konkrétního snímku (volitelný krok může selhat). Test2 je diagnostický, bez schválení HW.
