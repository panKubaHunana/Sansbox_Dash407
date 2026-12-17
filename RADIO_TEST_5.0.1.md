# DASH 407 – test autorádia a diagnostika Bluetooth (17. 12. 2026)

## Stav
- Uživatel nahlásil selhání testu 4.7.1.46.0-test i s vypnutou experimentální lištou.
- Ve verzi 3.0 (697a67f) QuickDial předal ACTION_CALL/ACTION_DIAL systému; bez CallState, CallBar, TopBarService a AutoStart. Porovnání v3.0…v5.0 (f801b718) zahrnuje 40 commitů. V novém kódu jsou CallState, CallSession, CallBar, TopBarService a AutoStart přidané, Bars a QuickDial upravené. Přesná příčina black screen ovšem není prokázána.
- Všechny pokusy provádět pouze ve stojícím vozidle. Při zamrznutí pokusy opakovat jen s připojeným sběrem diagnostiky.

## A. Oddělit telefon rádia od DASH
1. V aktuálně instalovaném testu vypnout v Nastavení > Chování aplikace horní lištu DASH a automatické otevření.
2. Pokud je DASH výchozí spouštěč Domů, zvolit dočasně původní spouštěč výrobce (pokud dostupný), v Android > Aplikace > DASH 407 zvolit Vynutit ukončení. Neodinstalovávat a nečistit data.
3. V originální aplikaci Bluetooth zahájit hovor, ověřit okno, ukončení na rádiu a protistranou. Poznamenat, zda černý displej znamená jen ztrátu obrazu nebo nereagují ani fyzické ovladače.
4. Pokud bez DASH hovor funguje, spustit DASH s vypnutým pozorováním hovorů/horní lištou/autostartem. Následně zkoušet každou z těchto funkcí zvlášť. Pokud zamrzne i bez DASH, je nutné analyzovat OEM telefon/firmware, ne jen widget.

## B. ADB logcat z Windows (bez root)
- Nástroj Android SDK Platform-Tools: https://developer.android.com/tools/releases/platform-tools
- Otevřít Možnosti pro vývojáře v Androidu rádia (pokud je firmware zpřístupňuje) a povolit USB ladění; použít datový port. Alternativně bezdrátové ladění s párováním v soukromé síti, pokud je v rádiu dostupné (viz https://developer.android.com/tools/adb). Neaktivovat nezabezpečený trvalý ADB přístup.
- Ve složce platform-tools otevřít PowerShell:
```powershell
.\adb.exe devices
.\adb.exe logcat -b all -v threadtime > DASH407-logcat.txt
```
- Potvrdit důvěryhodný počítač v rádiu; před testem musí být stav device. Spustit logcat před hovorem a nechat okno běžet.
- Po reprodukci chyby, pokud rádio/režim ADB ještě odpovídá, lze ve druhém PowerShellu:
```powershell
.\adb.exe shell dumpsys window > DASH407-window.txt
.\adb.exe shell dumpsys power > DASH407-power.txt
.\adb.exe shell dumpsys activity activities > DASH407-activity.txt
```
- Ukončit logcat Ctrl+C, poznamenat čas a typ hovoru. Záznam může obsahovat osobní údaje: před předáním je anonymizovat; neposílat jej do veřejných GitHub issues. Nový test zapisuje rovněž tagy Dash407Diag a Dash407Call bez kontaktních dat. Po testu opět vypnout ladění.

## C. Nativní předloha – test vizuálu samostatně
- V testovacím APK založeném přímo na 5.0: Nastavení > Widgety > Předloha Domů – kov > Použít rozložení z předlohy. Záloha původních widgetů Domů, tlačítko Obnovit původní widgety Domů. Kontakty a ostatní stránky se nemění.
- Ověřit všech sedm tlačítek doku. Pokud aplikace nepodporuje plovoucí okno, má se otevřít standardně na celou obrazovku (pokud je nainstalovaná).
- Hlasitost závisí na OEM. Bílá lišta HVAC výrobce zůstává, dokud není ověřeno správné rozhraní k jejímu nahrazení. Nevyžadovat vypnutí klimatizace pro vizuální test.
- Snímek Paparazzi je render skutečných nativních widgetů s fiktivními daty; bez služby horní lišty a OEM klimatizace a bez důkazu HW funkce.
- Před uvolněním musí projít fyzický test při příchozím/odchozím hovoru, zavěšení oběma stranami, návrat na plochu a nový hovor, kontrola stávajících kontaktů a dat a sedm akcí doku. Žádné produkční vydání do schválení.

## 17. 12. 2026 – dokončený nativní test 5.0.1.47-test2

- Zdroj `c6df3f75be75258c7bc6f586b902fa5e71c8c27b`, [Actions #41](https://github.com/panKubaHunana/Dashboard_Peugeot_407/actions/runs/50064621322): SUCCESS, Kotlin/R8 a jednotkové testy prošly. Nativní snímek Paparazzi vytvořen, vizuálně zkontrolován; zobrazuje celou předlohu Domů a dok, bez OEM HVAC a služby horní lišty. Údaje v něm jsou ukázkové.
- APK `DASH407_5.0.1_RADIO_TEST.apk`, 4 017 342 B, manifest `cz.kuba.dash407`, versionName `5.0.1.47-test2`, versionCode 47, SHA-256 `b8cf3854a78c1195770790189dba8227cdd47a4a5b457fd75fc59cac74d72066`. Integrita ZIP, APK v2 kryptografický podpis a digest obsahu ověřeny; certifikát shodný s předchozím testovacím APK. Uložen APK a PNG do souborů uživatele.
- Předchozí interní test1 měl oříznuté teploty v kompaktní předpovědi; test2 je opravil. Volitelná nativní předloha z Nastavení > Widgety. Test2 ještě NENÍ ověřen na fyzickém rádiu a NEŘEŠÍ potvrzeně černý displej při telefonu; viz [test a diagnostika](RADIO_TEST_5.0.1.md).
- Produkční main f801b718 a latest v5.0 beze změny. PWA kód/verze nezměněny, Cloudflare bez nasazení.
