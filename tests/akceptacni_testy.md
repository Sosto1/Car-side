# Akceptační testy podle use case diagramů — Car-side

Dokument popisuje, jak ověřit, že aplikace Car-side **v1.0.0** odpovídá [use case diagramům](../diagrams/usecase-diagram/usecase_dokumentace.md).
Ke každému diagramu obsahuje:

1. **přehled případů užití** — aktér, vazby «include» / «extend», stav implementace a čísla testů,
2. **scénář ověření diagramu** — doporučený průchod aplikací, který prověří celý diagram,
3. **akceptační testy** ve tvaru *Dáno / Když / Pak*.

Na konci je **matice pokrytí**, **seznam odchylek** diagramů od implementace a **odškrtávací formulář** pro protokol akceptace.

Automatické testy spouští **testovací aplikace** v [`tests/test-app/`](test-app/), která ovládá skutečné UI aplikace. Ta má na konci vlastní interaktivní odškrtávací formulář, který jde vytisknout nebo exportovat do Markdownu.

---

## Obsah

1. [Jak testy spustit](#1-jak-testy-spustit)
2. [Jak ověřit use case diagram](#2-jak-ověřit-use-case-diagram)
3. [Testovací data](#3-testovací-data)
4. [Rezervace](#4-rezervace--usecase_rezervacepuml)
5. [Správa rezervací](#5-správa-rezervací--usecase_spravarezervacipuml)
6. [Správa účtů](#6-správa-účtů--usecase_spravauctupuml)
7. [Provoz vozidla](#7-provoz-vozidla--usecase_provozvozidlapuml)
8. [Řidičský průkaz](#8-řidičský-průkaz--usecase_ridickyprumpuml)
9. [Historie jízd](#9-historie-jízd--usecase_historiejizdpuml)
10. [Digitální klíč](#10-digitální-klíč--usecase_digitalniklicpuml)
11. [Matice pokrytí](#11-matice-pokrytí)
12. [Zjištěné odchylky diagramů od implementace](#12-zjištěné-odchylky-diagramů-od-implementace)
13. [Odškrtávací formulář](#13-odškrtávací-formulář)

**Legenda:** 🤖 automatický test · ✋ ruční test · ✅ implementováno · 🟡 částečně · ⬜ neimplementováno ve v1.0.0

---

## 1. Jak testy spustit

### Testovací aplikace (automatické testy)

Potřeba: **Python 3** a prohlížeč. V kořenové složce projektu spusťte:

```bash
python tests/test-app/serve.py
```

Otevře se `http://127.0.0.1:8001/tests/test-app/index.html`. Tlačítkem **▶ Spustit automatické testy** proběhne všech 40 automatických testů (asi 5 s), jednotlivé diagramy a testy jde spouštět i samostatně. Režim **Tempo → Pomalu (sledovat)** zvýrazňuje každý klik, takže je v náhledu vidět, co test dělá.

Jak to funguje:

- Testovaná aplikace (`src/index.html`) běží v rámečku (iframe) na stejném originu. Testy klikají na tlačítka, vyplňují formuláře, vybírají termíny ve výběru data i v kalendáři a čtou, co se zobrazí — stejně jako uživatel.
- Před každým testem se načtou čistá testovací data (kapitola 3), nikdo není přihlášen. Testy se tak navzájem neovlivňují a nezávisí na dnešním datu.
- Dialogy `alert` a `confirm` se zaznamenají a potvrzovací dialogy se automaticky odsouhlasí.
- Testovací aplikace musí běžet přes `serve.py`. Otevřená přímo ze souboru (`file://`) nemůže iframe ovládat.

### Ruční ověření v aplikaci

```bash
python src/app.py          # http://localhost:8000
```

1. Ruční testy spouštějte **bez API serveru** (`node server/server.js`). Při běžícím serveru se načtou rezervace z `database.sqlite`, které mají pevná data a nemusí odpovídat scénářům.
2. Před každým testem klikněte dole na **Obnovit výchozí databázi**.
3. Přihlašujte se tlačítkem **Přihlásit se** → *Rychlé přihlášení (Demo profily)*, nebo e-mailem a heslem `heslo`.
4. Výsledek zapište do odškrtávacího formuláře (kapitola 13 nebo formulář v testovací aplikaci).

---

## 2. Jak ověřit use case diagram

Use case diagram je ověřený, když platí všechny čtyři body:

| Co ověřujeme | Jak | Příklad |
|---|---|---|
| **Aktéři a asociace** | Přihlásit se jako každý aktér. Ověřit, že má přístup ke svým případům užití a ne k cizím. | AT-REZ-18 (role), AT-HIS-04 (přístup k logu) |
| **Případ užití** | Alespoň jeden test hlavního (úspěšného) scénáře a u pravidel i negativní scénář. | AT-REZ-01 vs. AT-REZ-07 |
| **«include»** | Zahrnutý případ užití proběhne **při každém** spuštění základního. Ověřuje se negativním testem: když zahrnutá kontrola selže, selže i základní případ užití. | Vytvoření rezervace → Kontrola dostupnosti: AT-REZ-04, 05, 06 |
| **«extend»** | Rozšíření proběhne **jen za určité podmínky** a základní případ užití funguje i bez něj. | Vytvoření rezervace → oznámení: AT-SPR-03 |

Každý akceptační test má tvar:

- **Dáno** — výchozí stav (data, přihlášený uživatel),
- **Když** — co uživatel udělá,
- **Pak** — co musí aplikace zobrazit nebo uložit. Test je splněn, jen když platí všechna očekávání.

Případy užití, které v1.0.0 neumí (⬜), mají ruční test s cílovým chováním podle diagramu. V odškrtávacím formuláři se vyhodnotí jako **N/A**, dokud nebudou implementované.

---

## 3. Testovací data

**Demo účty** (heslo u všech `heslo`):

| Účet | Role | Ve scénářích |
|---|---|---|
| `jana.novakova@carside.cz` | Zaměstnanec | běžný zaměstnanec, má právě probíhající rezervaci Škoda Octavia 4AB 5678 |
| `petr.dvorak@carside.cz` | Zaměstnanec se zákazem řízení | čekající odvolání s přílohou, čekající rezervace Toyota Corolla 2GH 3456 |
| `lucie.horakova@carside.cz` | Zaměstnanec | zítra Volkswagen Passat 3CD 5678, dnes později Hyundai i30 8KL 3344, před 3 dny Škoda Octavia 4AB 1234 |
| `martin.kucera@carside.cz` | Správce vozového parku | schvalování, vozidla, vady |
| `admin@carside.cz` | Administrátor | uživatelé, role, odvolání |

**Vozidla použitá ve scénářích:**

| Vozidlo | SPZ | Stav ve výchozích datech |
|---|---|---|
| Toyota Corolla | 2GH 7890 | volné, 62 000 km — „čisté“ vozidlo pro úspěšné rezervace |
| Dacia Duster | 5IJ 7890 | volné — pro rezervaci delší než 3 dny |
| Volkswagen Passat | 3CD 5678 | zítra 09:00–15:00 rezervace Lucie (Potvrzeno) |
| Toyota Corolla | 2GH 3456 | za 2–6 dní rezervace Petra (Čeká na schválení) |
| Škoda Superb | 1HI 9988 | prošlá STK, otevřená vada „Nefunkční vyhřívání sedadla řidiče.“ |
| Hyundai i30 | 8KL 3344 | dnes později rezervace Lucie |
| Ford Transit Custom | 7EF 3411 | včera zamítnutá rezervace Jany |

**Úprava dat pro automatické testy.** Termíny rezervací jsou ve výchozích datech relativní k dnešku, ale data STK a ručení jsou pevná (`src/mock-data.js`). Testovací aplikace je proto před každým testem přepočítá: všechna vozidla mají STK i ručení platné rok dopředu, kromě **Škoda Superb 1HI 9988** (STK prošlá před 30 dny) a **Volkswagen Passat 3CD 9900** (STK končí za 10 dní, ručení prošlé před 5 dny). Při ručním testu na demo datech se tak může lišit hlavně přehled STK (AT-REZ-17) — podle dnešního data mohou mít prošlou STK i další vozidla.

---

## 4. Rezervace — `UseCase_Rezervace.puml`

![Use case diagram Rezervace](../diagrams/usecase-diagram/png/UseCase_Rezervace.png)

**Účel:** rezervace a kompletní správa sdílených vozidel. **Aktéři:** Zaměstnanec, Správce vozového parku, Administrátor.

| Případ užití | Aktér | Vazby | Stav | Testy |
|---|---|---|---|---|
| Vytvoření rezervace | Zaměstnanec | «include» Kontrola dostupnosti | ✅ | AT-REZ-01, 02, 03, 07 |
| Kontrola dostupnosti vozidla | (systém) | zahrnuto ve Vytvoření | ✅ | AT-REZ-04, 05, 06 |
| Zrušení / Úprava rezervace | Zaměstnanec, Správce (komukoliv) | — | 🟡 | AT-REZ-08, 09 |
| Převzetí a vrácení vozidla | Zaměstnanec | — | ⬜ | AT-REZ-10, 11 |
| Schvalování / Zamítání rezervací | Správce | — | ✅ | AT-REZ-12, 13 |
| Správa vozového parku (přidání auta, STK, servis) | Správce | — | ✅ | AT-REZ-14, 15, 16, 17, AT-PRV-04 |
| Správa uživatelů a přístupů | Administrátor | — | ✅ | AT-REZ-18, AT-UCT-03, AT-UCT-05 |

### Scénář ověření diagramu

1. **Zaměstnanec → Vytvoření rezervace.** Jana vytvoří krátkou rezervaci formulářem (AT-REZ-01) a kliknutím do kalendáře (AT-REZ-03).
2. **«include» Kontrola dostupnosti.** Jana zkusí obsazené vozidlo (AT-REZ-04), vozidlo s prošlou STK (AT-REZ-05) a druhé vozidlo ve stejném čase (AT-REZ-06). Pokaždé musí kontrola rezervaci zastavit, tím je ověřené, že se kontrola provádí vždy. Neplatné termíny ověří AT-REZ-07.
3. **Rezervace ke schválení.** Jana vytvoří rezervaci delší než 3 dny (AT-REZ-02).
4. **Správce → Schvalování / Zamítání.** Martin čekající rezervaci schválí (AT-REZ-12), v jiném běhu zamítne (AT-REZ-13).
5. **Správce → Zrušení rezervace komukoliv.** Martin zruší potvrzenou rezervaci Lucie a ověří, že se termín uvolnil (AT-REZ-08).
6. **Správce → Správa vozového parku.** Přidání vozidla (AT-REZ-14), úprava STK (AT-REZ-15), odebrání (AT-REZ-16), přehled STK a ručení (AT-REZ-17).
7. **Administrátor → Správa uživatelů a přístupů.** Každá role vidí jen své funkce (AT-REZ-18). Podrobně viz kapitola 6.
8. **Zaměstnanec → Převzetí a vrácení / vlastní úprava rezervace.** Ruční testy AT-REZ-09 až 11 (ve v1.0.0 N/A).

### Akceptační testy

#### AT-REZ-01 — Krátká rezervace (≤ 3 dny) se automaticky potvrdí
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana Nováková) · **UC:** Vytvoření rezervace

- **Dáno:** výchozí data, Jana je přihlášená.
- **Když:** ve formuláři *Nová rezervace* vybere **Toyota Corolla — 2GH 7890**, klikne na předvolbu **Zítra (08:00–17:00)** a na **Vytvořit rezervaci**.
- **Pak:** zobrazí se „Hotovo — rezervace vozidla Toyota Corolla byla automaticky potvrzena.“; v *Moje rezervace* přibude rezervace se stavem **Potvrzeno**; v *Oznámení* je zpráva o automatickém potvrzení.

#### AT-REZ-02 — Rezervace delší než 3 dny čeká na schválení správce
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana), Správce (Martin) · **UC:** Vytvoření rezervace

- **Dáno:** výchozí data, Jana je přihlášená.
- **Když:** vybere **Dacia Duster — 5IJ 7890**, začátek zítra 08:00, konec za 5 dní 17:00 a klikne na **Vytvořit rezervaci**. Poté se přihlásí správce Martin.
- **Pak:** zobrazí se „Termín přesahuje 3 dny — rezervace čeká na schválení správce vozového parku.“; v *Moje rezervace* má rezervace stav **Čeká na schválení**; správce ji vidí v panelu *Ke schválení*.

#### AT-REZ-03 — Výběr termínu kliknutím do kalendáře obsazenosti
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana) · **UC:** Vytvoření rezervace

- **Dáno:** výchozí data, Jana je přihlášená.
- **Když:** v *Kalendáři rezervací* zobrazí **Toyota Corolla — 2GH 7890** (v neděli přepne na další týden), klikne zítra do volného místa v 10:00 a poté na **Vytvořit rezervaci**.
- **Pak:** kalendář potvrdí výběr („Vybráno: …“); formulář se předvyplní vozidlem a termínem zítra 10:00–12:00 (výchozí délka 2 h); po odeslání je rezervace potvrzena a v kalendáři se zobrazí jako „Vaše rezervace“.

#### AT-REZ-04 — Obsazené vozidlo nelze v kolizním termínu rezervovat
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana) · **UC:** Kontrola dostupnosti vozidla («include»)

- **Dáno:** Volkswagen Passat — 3CD 5678 má zítra 09:00–15:00 potvrzenou rezervaci Lucie. Jana je přihlášená.
- **Když:** v kalendáři zobrazí Passat 3CD 5678, zvolí **Zítra (08:00–17:00)** a klikne na **Vytvořit rezervaci**.
- **Pak:** ve výběru vozidel je Passat označen „❌ (Obsazeno v tomto termínu)“ a nejde zvolit; po odeslání se zobrazí „Vozidlo Volkswagen Passat je v tomto termínu již rezervováno. …“ a žádná rezervace nevznikne.

#### AT-REZ-05 — Vozidlo s prošlou STK nelze rezervovat
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana) · **UC:** Kontrola dostupnosti vozidla («include»)

- **Dáno:** Škoda Superb — 1HI 9988 má prošlou STK. Jana je přihlášená.
- **Když:** prohlédne výběr vozidel, v kalendáři zobrazí Škoda Superb, zvolí **Zítra (08:00–17:00)** a klikne na **Vytvořit rezervaci**.
- **Pak:** Superb je ve výběru „❌ (Prošlá STK — Nelze rezervovat)“; kalendář ukazuje „Vozidlo má prošlou STK … a nelze jej rezervovat.“; odeslání skončí hláškou „Vozidlo Škoda Superb má prošlou STK … a nelze jej rezervovat!“.

#### AT-REZ-06 — Zaměstnanec nemůže mít ve stejném čase dvě vozidla
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana) · **UC:** Kontrola dostupnosti vozidla («include»)

- **Dáno:** Jana má právě probíhající rezervaci Škoda Octavia — 4AB 5678 (končí za 5 h). Jana je přihlášená.
- **Když:** vybere **Toyota Corolla — 2GH 7890**, začátek za 1 h, konec za 3 h a klikne na **Vytvořit rezervaci**.
- **Pak:** zobrazí se „V tomto časovém rozmezí již máte zarezervované jiné vozidlo. V jednom čase lze mít max 1 auto.“ a rezervace nevznikne.

#### AT-REZ-07 — Neplatný termín je odmítnut
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana) · **UC:** Vytvoření rezervace

- **Dáno:** Jana je přihlášená, ve formuláři je vybrána Toyota Corolla — 2GH 7890.
- **Když:** postupně odešle termíny a) včera 10:00–12:00, b) zítra 10:00–10:15, c) zítra 12:00–10:00.
- **Pak:** a) „Nelze vytvořit rezervaci v minulosti. …“, b) „Minimální časový blok půjčení je 30 minut.“, c) „Zkontrolujte prosím termín nebo zvolte dostupné vozidlo.“; žádná rezervace nevznikne.

#### AT-REZ-08 — Správce zruší potvrzenou rezervaci jiného zaměstnance a termín se uvolní
🤖 · ✅ · **Aktér:** Správce (Martin), Zaměstnanec (Jana) · **UC:** Zrušení / Úprava rezervace

- **Dáno:** Lucie má zítra 09:00–15:00 potvrzený Volkswagen Passat — 3CD 5678. Přihlášen je Martin.
- **Když:** v záložce **Všechny rezervace** klikne u Passatu 3CD 5678 na **Zrušit** a potvrdí dialog. Poté se přihlásí Jana a zvolí **Zítra (08:00–17:00)**.
- **Pak:** aplikace si vyžádá potvrzení; rezervace je v sekci *Zamítnuté a zrušené* se stavem **Zrušeno**; Lucie dostane oznámení „… byla zrušena správcem.“; Jana vidí Passat 3CD 5678 na zítřek jako „✅ (Dostupné)“.

#### AT-REZ-09 — Zaměstnanec upraví nebo zruší vlastní rezervaci
✋ · ⬜ · **Aktér:** Zaměstnanec · **UC:** Zrušení / Úprava rezervace

- **Dáno:** zaměstnanec má budoucí potvrzenou rezervaci.
- **Když:** v *Moje rezervace* zvolí u rezervace **Upravit** (nový termín / vozidlo), resp. **Zrušit**.
- **Pak:** úprava projde kontrolou dostupnosti a uloží se; zrušená rezervace přejde do stavu Zrušeno a termín se uvolní; zaměstnanec dostane oznámení.

> V1.0.0 v *Moje rezervace* chybí akce Upravit / Zrušit, zrušit umí jen správce (AT-REZ-08). Cílové chování popisuje aktivitní diagram *Zrušení / Úprava rezervace*.

#### AT-REZ-10 — Převzetí vozidla na začátku rezervace
✋ · ⬜ · **Aktér:** Zaměstnanec · **UC:** Převzetí a vrácení vozidla

- **Dáno:** zaměstnanec má potvrzenou rezervaci, jejíž začátek právě nastal.
- **Když:** u rezervace zvolí **Převzít vozidlo** a zadá počáteční stav tachometru (a paliva).
- **Pak:** rezervace přejde do stavu IN_PROGRESS, vozidlo do stavu „V provozu“ a stav tachometru se uloží.

> Neimplementováno ve v1.0.0 (viz aktivitní diagram *Převzetí a vrácení vozidla*).

#### AT-REZ-11 — Vrácení vozidla po skončení rezervace
✋ · ⬜ · **Aktér:** Zaměstnanec · **UC:** Převzetí a vrácení vozidla

- **Dáno:** zaměstnanec má převzaté vozidlo (rezervace IN_PROGRESS).
- **Když:** zvolí **Vrátit vozidlo**, zadá konečný stav tachometru a uvede, zda zjistil poškození.
- **Pak:** rezervace přejde do stavu COMPLETED; bez poškození je vozidlo „Dostupné“, s poškozením se založí hlášení vady a vozidlo je „Mimo provoz / vyžaduje servis“.

#### AT-REZ-12 — Správce schválí čekající rezervaci
🤖 · ✅ · **Aktér:** Správce (Martin) · **UC:** Schvalování / Zamítání rezervací

- **Dáno:** Petr má rezervaci Toyota Corolla — 2GH 3456 ve stavu Čeká na schválení. Přihlášen je Martin.
- **Když:** v panelu **Ke schválení** klikne u rezervace Petra na **Schválit**.
- **Pak:** panel ukazuje „Žádné požadavky ke schválení.“ a počítadlo 0; v záložce *Všechny rezervace* má rezervace 2GH 3456 stav **Potvrzeno**.

#### AT-REZ-13 — Správce zamítne čekající rezervaci
🤖 · ✅ · **Aktér:** Správce (Martin) · **UC:** Schvalování / Zamítání rezervací

- **Dáno:** Petr má rezervaci Toyota Corolla — 2GH 3456 ve stavu Čeká na schválení. Přihlášen je Martin.
- **Když:** v panelu **Ke schválení** klikne u rezervace Petra na **Zamítnout**.
- **Pak:** rezervace zmizí z panelu *Ke schválení*; v *Všechny rezervace → Zamítnuté a zrušené* má stav **Zamítnuto**; Petr dostane oznámení „… byla zamítnuta.“

#### AT-REZ-14 — Správce přidá nové vozidlo a zaměstnanec si ho může rezervovat
🤖 · ✅ · **Aktér:** Správce (Martin), Zaměstnanec (Jana) · **UC:** Správa vozového parku

- **Dáno:** přihlášen je Martin, záložka **Vozový park**.
- **Když:** klikne na **+ Přidat nové vozidlo**, vyplní Škoda Fabia, SPZ 9TS 0001, Hatchback, Ostrava — centrála, STK a ručení za rok, 1000 km a klikne na **Uložit vozidlo**. Poté se přihlásí Jana.
- **Pak:** formulář se zavře a vozidlo 9TS 0001 je v tabulce vozového parku; Jana ho ve formuláři rezervace vidí jako „✅ (Dostupné)“.

#### AT-REZ-15 — Prošlá STK zadaná správcem vyvolá kritické upozornění a zablokuje vozidlo
🤖 · ✅ · **Aktér:** Správce (Martin), Zaměstnanec (Jana) · **UC:** Správa vozového parku (STK)

- **Dáno:** přihlášen je Martin.
- **Když:** v tabulce vozového parku klikne u Toyota Corolla — 2GH 7890 na **Upravit**, nastaví *Platnost STK do* na včerejší datum a uloží. Poté se přihlásí Jana.
- **Pak:** v tabulce je u vozidla „Prošlá“; v panelu *Kritická upozornění* je „Toyota Corolla (2GH 7890) má prošlou STK“; Jana vidí vozidlo jako „❌ (Prošlá STK — Nelze rezervovat)“.

#### AT-REZ-16 — Správce odebere vozidlo z flotily
🤖 · ✅ · **Aktér:** Správce (Martin) · **UC:** Správa vozového parku

- **Dáno:** Hyundai i30 — 8KL 3344 má dnes potvrzenou rezervaci Lucie. Přihlášen je Martin.
- **Když:** v tabulce vozového parku klikne u Hyundai i30 na **Smazat** a potvrdí dialog.
- **Pak:** aplikace si vyžádá potvrzení; vozidlo zmizí z tabulky i z dat a odstraní se i jeho rezervace.

#### AT-REZ-17 — Přehled STK a povinného ručení s filtry
🤖 · ✅ · **Aktér:** Správce (Martin) · **UC:** Správa vozového parku (STK)

- **Dáno:** testovací data z kapitoly 3: Škoda Superb 1HI 9988 má STK prošlou před 30 dny; Volkswagen Passat 3CD 9900 má STK za 10 dní a ručení prošlé před 5 dny; ostatní vozidla mají platnost rok dopředu. Přihlášen je Martin.
- **Když:** otevře záložku **STK / Ručení** a postupně přepne filtry *Vše*, *Pouze STK*, *Pouze Ručení*.
- **Pak:** *Vše* — červeně Superb (STK) a Passat 3CD 9900 (Ručení), oranžově Passat 3CD 9900 (STK, „zbývá 10 dní“); *Pouze STK* — jen 2 položky STK; *Pouze Ručení* — jen 1 položka ručení.

> Při ručním testu na demo datech závisí seznam na dnešním datu. Ověřte, že prošlé termíny jsou červeně, termíny do 30 dní oranžově a filtry ukazují jen zvolený druh.

#### AT-REZ-18 — Každá role vidí jen své funkce
🤖 · ✅ · **Aktér:** všechny role · **UC:** Správa uživatelů a přístupů (asociace aktérů)

- **Dáno:** nikdo není přihlášen.
- **Když:** postupně se přihlásí Jana (zaměstnanec), Martin (správce) a administrátor.
- **Pak:** nepřihlášený vidí jen uvítací panel; zaměstnanec vidí formulář rezervace bez správcovských panelů; správce vidí správu vozového parku bez správy uživatelů; administrátor vidí správu vozového parku i *Správa uživatelů a oprávnění*.

---

## 5. Správa rezervací — `UseCase_SpravaRezervaci.puml`

![Use case diagram Správa rezervací](../diagrams/usecase-diagram/png/UseCase_SpravaRezervaci.png)

**Účel:** pokročilá správa rezervací včetně kontroly způsobilosti řidiče a notifikací. **Aktéři:** Zaměstnanec, Správce vozového parku, Emailová notifikační služba.

Diagram zpřesňuje diagram *Rezervace*. Společné případy užití se ověřují testy z kapitoly 4, nové vazby testy AT-SPR.

| Případ užití | Aktér | Vazby | Stav | Testy |
|---|---|---|---|---|
| Vytvoření rezervace | Zaměstnanec | «include» dostupnost + způsobilost, «extend» oznámení | ✅ | AT-REZ-01, 02, AT-SPR-03 |
| Kontrola dostupnosti vozidla | (systém) | z Vytvoření i Úpravy | ✅ | AT-REZ-04, 05, 06 |
| Ověření způsobilosti uživatele (1 rok bez nehody) | (systém) | zahrnuto ve Vytvoření | 🟡 | AT-SPR-01, 02 |
| Zrušení / Úprava rezervace | Zaměstnanec, Správce | «include» Kontrola dostupnosti | 🟡 | AT-REZ-08, 09, AT-SPR-06 |
| Převzetí vozidla | Zaměstnanec | — | ⬜ | AT-REZ-10 |
| Vrácení vozidla | Zaměstnanec | — | ⬜ | AT-REZ-11 |
| Schvalování / Zamítání rezervací | Správce | «extend» oznámení | ✅ | AT-REZ-12, 13, AT-SPR-05 |
| Odeslání e-mailového oznámení o změně stavu | Emailová notifikační služba | «extend» z Vytvoření a Schválení | 🟡 | AT-SPR-03, 04 |

### Scénář ověření diagramu

1. **«include» Ověření způsobilosti.** Petr se zákazem řízení nesmí rezervovat (AT-SPR-01). Administrátor Janě odebere oprávnění a Jana pak také nesmí (AT-SPR-02).
2. **«include» Kontrola dostupnosti** z Vytvoření: AT-REZ-04 až 06. Z Úpravy: AT-SPR-06 (N/A).
3. **«extend» Oznámení při vytvoření.** Rezervace ke schválení pošle oznámení zaměstnanci i správci (AT-SPR-03). Rozšíření je podmíněné: krátká rezervace oznámení správci neposílá (AT-REZ-01).
4. **«extend» Oznámení při schválení.** Schválení se projeví v oznámeních zaměstnance (AT-SPR-04).
5. **Stavy rezervace.** Akce u rezervace odpovídají jejímu stavu (AT-SPR-05).
6. **Převzetí / Vrácení** — ruční testy AT-REZ-10 a 11 (N/A).

### Akceptační testy

#### AT-SPR-01 — Zaměstnanec se zákazem řízení nemůže vytvořit rezervaci
🤖 · ✅ · **Aktér:** Zaměstnanec se zákazem řízení (Petr Dvořák) · **UC:** Ověření způsobilosti («include»)

- **Dáno:** Petr má pozastavené oprávnění k řízení.
- **Když:** Petr se přihlásí a pokusí se vytvořit rezervaci.
- **Pak:** zobrazí se banner „🚫 Pozastaveno oprávnění k řízení“; tlačítko je neaktivní s textem „Řízení pozastaveno (Nelze rezervovat)“; kalendář je jen pro čtení („… kalendář je pouze pro čtení.“); žádná rezervace nevznikne.

#### AT-SPR-02 — Odebrání oprávnění k řízení se okamžitě projeví při rezervaci
🤖 · 🟡 · **Aktér:** Administrátor, Zaměstnanec (Jana) · **UC:** Ověření způsobilosti («include»)

- **Dáno:** přihlášen je administrátor.
- **Když:** v *Správa uživatelů a oprávnění* klikne u Jany na **Upravit**, odškrtne *Oprávněn řídit služební vozidla* a uloží. Poté se přihlásí Jana.
- **Pak:** v tabulce uživatelů je u Jany „Zákaz“; Jana vidí banner o pozastaveném oprávnění a tlačítko rezervace je neaktivní.

> Pravidlo „1 rok bez nehody“ systém neeviduje. Způsobilost posuzuje administrátor a zapíná / vypíná ji příznakem oprávnění k řízení.

#### AT-SPR-03 — Vytvoření rezervace ke schválení odešle oznámení zaměstnanci i správci
🤖 · 🟡 · **Aktér:** Zaměstnanec (Jana), Správce (Martin) · **UC:** Odeslání oznámení («extend» Vytvoření rezervace)

- **Dáno:** Jana je přihlášená.
- **Když:** vytvoří rezervaci Dacia Duster — 5IJ 7890 od zítřka 08:00 do 17:00 za 5 dní. Poté se přihlásí Martin.
- **Pak:** Jana má v *Oznámení* „Rezervace vozidla Dacia Duster přesahuje 3 dny a čeká na schválení správce.“; Martin má „Nová rezervace ke schválení: Dacia Duster (Jana Nováková, … dní).“

> Místo e-mailu posílá v1.0.0 oznámení v aplikaci (panel *Oznámení*).

#### AT-SPR-04 — Schválení rezervace odešle zaměstnanci oznámení
🤖 · 🟡 · **Aktér:** Správce (Martin), Zaměstnanec (Petr) · **UC:** Odeslání oznámení («extend» Schvalování)

- **Dáno:** Petr má rezervaci Toyota Corolla — 2GH 3456 ke schválení. Přihlášen je Martin.
- **Když:** Martin rezervaci schválí. Poté se přihlásí Petr.
- **Pak:** Petr má v *Oznámení* „Vaše rezervace vozidla Toyota Corolla (…) byla schválena.“

#### AT-SPR-05 — Akce u rezervace odpovídají jejímu stavu
🤖 · ✅ · **Aktér:** Správce (Martin) · **UC:** Schvalování / Zamítání rezervací

- **Dáno:** přihlášen je Martin, záložka **Všechny rezervace**.
- **Když:** prohlédne akce u čekající, potvrzené budoucí, proběhlé a zamítnuté rezervace; poté čekající rezervaci zamítne.
- **Pak:** čekající — **Schválit** + **Zamítnout**; potvrzená budoucí — jen **Zrušit**; proběhlá a zamítnutá/zrušená — žádná akce. Po zamítnutí už rezervace žádnou akci nenabízí.

> Diagram uvádí při vytvoření přechod DRAFT → PENDING. Aplikace stav DRAFT nemá: rezervace do 3 dnů vzniká rovnou jako CONFIRMED, delší jako PENDING.

#### AT-SPR-06 — Úprava rezervace na obsazený termín je odmítnuta
✋ · ⬜ · **Aktér:** Zaměstnanec, Správce · **UC:** Zrušení / Úprava rezervace («include» Kontrola dostupnosti)

- **Dáno:** zaměstnanec má budoucí rezervaci; jiný termín vozidla je obsazený.
- **Když:** upraví rezervaci na obsazený termín a uloží.
- **Pak:** zobrazí se chyba „termín obsazen“ a původní rezervace zůstane beze změny; úprava na volný termín se uloží a odejde oznámení o změně.

---

## 6. Správa účtů — `UseCase_SpravaUctu.puml`

![Use case diagram Správa účtů](../diagrams/usecase-diagram/png/UseCase_SpravaUctu.png)

**Účel:** správa uživatelských účtů, přístupových rolí a zabezpečení. **Aktéři:** Administrátor, Zaměstnanec.

| Případ užití | Aktér | Vazby | Stav | Testy |
|---|---|---|---|---|
| Ověření identity při přihlášení | (systém) | zahrnuto ve Vytvoření účtu a Resetu hesla | ✅ | AT-UCT-01, 02 |
| Vytvoření uživatelského účtu | Administrátor | «include» Ověření identity | ✅ | AT-UCT-03, 04 |
| Přiřazení role (Zaměstnanec / Manažer) | Administrátor | — | ✅ | AT-UCT-05 |
| Deaktivace / smazání účtu | Administrátor | — | ⬜ | AT-UCT-06 |
| Reset hesla | Zaměstnanec | «include» Ověření identity | 🟡 | AT-UCT-07, 08 |

### Scénář ověření diagramu

1. **Ověření identity.** Přihlášení platnými údaji a odhlášení (AT-UCT-01), odmítnutí chybného hesla (AT-UCT-02).
2. **Administrátor → Vytvoření účtu** a «include» Ověření identity: nový uživatel se přihlásí výchozím heslem (AT-UCT-03). Duplicitní e-mail je odmítnut (AT-UCT-04).
3. **Administrátor → Přiřazení role.** Změna role se projeví po přihlášení (AT-UCT-05).
4. **Administrátor → Deaktivace / smazání** — ruční test AT-UCT-06 (N/A).
5. **Zaměstnanec → Reset hesla** přes „Zapomenuté heslo?“ (AT-UCT-07). Navíc ho umí vyvolat administrátor (AT-UCT-08).

### Akceptační testy

#### AT-UCT-01 — Přihlášení platným e-mailem a heslem, odhlášení
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana) · **UC:** Ověření identity při přihlášení

- **Dáno:** nikdo není přihlášen.
- **Když:** klikne na **Přihlásit se**, zadá `jana.novakova@carside.cz` a heslo `heslo` a odešle formulář. Poté klikne na **Odhlásit se**.
- **Pak:** horní lišta ukazuje „Jana Nováková (Zaměstnanec)“ a přihlašovací okno se zavře; *Log komunikace* obsahuje „200 OK — Uživatel přihlášen (Jana Nováková, role: employee)“. Po odhlášení se zobrazí uvítací panel a log obsahuje „Uživatel Jana Nováková se odhlásil“.

#### AT-UCT-02 — Přihlášení s chybným heslem je odmítnuto
🤖 · ✅ · **Aktér:** neověřený uživatel · **UC:** Ověření identity při přihlášení

- **Dáno:** nikdo není přihlášen.
- **Když:** zadá `jana.novakova@carside.cz` a heslo `spatne-heslo` a odešle formulář.
- **Pak:** zobrazí se „Nesprávný e-mail nebo heslo.“, okno zůstane otevřené a uživatel nepřihlášený; log obsahuje „401 Unauthorized — Neplatný email nebo heslo“.

#### AT-UCT-03 — Administrátor vytvoří účet a nový uživatel se přihlásí
🤖 · ✅ · **Aktér:** Administrátor, nový zaměstnanec · **UC:** Vytvoření uživatelského účtu («include» Ověření identity)

- **Dáno:** výchozí data (5 uživatelů), přihlášen je administrátor.
- **Když:** klikne na **+ Nový zaměstnanec**, vyplní Tomáš Testovací, `tomas.testovaci@carside.cz`, telefon, roli Zaměstnanec a uloží. Poté se odhlásí a Tomáš se přihlásí svým e-mailem a výchozím heslem `heslo`.
- **Pak:** formulář předvyplní kód **EMP-006**; uživatel je v tabulce s rolí Zaměstnanec a počet uživatelů je 6; Tomáš se přihlásí („Tomáš Testovací (Zaměstnanec)“) a vidí zaměstnanecký pohled.

#### AT-UCT-04 — Účet s již použitým e-mailem nelze vytvořit
🤖 · ✅ · **Aktér:** Administrátor · **UC:** Vytvoření uživatelského účtu

- **Dáno:** přihlášen je administrátor.
- **Když:** vytvoří nového zaměstnance s e-mailem `jana.novakova@carside.cz`.
- **Pak:** aplikace zobrazí „Uživatel s tímto e-mailem již existuje.“ a počet uživatelů zůstane 5.

#### AT-UCT-05 — Změna role zaměstnance na správce
🤖 · ✅ · **Aktér:** Administrátor, Lucie Horáková · **UC:** Přiřazení role

- **Dáno:** přihlášen je administrátor.
- **Když:** u Lucie Horákové klikne na **Upravit**, změní *Role v systému* na **Správce flotily** a uloží. Poté se Lucie přihlásí (`lucie.horakova@carside.cz` / `heslo`).
- **Pak:** v tabulce má Lucie roli Správce flotily; po přihlášení vidí panely správce a nevidí zaměstnanecký formulář.

#### AT-UCT-06 — Deaktivovaný nebo smazaný účet se nemůže přihlásit
✋ · ⬜ · **Aktér:** Administrátor · **UC:** Deaktivace / smazání účtu

- **Dáno:** existuje aktivní účet zaměstnance.
- **Když:** administrátor účet deaktivuje (resp. smaže) a zaměstnanec se pokusí přihlásit.
- **Pak:** přihlášení je odmítnuto; deaktivovaný účet je v tabulce označen jako neaktivní, smazaný v tabulce chybí; jeho budoucí rezervace se zruší.

> V1.0.0 chybí tlačítko pro deaktivaci i smazání; atribut `status` (ACTIVE) se nemění.

#### AT-UCT-07 — Žádost o obnovu zapomenutého hesla
🤖 · 🟡 · **Aktér:** Zaměstnanec · **UC:** Reset hesla

- **Dáno:** nikdo není přihlášen.
- **Když:** v přihlašovacím okně klikne na **Zapomenuté heslo?**, zadá `neexistuje@carside.cz` a odešle; poté zadá `jana.novakova@carside.cz` a odešle.
- **Pak:** pro neznámý e-mail se zobrazí „E-mail nebyl v systému nalezen.“; pro existující „Instrukce pro obnovu hesla byly odeslány na váš e-mail.“; log obsahuje „POST /auth/reset-password (jana.novakova@carside.cz)“.

> Odeslání e-mailu s odkazem a samotná změna hesla jsou zatím simulované.

#### AT-UCT-08 — Administrátor odešle zaměstnanci odkaz pro reset hesla
🤖 · 🟡 · **Aktér:** Administrátor, Zaměstnanec (Jana) · **UC:** Reset hesla

- **Dáno:** přihlášen je administrátor.
- **Když:** u Jany klikne na **Reset hesla**. Poté se přihlásí Jana.
- **Pak:** aplikace potvrdí „Instrukce k resetu hesla byly zaslány na jana.novakova@carside.cz.“; Jana má v *Oznámení* „Správce vám zaslal odkaz pro resetování hesla.“

---

## 7. Provoz vozidla — `UseCase_ProvozVozidla.puml`

![Use case diagram Provoz vozidla](../diagrams/usecase-diagram/png/UseCase_ProvozVozidla.png)

**Účel:** správa provozu, stavu vozidla a hlášení závad. **Aktéři:** Zaměstnanec, Správce vozového parku.

| Případ užití | Aktér | Vazby | Stav | Testy |
|---|---|---|---|---|
| Kontrola stavu při převzetí / vrácení | Zaměstnanec | «include» Zadání tachometru a paliva | ⬜ | AT-PRV-01 |
| Zadání stavu tachometru a paliva | («include») | zahrnuto v Kontrole stavu | 🟡 | AT-PRV-02 |
| Hlášení závady nebo poškození vozidla | Zaměstnanec | «extend» Kontroly stavu, «include» Řešení škody | ✅ | AT-PRV-03 |
| Řešení škody / servisu | Správce | zahrnuto v Hlášení závady | ✅ | AT-PRV-04, 05 |

### Scénář ověření diagramu

1. **Zaměstnanec → Hlášení závady.** Jana nahlásí vadu a ta se objeví v detailu vozidla (AT-PRV-03).
2. **«include» Řešení škody / servisu.** Každé hlášení se automaticky objeví správci k řešení (oznámení, kritická upozornění, záložka vad) — také AT-PRV-03.
3. **Správce → Řešení škody.** Správce vadu vyřeší (AT-PRV-04), upraví a smaže (AT-PRV-05).
4. **Zadání tachometru.** Ve v1.0.0 ho zadává jen správce (AT-PRV-02).
5. **Kontrola stavu při převzetí / vrácení** a «extend» hlášení závady z ní — ruční test AT-PRV-01 (N/A).

### Akceptační testy

#### AT-PRV-01 — Kontrola stavu vozidla při převzetí a vrácení
✋ · ⬜ · **Aktér:** Zaměstnanec · **UC:** Kontrola stavu při převzetí / vrácení

- **Dáno:** zaměstnanec přebírá (vrací) rezervované vozidlo.
- **Když:** projde kontrolní seznam stavu vozidla a zadá stav tachometru a paliva («include»).
- **Pak:** bez tachometru a paliva nelze kontrolu dokončit; údaje se uloží k rezervaci; při zjištěné závadě lze rovnou založit hlášení («extend»).

#### AT-PRV-02 — Aktualizace stavu tachometru vozidla
🤖 · 🟡 · **Aktér:** Správce (Martin) · **UC:** Zadání stavu tachometru a paliva

- **Dáno:** Toyota Corolla — 2GH 7890 má 62 000 km. Přihlášen je Martin.
- **Když:** u vozidla klikne na **Upravit**, zadá *Najeté kilometry* 62 500 a uloží.
- **Pak:** v tabulce vozového parku je u vozidla 62 500 km a hodnota je uložená.

> Tachometr zadává jen správce ve formuláři vozidla, zaměstnanec při převzetí / vrácení ne. Stav paliva se neeviduje.

#### AT-PRV-03 — Zaměstnanec nahlásí vadu a správce ji vidí k řešení
🤖 · ✅ · **Aktér:** Zaměstnanec (Jana), Správce (Martin) · **UC:** Hlášení závady («include» Řešení škody)

- **Dáno:** Jana je přihlášená.
- **Když:** klikne na **⚠️ Nahlásit vadu na voze**, vybere Toyota Corolla (2GH 7890), napíše „Svítí kontrolka tlaku v pneumatikách.“ a odešle. V bočním panelu *Vozový park* otevře detail vozidla. Poté se přihlásí Martin.
- **Pak:** aplikace potvrdí „Hlášení o vadě bylo úspěšně odesláno správci flotily.“; detail vozidla ukazuje „⚠️ Otevřená vada: Svítí kontrolka…“; Martin má oznámení „Nahlášena nová vada u vozidla Toyota Corolla (2GH 7890)“, vada je v *Kritická upozornění* jako **VADA** a v záložce *Hlášené vady / Chyby* jako Otevřená.

#### AT-PRV-04 — Správce označí vadu jako vyřešenou
🤖 · ✅ · **Aktér:** Správce (Martin) · **UC:** Řešení škody / servisu

- **Dáno:** u Škoda Superb je otevřená vada „Nefunkční vyhřívání sedadla řidiče.“ Přihlášen je Martin.
- **Když:** v záložce **Hlášené vady / Chyby** klikne u vady na **Označit vyřešeno**.
- **Pak:** vada je v sekci „Vyřešené vady a opravy (1)“ se stavem Vyřešeno a zmizí z *Kritická upozornění*.

#### AT-PRV-05 — Správce upraví popis a stav vady a poté ji smaže
🤖 · ✅ · **Aktér:** Správce (Martin) · **UC:** Řešení škody / servisu

- **Dáno:** otevřená vada u Škoda Superb. Přihlášen je Martin, záložka **Hlášené vady / Chyby**.
- **Když:** klikne na **Upravit**, změní popis na „Vyhřívání sedadla vyměněno v servisu.“ a stav na *Vyřešeno / Opraveno* a uloží. Poté klikne na **Smazat** a potvrdí.
- **Pak:** formulář je předvyplněný původním popisem; po uložení má vada nový popis a stav Vyřešeno; po smazání se zobrazí „Žádné nahlášené vady v systému.“

---

## 8. Řidičský průkaz — `UseCase_RidicskyPrum.puml`

![Use case diagram Řidičský průkaz](../diagrams/usecase-diagram/png/UseCase_RidicskyPrum.png)

**Účel:** správa a ověřování platnosti řidičských oprávnění. **Aktéři:** Zaměstnanec, Správce vozového parku, Systém.

Ve v1.0.0 je diagram pokrytý **odvoláním proti zákazu řízení s přílohou**. Zaměstnanec nahraje doklad, administrátor odvolání schválí (obnoví oprávnění) nebo zamítne. Platnost oprávnění reprezentuje příznak *Oprávněn řídit*.

| Případ užití | Aktér | Vazby | Stav | Testy |
|---|---|---|---|---|
| Nahrání řidičského průkazu | Zaměstnanec, Správce | «include» Kontrola platnosti | 🟡 | AT-RID-01, 02, 06 |
| Kontrola platnosti řidičského oprávnění | («include») | z Nahrání, Schválení a Upozornění | 🟡 | AT-SPR-01, 02 |
| Schválení nebo zamítnutí řidičského oprávnění | Správce | «include» Kontrola platnosti | 🟡 | AT-RID-03, 04 |
| Upozornění na blížící se konec platnosti | Systém | «include» Kontrola platnosti | ⬜ | AT-RID-05 |

### Scénář ověření diagramu

1. **Zaměstnanec → Nahrání dokladu.** Petr podá odvolání s obrázkem (AT-RID-01). Příliš velká příloha je odmítnuta (AT-RID-02).
2. **Schválení / zamítnutí oprávnění.** Schválení obnoví možnost rezervovat (AT-RID-03), zamítnutí zákaz ponechá (AT-RID-04).
3. **«include» Kontrola platnosti.** Při rezervaci se kontroluje oprávnění (AT-SPR-01, AT-SPR-02) a po schválení se výsledek kontroly změní (AT-RID-03).
4. **Správce → Nahrání průkazu** a **Systém → Upozornění na konec platnosti** — ruční testy AT-RID-06 a 05 (N/A).

### Akceptační testy

#### AT-RID-01 — Zaměstnanec nahraje doklad (odvolání s přílohou)
🤖 · 🟡 · **Aktér:** Zaměstnanec (Petr), Administrátor · **UC:** Nahrání řidičského průkazu

- **Dáno:** Petr má zákaz řízení a podané odvolání ve stavu „Čeká na vyřízení“.
- **Když:** Petr klikne na **Podat odvolání / Zobrazit stav**, napíše zdůvodnění, přiloží obrázek `ridicsky_prukaz.png` a odešle. Poté se přihlásí administrátor a u Petra otevře **📄 Žádost**.
- **Pak:** okno ukazuje „Stav: Čeká na vyřízení adminem“; po odeslání aplikace potvrdí „Vaše odvolání bylo odesláno k přezkoumání administrátorovi.“; administrátor má oznámení „Zaměstnanec Petr Dvořák podal odvolání k zákazu řízení.“ a v detailu žádosti vidí přílohu `ridicsky_prukaz.png` s náhledem.

> Obecné nahrání ŘP (i bez zákazu řízení) a nahrání správcem chybí (AT-RID-06).

#### AT-RID-02 — Příloha větší než 1 MB je odmítnuta
🤖 · ✅ · **Aktér:** Zaměstnanec (Petr) · **UC:** Nahrání řidičského průkazu

- **Dáno:** Petr je přihlášený.
- **Když:** otevře okno odvolání, vyplní text, přiloží soubor `velky_sken.pdf` (1,2 MB) a odešle.
- **Pak:** zobrazí se „Příloha je příliš velká (1.2 MB). Maximum je 1.0 MB — …“ a původní odvolání zůstane beze změny.

#### AT-RID-03 — Schválení odvolání obnoví oprávnění k řízení
🤖 · 🟡 · **Aktér:** Administrátor, Zaměstnanec (Petr) · **UC:** Schválení nebo zamítnutí řidičského oprávnění

- **Dáno:** Petr má zákaz řízení a čekající odvolání s přílohou `potvrzeni_bezuhonnosti.pdf`. Přihlášen je administrátor.
- **Když:** u Petra klikne na **📄 Žádost**, prohlédne zdůvodnění a přílohu a klikne na **Schválit & Povolit řízení**. Poté se přihlásí Petr a vytvoří rezervaci Toyota Corolla — 2GH 7890 na zítra 08:00–17:00.
- **Pak:** detail ukazuje text odvolání a přílohu s náhledem PDF; u Petra je „Povoleno“; Petr nevidí banner o zákazu, má oznámení „… SCHVÁLENO (oprávnění k řízení obnoveno)“ a jeho rezervace je automaticky potvrzena.

> Podle diagramu schvaluje oprávnění správce vozového parku, v aplikaci administrátor.

#### AT-RID-04 — Zamítnutí odvolání ponechá zákaz řízení
🤖 · 🟡 · **Aktér:** Administrátor, Zaměstnanec (Petr) · **UC:** Schválení nebo zamítnutí řidičského oprávnění

- **Dáno:** přihlášen je administrátor.
- **Když:** u Petra otevře **📄 Žádost** a klikne na **Zamítnout odvolání**. Poté se přihlásí Petr a otevře **Podat odvolání / Zobrazit stav**.
- **Pak:** u Petra zůstane „Zákaz“; Petr dál vidí banner, v okně odvolání stav „Zamítnuto“ a má oznámení „… ZAMÍTNUTO“.

#### AT-RID-05 — Upozornění na blížící se konec platnosti řidičského průkazu
✋ · ⬜ · **Aktér:** Systém · **UC:** Upozornění na blížící se konec platnosti

- **Dáno:** zaměstnanec má evidovaný řidičský průkaz, jehož platnost končí do 30 dnů.
- **Když:** systém provede pravidelnou kontrolu platnosti.
- **Pak:** zaměstnanec i správce dostanou upozornění; po vypršení platnosti nelze vytvořit rezervaci.

> Platnost ŘP se neeviduje. Obdobné upozornění existuje pro STK a ručení vozidel (AT-REZ-17).

#### AT-RID-06 — Správce nahraje řidičský průkaz za zaměstnance
✋ · ⬜ · **Aktér:** Správce vozového parku · **UC:** Nahrání řidičského průkazu

- **Dáno:** zaměstnanec předal správci kopii řidičského průkazu.
- **Když:** správce v profilu zaměstnance nahraje sken a zadá datum platnosti.
- **Pak:** doklad se uloží k zaměstnanci, proběhne kontrola platnosti a doklad čeká na schválení.

---

## 9. Historie jízd — `UseCase_HistorieJizd.puml`

![Use case diagram Historie jízd](../diagrams/usecase-diagram/png/UseCase_HistorieJizd.png)

**Účel:** sledování historie jízd, najetých kilometrů a auditních logů. **Aktéři:** Správce vozového parku, Administrátor.

| Případ užití | Aktér | Vazby | Stav | Testy |
|---|---|---|---|---|
| Prohlížení historie jízd | Správce | — | 🟡 | AT-HIS-01 |
| Zobrazení najetých kilometrů | («extend») | rozšiřuje Historii jízd | 🟡 | AT-HIS-02 |
| Prohlížení auditních logů | Správce, Administrátor | — | 🟡 | AT-HIS-03, 04 |
| Filtrování dle řidiče, vozidla a období | («extend») | rozšiřuje Historii jízd i Auditní logy | 🟡 | AT-HIS-05 |

### Scénář ověření diagramu

1. **Správce → Historie jízd.** Proběhlé, zamítnuté a zrušené rezervace v záložce *Všechny rezervace* (AT-HIS-01).
2. **«extend» Najeté kilometry** v tabulce vozového parku a v detailu vozidla (AT-HIS-02).
3. **Správce / Administrátor → Auditní logy.** Log zaznamenává akce (AT-HIS-03). Přístup jen pro tyto dva aktéry ověřuje AT-HIS-04 — **ve v1.0.0 nesplněno** (kapitola 12).
4. **«extend» Filtrování.** Kalendář filtruje podle vozidla a týdne (AT-HIS-05). Filtr podle řidiče a filtrování logu chybí.

### Akceptační testy

#### AT-HIS-01 — Správce prohlíží proběhlé, zamítnuté a zrušené rezervace
🤖 · 🟡 · **Aktér:** Správce (Martin) · **UC:** Prohlížení historie jízd

- **Dáno:** Lucie měla před 3 dny Škoda Octavia — 4AB 1234; Janě byla zamítnuta rezervace Ford Transit Custom — 7EF 3411. Přihlášen je Martin.
- **Když:** otevře záložku **Všechny rezervace** a rozbalí *Zamítnuté a zrušené*.
- **Pak:** mezi schválenými je rezervace 4AB 1234 Lucie označená „proběhlo“; v *Zamítnuté a zrušené* je rezervace 7EF 3411 Jany se stavem Zamítnuto.

> Historie jízd = historie rezervací. Skutečné jízdy (GPS, trasy) se neevidují.

#### AT-HIS-02 — Zobrazení najetých kilometrů vozidla
🤖 · 🟡 · **Aktér:** Správce (Martin) · **UC:** Zobrazení najetých kilometrů («extend»)

- **Dáno:** Toyota Corolla — 2GH 7890 má 62 000 km. Přihlášen je Martin.
- **Když:** prohlédne tabulku vozového parku a v bočním panelu otevře detail vozidla 2GH 7890.
- **Pak:** každé vozidlo má v tabulce najeté km, u 2GH 7890 je 62 000 km; detail ukazuje „Najeté km: 62 000 km“.

> Zobrazuje se aktuální stav tachometru, ne kilometry po jednotlivých jízdách.

#### AT-HIS-03 — Auditní log zaznamenává akce uživatelů
🤖 · ✅ · **Aktér:** Správce (Martin) · **UC:** Prohlížení auditních logů

- **Dáno:** nikdo není přihlášen.
- **Když:** Martin se přihlásí, schválí rezervaci Petra a rozbalí **Log komunikace**.
- **Pak:** log je rozbalený a obsahuje číslované záznamy s aktérem, mj. „Demo přihlášení (Martin Kučera)“ a „PUT /reservations/2/status (akce: CONFIRM)“.

#### AT-HIS-04 — Auditní log vidí jen správce a administrátor
🤖 · 🟡 · **Aktér:** nepřihlášený uživatel, Zaměstnanec, Správce · **UC:** Prohlížení auditních logů

- **Dáno:** nikdo není přihlášen.
- **Když:** zkontroluje stránku jako nepřihlášený uživatel, jako Jana (zaměstnanec) a jako Martin (správce).
- **Pak:** nepřihlášený ani zaměstnanec panel *Log komunikace* nevidí; správce ano.

> **Známá odchylka v1.0.0 — test očekávaně selže.** Panel *Log komunikace* je ukázkový a zobrazuje se všem, i nepřihlášeným. Podle diagramu mají k auditním logům přístup jen Správce a Administrátor.

#### AT-HIS-05 — Filtrování obsazenosti podle vozidla a týdne v kalendáři
🤖 · 🟡 · **Aktér:** Správce (Martin) · **UC:** Filtrování dle řidiče, vozidla a období («extend»)

- **Dáno:** Lucie má zítra Volkswagen Passat — 3CD 5678; Toyota Corolla — 2GH 7890 nemá žádnou rezervaci. Přihlášen je Martin.
- **Když:** v kalendáři zobrazí Passat 3CD 5678 (týden se zítřkem), pak Toyota 2GH 7890, přepne na další týden a nakonec zvolí *Přehled všech vozidel*.
- **Pak:** u Passatu je vidět rezervace Lucie, u Toyoty žádná; přepnutí týdne změní zobrazené období; přehled ukazuje řádek pro každé vozidlo.

> Filtr podle řidiče a filtrování auditního logu chybí.

---

## 10. Digitální klíč — `UseCase_DigitalniKlic.puml`

![Use case diagram Digitální klíč](../diagrams/usecase-diagram/png/UseCase_DigitalniKlic.png)

**Účel:** správa digitálního přístupu ke služebním vozidlům. **Aktéři:** Zaměstnanec, Správce vozového parku. Celý diagram je budoucí rozšíření (IoT), ve v1.0.0 neimplementovaný. Testy popisují cílové chování.

| Případ užití | Aktér | Vazby | Stav | Testy |
|---|---|---|---|---|
| Digitální odemčení / zamknutí vozidla | Zaměstnanec | — | ⬜ | AT-KLI-01 |
| Hlášení ztráty zařízení / klíče | Zaměstnanec | «include» Blokace přístupu | ⬜ | AT-KLI-02 |
| Blokace přístupu k vozidlu | Správce | zahrnuto v Hlášení ztráty | ⬜ | AT-KLI-03 |
| Obnovení přístupu k vozidlu | Správce | — | ⬜ | AT-KLI-04 |

### Scénář ověření diagramu

1. Zaměstnanec odemkne a zamkne vozidlo v čase své rezervace (AT-KLI-01).
2. Nahlásí ztrátu zařízení. Ověřte «include»: přístup se zablokuje **automaticky**, bez zásahu správce (AT-KLI-02).
3. Správce přístup zablokuje ručně (AT-KLI-03) a obnoví (AT-KLI-04).

### Akceptační testy

#### AT-KLI-01 — Digitální odemčení a zamknutí rezervovaného vozidla
✋ · ⬜ · **Aktér:** Zaměstnanec · **UC:** Digitální odemčení / zamknutí vozidla

- **Dáno:** zaměstnanec má právě probíhající potvrzenou rezervaci a spárované zařízení (telefon / karta).
- **Když:** u rezervace zvolí **Odemknout**, po jízdě **Zamknout**.
- **Pak:** vozidlo se odemkne jen v čase jeho rezervace; mimo rezervaci nebo u cizího vozidla je odemčení odmítnuto; akce se zapíše do auditního logu.

#### AT-KLI-02 — Nahlášení ztráty zařízení automaticky zablokuje přístup
✋ · ⬜ · **Aktér:** Zaměstnanec · **UC:** Hlášení ztráty zařízení / klíče («include» Blokace)

- **Dáno:** zaměstnanec má aktivní digitální přístup.
- **Když:** nahlásí ztrátu zařízení / klíče.
- **Pak:** přístup přes ztracené zařízení se okamžitě zablokuje a správce dostane upozornění.

#### AT-KLI-03 — Správce zablokuje přístup k vozidlu
✋ · ⬜ · **Aktér:** Správce vozového parku · **UC:** Blokace přístupu k vozidlu

- **Dáno:** zaměstnanec má aktivní digitální přístup.
- **Když:** správce u zaměstnance / zařízení zvolí **Blokovat přístup**.
- **Pak:** pokus o odemčení blokovaným zařízením je odmítnut a zapsán do logu.

#### AT-KLI-04 — Správce obnoví zablokovaný přístup
✋ · ⬜ · **Aktér:** Správce vozového parku · **UC:** Obnovení přístupu k vozidlu

- **Dáno:** přístup zaměstnance je zablokovaný.
- **Když:** správce zvolí **Obnovit přístup** (případně spáruje nové zařízení).
- **Pak:** zaměstnanec může vozidlo v čase své rezervace opět odemknout.

---

## 11. Matice pokrytí

| Diagram | Případy užití | ✅ | 🟡 | ⬜ | Testy celkem | 🤖 automatické | ✋ ruční |
|---|---|---|---|---|---|---|---|
| Rezervace | 7 | 5 | 1 | 1 | 18 | 15 | 3 |
| Správa rezervací | 8 | 3 | 3 | 2 | 6 (+ sdílené z Rezervace) | 5 | 1 |
| Správa účtů | 5 | 3 | 1 | 1 | 8 | 7 | 1 |
| Provoz vozidla | 4 | 2 | 1 | 1 | 5 | 4 | 1 |
| Řidičský průkaz | 4 | 0 | 3 | 1 | 6 | 4 | 2 |
| Historie jízd | 4 | 0 | 4 | 0 | 5 | 5 | 0 |
| Digitální klíč | 4 | 0 | 0 | 4 | 4 | 0 | 4 |
| **Celkem** | **36** | **13** | **13** | **10** | **52** | **40** | **12** |

Každý případ užití ze všech sedmi diagramů má alespoň jeden akceptační test. Každá vazba «include» a «extend» má test, který ji ověřuje (tabulky v kapitolách 4–10).

**Výsledek automatických testů (v1.0.0):** 39 ze 40 splněno; AT-HIS-04 nesplněn (známá odchylka, kapitola 12).

---

## 12. Zjištěné odchylky diagramů od implementace

| # | Diagram | Odchylka | Test |
|---|---|---|---|
| 1 | Historie jízd | *Log komunikace* (auditní log) vidí všichni včetně nepřihlášených; podle diagramu jen Správce a Administrátor. **Jediný nesplněný automatický test.** | AT-HIS-04 |
| 2 | Správa rezervací | Diagram uvádí stav DRAFT → PENDING. Aplikace DRAFT nemá: ≤ 3 dny → CONFIRMED, > 3 dny → PENDING. | AT-SPR-05 |
| 3 | Správa rezervací | „Ověření způsobilosti (1 rok bez nehody)“ — nehody se neevidují, způsobilost je příznak *Oprávněn řídit* nastavený administrátorem. | AT-SPR-02 |
| 4 | Správa rezervací | Oznámení chodí do panelu *Oznámení* v aplikaci, ne e-mailem. | AT-SPR-03, 04 |
| 5 | Rezervace / Správa rezervací | Zaměstnanec nemůže upravit ani zrušit vlastní rezervaci; úprava rezervace chybí úplně. | AT-REZ-09, AT-SPR-06 |
| 6 | Rezervace / Provoz vozidla | Převzetí a vrácení vozidla, kontrola stavu a zadání paliva nejsou implementované. | AT-REZ-10, 11, AT-PRV-01 |
| 7 | Řidičský průkaz | Oprávnění schvaluje administrátor (v diagramu správce). ŘP se nahrává jen jako příloha odvolání; platnost ŘP a upozornění na její konec chybí. | AT-RID-01, 03, 05, 06 |
| 8 | Správa účtů | Deaktivace / smazání účtu chybí; reset hesla je simulovaný. | AT-UCT-06, 07 |
| 9 | Historie jízd | Historie jízd = historie rezervací; filtr podle řidiče a filtrování logu chybí. | AT-HIS-01, 05 |
| 10 | Digitální klíč | Celý diagram je budoucí rozšíření. | AT-KLI-01 až 04 |

Odchylku jde vyřešit dvěma způsoby: doplnit implementaci (test pak projde), nebo upravit diagram podle skutečného chování verze 1.0.0.

---

## 13. Odškrtávací formulář

> Interaktivní verze je na konci testovací aplikace (`python tests/test-app/serve.py`). Výsledky automatických testů vyplní sama a protokol umí vytisknout nebo exportovat do Markdownu. Tuto verzi lze vytisknout a vyplnit ručně.

| Údaj | Hodnota |
|---|---|
| Tester | |
| Datum testu | |
| Verze aplikace | 1.0.0 |
| Prohlížeč / OS | |
| Způsob spuštění | ☐ testovací aplikace · ☐ ručně (`python src/app.py`) |

### Rezervace

| ID | Akceptační test | Typ | Výsledek | Poznámka |
|---|---|---|---|---|
| AT-REZ-01 | Krátká rezervace (≤ 3 dny) se automaticky potvrdí | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-02 | Rezervace delší než 3 dny čeká na schválení správce | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-03 | Výběr termínu kliknutím do kalendáře obsazenosti | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-04 | Obsazené vozidlo nelze v kolizním termínu rezervovat | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-05 | Vozidlo s prošlou STK nelze rezervovat | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-06 | Zaměstnanec nemůže mít ve stejném čase dvě vozidla | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-07 | Neplatný termín je odmítnut | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-08 | Správce zruší potvrzenou rezervaci a termín se uvolní | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-09 | Zaměstnanec upraví nebo zruší vlastní rezervaci | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-10 | Převzetí vozidla na začátku rezervace | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-11 | Vrácení vozidla po skončení rezervace | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-12 | Správce schválí čekající rezervaci | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-13 | Správce zamítne čekající rezervaci | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-14 | Správce přidá nové vozidlo | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-15 | Prošlá STK vyvolá upozornění a zablokuje vozidlo | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-16 | Správce odebere vozidlo z flotily | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-17 | Přehled STK a povinného ručení s filtry | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-REZ-18 | Každá role vidí jen své funkce | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |

### Správa rezervací

| ID | Akceptační test | Typ | Výsledek | Poznámka |
|---|---|---|---|---|
| AT-SPR-01 | Zaměstnanec se zákazem řízení nemůže rezervovat | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-SPR-02 | Odebrání oprávnění k řízení se projeví při rezervaci | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-SPR-03 | Rezervace ke schválení odešle oznámení zaměstnanci i správci | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-SPR-04 | Schválení rezervace odešle zaměstnanci oznámení | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-SPR-05 | Akce u rezervace odpovídají jejímu stavu | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-SPR-06 | Úprava rezervace na obsazený termín je odmítnuta | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |

### Správa účtů

| ID | Akceptační test | Typ | Výsledek | Poznámka |
|---|---|---|---|---|
| AT-UCT-01 | Přihlášení platným e-mailem a heslem, odhlášení | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-UCT-02 | Přihlášení s chybným heslem je odmítnuto | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-UCT-03 | Administrátor vytvoří účet a nový uživatel se přihlásí | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-UCT-04 | Účet s již použitým e-mailem nelze vytvořit | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-UCT-05 | Změna role zaměstnance na správce | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-UCT-06 | Deaktivovaný nebo smazaný účet se nemůže přihlásit | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-UCT-07 | Žádost o obnovu zapomenutého hesla | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-UCT-08 | Administrátor odešle odkaz pro reset hesla | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |

### Provoz vozidla

| ID | Akceptační test | Typ | Výsledek | Poznámka |
|---|---|---|---|---|
| AT-PRV-01 | Kontrola stavu vozidla při převzetí a vrácení | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-PRV-02 | Aktualizace stavu tachometru vozidla | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-PRV-03 | Zaměstnanec nahlásí vadu a správce ji vidí k řešení | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-PRV-04 | Správce označí vadu jako vyřešenou | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-PRV-05 | Správce upraví popis a stav vady a smaže ji | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |

### Řidičský průkaz

| ID | Akceptační test | Typ | Výsledek | Poznámka |
|---|---|---|---|---|
| AT-RID-01 | Zaměstnanec nahraje doklad (odvolání s přílohou) | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-RID-02 | Příloha větší než 1 MB je odmítnuta | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-RID-03 | Schválení odvolání obnoví oprávnění k řízení | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-RID-04 | Zamítnutí odvolání ponechá zákaz řízení | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-RID-05 | Upozornění na blížící se konec platnosti ŘP | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-RID-06 | Správce nahraje řidičský průkaz za zaměstnance | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |

### Historie jízd

| ID | Akceptační test | Typ | Výsledek | Poznámka |
|---|---|---|---|---|
| AT-HIS-01 | Správce prohlíží proběhlé, zamítnuté a zrušené rezervace | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-HIS-02 | Zobrazení najetých kilometrů vozidla | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-HIS-03 | Auditní log zaznamenává akce uživatelů | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-HIS-04 | Auditní log vidí jen správce a administrátor | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-HIS-05 | Filtrování obsazenosti podle vozidla a týdne | 🤖 | ☐ Splněno ☐ Nesplněno ☐ N/A | |

### Digitální klíč

| ID | Akceptační test | Typ | Výsledek | Poznámka |
|---|---|---|---|---|
| AT-KLI-01 | Digitální odemčení a zamknutí vozidla | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-KLI-02 | Ztráta zařízení automaticky zablokuje přístup | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-KLI-03 | Správce zablokuje přístup k vozidlu | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |
| AT-KLI-04 | Správce obnoví zablokovaný přístup | ✋ | ☐ Splněno ☐ Nesplněno ☐ N/A | |

### Souhrn a závěr

| | Počet |
|---|---|
| ☐ Splněno | ___ / 52 |
| ☐ Nesplněno | ___ |
| ☐ N/A (neimplementováno) | ___ |

**Kontrola pokrytí diagramů:**

- ☐ Každý aktér byl přihlášen a ověřen proti svým případům užití.
- ☐ Každý případ užití má vyhodnocený alespoň jeden test.
- ☐ Každá vazba «include» byla ověřena negativním scénářem (zahrnutá kontrola selže → selže i základní případ užití).
- ☐ Každá vazba «extend» byla ověřena (rozšíření proběhne jen za své podmínky).
- ☐ Odchylky z kapitoly 12 jsou buď opravené, nebo zapsané jako výhrady.

**Závěr akceptace:** ☐ Akceptováno ☐ Akceptováno s výhradami ☐ Neakceptováno

**Výhrady a poznámky:**

&nbsp;

&nbsp;

| Podpis testera | Podpis zadavatele / vedoucího týmu |
|---|---|
| &nbsp; | &nbsp; |
