# DASH 407 – pravidla aktualizací

## Automatické aktualizace

- Sandbox načítá `version.json` relativně k otevřené stránce. Hlavní verze na GitHub Pages používá soubor v kořeni repozitáře. `js/sandbox.js` porovnává `version` a při shodě `build` s hodnotami `APP_VERSION` a `APP_BUILD` v `js/core.js`. Sestavení je celé číslo a `notes` musí být pole. Hodnota `radioVersion` nabídku stažení PWA neřídí.
- Při vydání PWA sladit údaje v `version.json` a `js/core.js`, změnit název mezipaměti `CACHE` v `sw.js` a publikovat je společně s upraveným kódem. Kontrola probíhá po spuštění, při návratu do popředí a každých 30 minut.
- Android používá `Updater.kt`. Jednou po spuštění procesu a při ruční kontrole porovná číselné části tagu posledního stabilního vydání na GitHubu s `BuildConfig.VERSION_NAME`. Vyžaduje soubor APK. Základ verze určuje `app/build.gradle.kts`, výsledný název a tag nastavuje `.github/workflows/build.yml`.
