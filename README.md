# BMX474 – sportovní deník

Aplikace pro zápis tréninků. Tréninky se **diktují**, ukládají se do **tabulky Google na Disku** a aplikace běží na adrese:

**https://theodorcollino.github.io/BMX474/**

Jak to do sebe zapadá:

| Část | Kde je | K čemu je |
|---|---|---|
| `index.html` | GitHub, repozitář BMX474 | Celá aplikace: vzhled, diktování, statistiky. GitHub Pages z něj dělá webovou adresu. |
| `Code.gs` | Google Apps Script u tabulky na Disku syna | Malý „server“, který zapisuje tréninky do tabulky. |
| Tabulka „BMX474“ | Google Disk táty (zkušební tabulka a samostatná tabulka pro syna) | Data. Dají se prohlížet i ručně opravovat. |

Data nejsou na GitHubu. Na GitHubu je jen aplikace, takže ji můžete upravovat a sdílet bez obav o tréninky.

---

## 1. Napojení na Google Disk (jednou, asi 10 minut, nejlíp na počítači)

Udělej to ve svém (tátově) účtu Google. Pro syna pak znovu, s novou tabulkou, viz kapitola 6. Dětský účet pod 13 let Apps Script nepovolí.

1. Otevři [drive.google.com](https://drive.google.com) → **Nový → Tabulky Google**. Pojmenuj ji **BMX474**.
2. V tabulce klikni **Rozšíření → Apps Script**.
3. V souboru **Code.gs** smaž všechno a vlož celý obsah souboru `Code.gs` z GitHubu. Klikni **Uložit** (disketa).
4. **Nasadit → Nové nasazení** → ozubené kolečko → **Webová aplikace**:
   - **Spustit jako:** Já
   - **Kdo má přístup:** Kdokoli
   - **Nasadit**.

   „Kdokoli“ je nutné, aby se aplikace z GitHubu dostala ke skriptu. Bez tajného kódu z dalšího kroku ale skript nikomu nic neukáže.
5. Google se zeptá na oprávnění: **Autorizovat přístup** → vyber svůj účet → „Google tuto aplikaci neověřil“ → **Rozšířené → Přejít na projekt (nebezpečné)** → **Povolit**. U vlastních skriptů je to normální.
6. Zkopíruj **adresu webové aplikace** (končí na `/exec`) a vlož ji v Code.gs nahoře mezi uvozovky do řádku `var ADRESA_SKRIPTU = '';`. Ulož.
7. Nahoře v liště vyber funkci **odkazProTelefon** a klikni **Spustit**. Dole v protokolu se objeví dlouhý odkaz začínající `https://theodorcollino.github.io/BMX474/#pripojit=`.
8. Ten odkaz si pošli do telefonu (třeba e-mailem sobě) a **otevři ho v telefonu**. Vpravo nahoře v aplikaci se objeví zelené **Na Disku**. Hotovo.

Odkaz obsahuje tajný kód. Nikomu ho neposílej. Kdyby unikl, spusť ve skriptu funkci **zmenitTajnyKod** a otevři nový odkaz.

Odkaz jde vložit i ručně: v aplikaci **Nastavení → Google Disk → Odkaz pro telefon → Připojit**.

## 2. Ikona na ploše telefonu

Otevři odkaz z kroku 8 a pak:

- **iPhone (Safari):** tlačítko Sdílet (čtvereček se šipkou) → **Přidat na plochu**.
- **Android (Chrome):** tři tečky vpravo nahoře → **Přidat na plochu** / **Instalovat aplikaci**.

## 3. Jak se aplikace používá

- Oranžové tlačítko **Nadiktuj trénink** hned poslouchá. Prostě řekni, co jsi dělal. Aplikace z věty pozná sport, délku, vzdálenost, den, náročnost i pocit a vyplní to. Zkontroluješ a klepneš na **Uložit**. Celá věta se uloží jako poznámka.
  Příklady:
  - „Dneska BMX na pumptracku hodinu a půl, těžký, cítil jsem se super.“
  - „Včera jsem běžel deset kilometrů za padesát minut.“
  - „V pondělí posilovna 45 minut v klidu.“
- Když něco nepozná, napíše to („Nepoznal jsem délku“). Doplníš to klepnutím níž ve formuláři, nebo to řekneš znovu.
- Klepnutím na trénink v seznamu ho upravíš nebo smažeš (smazání jde hned vrátit).
- **Přehled:** týdenní cíl, dny v řadě, graf 7 dní. **Statistiky:** 8 týdnů, čas podle sportů, rekordy. **Nastavení:** jméno, cíl, sporty, vzhled, Google Disk, záloha.
- Bez signálu se tréninky uloží v telefonu (nahoře oranžové **Čeká na signál**) a na Disk odejdou samy.

**iPhone:** Safari česky diktovat přímo v aplikaci neumí, proto se po klepnutí na tlačítko otevře klávesnice. Klepni na **mikrofon vpravo dole na klávesnici** a mluv. Diktování musí být zapnuté: Nastavení → Obecné → Klávesnice → **Zapnout diktování**, a v Klávesnicích musí být **čeština** (při diktování přepni jazyk klávesnice na češtinu).

**Android:** aplikace poslouchá sama, při prvním použití povol mikrofon. Kdyby nešel, otevře se klávesnice a stačí zmáčknout mikrofon na ní (v Gboardu musí být přidaná čeština).

## 4. Úpravy aplikace

Aplikace je jeden soubor `index.html` v repozitáři BMX474. Po každé změně na GitHubu se adresa aplikace sama aktualizuje do 1–2 minut. Data v tabulce se úpravou nesmažou.

**Úprava přímo na GitHubu:** otevři `index.html` → tužka (Edit) → změň → **Commit changes**.

**Úprava přes Gemini (nebo jinou AI):**
1. Dej AI soubor `index.html` a napiš, co chceš změnit, a k tomu tuhle větu:
   > Je to jednosouborová webová aplikace na GitHub Pages. Nech beze změny část „Google Disk“ (funkce gcall, push, flush, loadFromCloud) a formát dat. Diktovanou větu rozpoznává funkce `rozumej`, slova pro sporty jsou v `SPORT_SLOVA`. Pošli mi celý upravený soubor.
2. Na GitHubu otevři `index.html` → tužka → smaž obsah, vlož nový → **Commit changes**.
3. Když se něco rozbije: na GitHubu u souboru klikni **History**, otevři předchozí verzi a vrať ji. Nebo napiš Claudovi.

Nová pole (např. „tep“) se do tabulky uloží, jen když se upraví i `Code.gs`. Po změně Code.gs je potřeba v Apps Script dát **Nasadit → Spravovat nasazení → tužka → Verze: Nová verze → Nasadit**. Adresa i odkaz zůstanou stejné.

## 5. Když něco nejde

| Co vidíš | Co dělat |
|---|---|
| „Je nám líto, ale soubor momentálně nelze otevřít“ při otevírání Apps Script | V prohlížeči jsi přihlášený do víc účtů Google. Otevři anonymní okno, přihlas se jen svým účtem a zkus to znovu. |
| Nahoře oranžové **Čeká na signál** | Není internet. Tréninky počkají v telefonu a odešlou se samy. |
| Nahoře **Odpojeno** a „Odkaz už neplatí“ | Ve skriptu se změnil tajný kód. Spusť znovu **odkazProTelefon** a nový odkaz otevři v telefonu. |
| Změna v tabulce není vidět v aplikaci | Nastavení → **Načíst znovu z Disku**. |
| iPhone: na klávesnici není mikrofon | Nastavení → Obecné → Klávesnice → Zapnout diktování. |
| iPhone: diktuje anglicky | Na klávesnici přepni jazyk (ikona zeměkoule) na češtinu a diktuj znovu. |
| Android: mikrofon nereaguje | Povol mikrofon pro Chrome v nastavení telefonu, nebo použij mikrofon na klávesnici. |
| Ikona na ploše po připojení ukazuje prázdný deník | Smaž ikonu a přidej ji znovu až po otevření odkazu z kroku 8. |

## 6. Předání synovi

Synův účet Google je dětský (pod 13 let), a v něm Google Apps Script nepovolí. Proto **tabulka a skript pro syna běží v tátově účtu**. Synův telefon k tomu žádný účet Google nepotřebuje: odkaz pro telefon obsahuje vlastní tajný kód.

Každý má vlastní tabulku a vlastní odkaz. Aplikace na GitHubu je pro oba stejná.

1. **Neposílej synovi svůj zkušební odkaz.** Zapisoval by do tvé zkušební tabulky.
2. Ve **svém** účtu Google projdi znovu kapitolu 1, ale založ **novou** tabulku, třeba **BMX474 – syn**, a v ní nový Apps Script (Rozšíření → Apps Script) se stejným `Code.gs`. Nová tabulka má vlastní nasazení, vlastní adresu `/exec` i vlastní tajný kód, takže se s tou zkušební nepomíchá.
3. V novém skriptu vlož novou adresu `/exec` do `ADRESA_SKRIPTU`, spusť **odkazProTelefon** a nový odkaz pošli synovi.
4. Syn otevře odkaz v Safari (nebo Chrome) ve svém telefonu, ověří zelené **Na Disku** a přidá si ikonu na plochu (kapitola 2).
5. Volitelně: tabulku **BMX474 – syn** mu můžeš nasdílet jen pro čtení (Sdílet → jeho e-mail → Čtenář), ať si tréninky prohlédne i v Tabulkách. Zapisuje dál jen přes aplikaci.

Pokud jsi zkoušel ve stejném telefonu, který dostane syn, stačí otevřít synův odkaz. Aplikace se přepne na jeho tabulku a tvoje zkušební tréninky do ní nepřenese.

Úpravy aplikace na GitHubu se projeví u vás obou. Když upravíš `Code.gs`, je potřeba ho vložit a znovu nasadit (Spravovat nasazení → Nová verze) v **obou** tabulkách.
