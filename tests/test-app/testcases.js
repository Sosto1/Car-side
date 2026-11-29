/* ============================================================
   Car-side — Katalog akceptačních testů podle use case diagramů
   ------------------------------------------------------------
   Každý test odpovídá jednomu scénáři v tests/akceptacni_testy.md.
   Test s funkcí `run` je automatický (spouští ho testovací aplikace),
   test bez `run` je ruční (ověřuje se podle kroků a odškrtává ve formuláři).

   impl: "ok" = implementováno · "partial" = částečně · "missing" = neimplementováno (v1.0.0)
   ============================================================ */
"use strict";

const IMPL_LABEL = { ok: "Implementováno", partial: "Částečně", missing: "Neimplementováno" };

/* ---------- Use case diagramy a jejich případy užití ---------- */
const DIAGRAMS = [
  {
    code: "REZ", name: "Rezervace", file: "UseCase_Rezervace",
    purpose: "Rezervace a kompletní správa sdílených vozidel.",
    useCases: [
      { name: "Vytvoření rezervace", actor: "Zaměstnanec", rel: "«include» Kontrola dostupnosti vozidla", impl: "ok", tests: ["AT-REZ-01", "AT-REZ-02", "AT-REZ-03", "AT-REZ-07"] },
      { name: "Kontrola dostupnosti vozidla", actor: "(systém, «include»)", rel: "zahrnuto ve Vytvoření rezervace", impl: "ok", tests: ["AT-REZ-04", "AT-REZ-05", "AT-REZ-06"] },
      { name: "Zrušení / Úprava rezervace", actor: "Zaměstnanec, Správce (komukoliv)", rel: "", impl: "partial", tests: ["AT-REZ-08", "AT-REZ-09"] },
      { name: "Převzetí a vrácení vozidla", actor: "Zaměstnanec", rel: "", impl: "missing", tests: ["AT-REZ-10", "AT-REZ-11"] },
      { name: "Schvalování / Zamítání rezervací", actor: "Správce vozového parku", rel: "", impl: "ok", tests: ["AT-REZ-12", "AT-REZ-13"] },
      { name: "Správa vozového parku (přidání auta, STK, servis)", actor: "Správce vozového parku", rel: "", impl: "ok", tests: ["AT-REZ-14", "AT-REZ-15", "AT-REZ-16", "AT-REZ-17", "AT-PRV-04"] },
      { name: "Správa uživatelů a přístupů", actor: "Administrátor", rel: "", impl: "ok", tests: ["AT-REZ-18", "AT-UCT-03", "AT-UCT-05"] }
    ]
  },
  {
    code: "SPR", name: "Správa rezervací", file: "UseCase_SpravaRezervaci",
    purpose: "Pokročilá správa rezervací včetně kontroly způsobilosti řidiče a notifikací.",
    useCases: [
      { name: "Vytvoření rezervace", actor: "Zaměstnanec", rel: "«include» dostupnost + způsobilost, «extend» oznámení", impl: "ok", tests: ["AT-REZ-01", "AT-REZ-02", "AT-SPR-03"] },
      { name: "Kontrola dostupnosti vozidla", actor: "(systém, «include»)", rel: "z Vytvoření i Úpravy rezervace", impl: "ok", tests: ["AT-REZ-04", "AT-REZ-05", "AT-REZ-06"] },
      { name: "Ověření způsobilosti uživatele (1 rok bez nehody)", actor: "(systém, «include»)", rel: "zahrnuto ve Vytvoření rezervace", impl: "partial", tests: ["AT-SPR-01", "AT-SPR-02"] },
      { name: "Zrušení / Úprava rezervace", actor: "Zaměstnanec, Správce (komukoliv)", rel: "«include» Kontrola dostupnosti", impl: "partial", tests: ["AT-REZ-08", "AT-REZ-09", "AT-SPR-06"] },
      { name: "Převzetí vozidla", actor: "Zaměstnanec", rel: "", impl: "missing", tests: ["AT-REZ-10"] },
      { name: "Vrácení vozidla", actor: "Zaměstnanec", rel: "", impl: "missing", tests: ["AT-REZ-11"] },
      { name: "Schvalování / Zamítání rezervací", actor: "Správce vozového parku", rel: "«extend» oznámení", impl: "ok", tests: ["AT-REZ-12", "AT-REZ-13", "AT-SPR-05"] },
      { name: "Odeslání e-mailového oznámení o změně stavu", actor: "Emailová notifikační služba", rel: "«extend» z Vytvoření a Schválení", impl: "partial", tests: ["AT-SPR-03", "AT-SPR-04"] }
    ]
  },
  {
    code: "UCT", name: "Správa účtů", file: "UseCase_SpravaUctu",
    purpose: "Správa uživatelských účtů, přístupových rolí a zabezpečení.",
    useCases: [
      { name: "Ověření identity při přihlášení", actor: "(systém, «include»)", rel: "z Vytvoření účtu a Resetu hesla", impl: "ok", tests: ["AT-UCT-01", "AT-UCT-02"] },
      { name: "Vytvoření uživatelského účtu", actor: "Administrátor", rel: "«include» Ověření identity", impl: "ok", tests: ["AT-UCT-03", "AT-UCT-04"] },
      { name: "Přiřazení role (Zaměstnanec / Manažer)", actor: "Administrátor", rel: "", impl: "ok", tests: ["AT-UCT-05"] },
      { name: "Deaktivace / smazání účtu", actor: "Administrátor", rel: "", impl: "missing", tests: ["AT-UCT-06"] },
      { name: "Reset hesla", actor: "Zaměstnanec", rel: "«include» Ověření identity", impl: "partial", tests: ["AT-UCT-07", "AT-UCT-08"] }
    ]
  },
  {
    code: "PRV", name: "Provoz vozidla", file: "UseCase_ProvozVozidla",
    purpose: "Správa provozu, stavu vozidla a hlášení závad.",
    useCases: [
      { name: "Kontrola stavu při převzetí / vrácení", actor: "Zaměstnanec", rel: "«include» Zadání tachometru a paliva", impl: "missing", tests: ["AT-PRV-01"] },
      { name: "Zadání stavu tachometru a paliva", actor: "(«include»)", rel: "zahrnuto v Kontrole stavu", impl: "partial", tests: ["AT-PRV-02"] },
      { name: "Hlášení závady nebo poškození vozidla", actor: "Zaměstnanec", rel: "«extend» Kontroly stavu, «include» Řešení škody", impl: "ok", tests: ["AT-PRV-03"] },
      { name: "Řešení škody / servisu", actor: "Správce vozového parku", rel: "zahrnuto v Hlášení závady", impl: "ok", tests: ["AT-PRV-04", "AT-PRV-05"] }
    ]
  },
  {
    code: "RID", name: "Řidičský průkaz", file: "UseCase_RidicskyPrum",
    purpose: "Správa a ověřování platnosti řidičských oprávnění.",
    useCases: [
      { name: "Nahrání řidičského průkazu", actor: "Zaměstnanec, Správce", rel: "«include» Kontrola platnosti", impl: "partial", tests: ["AT-RID-01", "AT-RID-02", "AT-RID-06"] },
      { name: "Kontrola platnosti řidičského oprávnění", actor: "(«include»)", rel: "z Nahrání, Schválení a Upozornění", impl: "partial", tests: ["AT-SPR-01", "AT-SPR-02"] },
      { name: "Schválení nebo zamítnutí řidičského oprávnění", actor: "Správce vozového parku", rel: "«include» Kontrola platnosti", impl: "partial", tests: ["AT-RID-03", "AT-RID-04"] },
      { name: "Upozornění na blížící se konec platnosti", actor: "Systém", rel: "«include» Kontrola platnosti", impl: "missing", tests: ["AT-RID-05"] }
    ]
  },
  {
    code: "HIS", name: "Historie jízd", file: "UseCase_HistorieJizd",
    purpose: "Sledování historie jízd, najetých kilometrů a auditních logů.",
    useCases: [
      { name: "Prohlížení historie jízd", actor: "Správce vozového parku", rel: "", impl: "partial", tests: ["AT-HIS-01"] },
      { name: "Zobrazení najetých kilometrů", actor: "(«extend»)", rel: "rozšiřuje Historii jízd", impl: "partial", tests: ["AT-HIS-02"] },
      { name: "Prohlížení auditních logů", actor: "Správce, Administrátor", rel: "", impl: "partial", tests: ["AT-HIS-03", "AT-HIS-04"] },
      { name: "Filtrování dle řidiče, vozidla a období", actor: "(«extend»)", rel: "rozšiřuje Historii jízd i Auditní logy", impl: "partial", tests: ["AT-HIS-05"] }
    ]
  },
  {
    code: "KLI", name: "Digitální klíč", file: "UseCase_DigitalniKlic",
    purpose: "Správa digitálního přístupu ke služebním vozidlům.",
    useCases: [
      { name: "Digitální odemčení / zamknutí vozidla", actor: "Zaměstnanec", rel: "", impl: "missing", tests: ["AT-KLI-01"] },
      { name: "Hlášení ztráty zařízení / klíče", actor: "Zaměstnanec", rel: "«include» Blokace přístupu", impl: "missing", tests: ["AT-KLI-02"] },
      { name: "Blokace přístupu k vozidlu", actor: "Správce vozového parku", rel: "zahrnuto v Hlášení ztráty", impl: "missing", tests: ["AT-KLI-03"] },
      { name: "Obnovení přístupu k vozidlu", actor: "Správce vozového parku", rel: "", impl: "missing", tests: ["AT-KLI-04"] }
    ]
  }
];

/* ---------- Akceptační testy ---------- */
const TESTS = [
  /* ===================== REZ — Rezervace ===================== */
  {
    id: "AT-REZ-01", diagram: "REZ", uc: "Vytvoření rezervace", actor: "Zaměstnanec (Jana Nováková)", impl: "ok",
    title: "Krátká rezervace (≤ 3 dny) se automaticky potvrdí",
    given: "Výchozí data, Jana je přihlášená.",
    when: "Ve formuláři „Nová rezervace“ vybere Toyota Corolla — 2GH 7890, klikne na předvolbu „Zítra (08:00–17:00)“ a na „Vytvořit rezervaci“.",
    then: "Zobrazí se „Hotovo — rezervace vozidla Toyota Corolla byla automaticky potvrzena.“; v „Moje rezervace“ přibude rezervace se stavem Potvrzeno; v „Oznámení“ je zpráva o automatickém potvrzení.",
    async run(app) {
      await app.login(U.jana);
      await app.chooseVehicle("2GH 7890");
      await app.preset("tomorrow_1");
      await app.submitReservation();
      app.checkText("#formMsg", "Hotovo — rezervace vozidla Toyota Corolla byla automaticky potvrzena.");
      const item = app.find("#myResList .ritem", "Toyota Corolla");
      app.check("V „Moje rezervace“ přibyla rezervace Toyota Corolla", !!item, app.text("#myResList"));
      app.checkText(item, "Potvrzeno", "Rezervace má stav „Potvrzeno“");
      app.checkText("#notifList", "Rezervace vozidla Toyota Corolla byla automaticky potvrzena.", "V „Oznámení“ je zpráva o automatickém potvrzení");
      const saved = app.stored().reservations.find(r => r.vehicleId === 9 && r.employeeEmail === U.jana);
      app.check("Rezervace je uložena ve stavu CONFIRMED", saved && saved.status === "CONFIRMED", saved ? saved.status : "neuloženo");
    }
  },
  {
    id: "AT-REZ-02", diagram: "REZ", uc: "Vytvoření rezervace", actor: "Zaměstnanec (Jana), Správce (Martin)", impl: "ok",
    title: "Rezervace delší než 3 dny čeká na schválení správce",
    given: "Výchozí data, Jana je přihlášená.",
    when: "Vybere Dacia Duster — 5IJ 7890, začátek zítra 08:00, konec za 5 dní 17:00 a klikne na „Vytvořit rezervaci“. Poté se přihlásí správce Martin.",
    then: "Zobrazí se „Termín přesahuje 3 dny — rezervace čeká na schválení správce vozového parku.“; v „Moje rezervace“ má rezervace stav Čeká na schválení; správce ji vidí v seznamu „Ke schválení“.",
    async run(app) {
      await app.login(U.jana);
      await app.chooseVehicle("5IJ 7890");
      await app.pickDate("fStart", D.at(1, 8));
      await app.pickDate("fEnd", D.at(5, 17));
      await app.submitReservation();
      app.checkText("#formMsg", "Termín přesahuje 3 dny — rezervace čeká na schválení správce vozového parku.");
      const item = app.find("#myResList .ritem", "Dacia Duster");
      app.check("V „Moje rezervace“ přibyla rezervace Dacia Duster", !!item, app.text("#myResList"));
      app.checkText(item, "Čeká na schválení", "Rezervace má stav „Čeká na schválení“");
      await app.logout();
      await app.login(U.martin);
      const pending = app.find("#pendingList .ritem", "Jana Nováková");
      app.check("Správce vidí rezervaci Jany v seznamu „Ke schválení“", !!pending, app.text("#pendingList"));
      app.checkText(pending, "Dacia Duster", "Čekající rezervace je na vozidlo Dacia Duster");
    }
  },
  {
    id: "AT-REZ-03", diagram: "REZ", uc: "Vytvoření rezervace", actor: "Zaměstnanec (Jana)", impl: "ok",
    title: "Výběr termínu kliknutím do kalendáře obsazenosti",
    given: "Výchozí data, Jana je přihlášená.",
    when: "V kalendáři rezervací zobrazí vozidlo Toyota Corolla — 2GH 7890, klikne zítra do volného místa v 10:00 a poté na „Vytvořit rezervaci“.",
    then: "Kalendář potvrdí výběr („Vybráno: …“), formulář se předvyplní vozidlem a termínem zítra 10:00–12:00 (výchozí délka 2 h); po odeslání je rezervace potvrzena a v kalendáři se zobrazí jako „Vaše rezervace“.",
    async run(app) {
      await app.login(U.jana);
      await app.calendarVehicle("2GH 7890");
      await app.calendarClick(D.at(1), 10, 0);
      app.checkText("#timetableGrid .tt2-notice", "Vybráno", "Kalendář potvrdí vybraný termín");
      app.check("Ve formuláři je předvybrané vozidlo Toyota Corolla 2GH 7890", app.$("#fVehicle").value === "9", app.$("#fVehicle").value);
      app.check("Začátek ve formuláři je zítra 10:00", app.$("#fStart").dataset.iso === D.iso(D.at(1, 10)), app.$("#fStart").dataset.iso);
      app.check("Konec ve formuláři je zítra 12:00", app.$("#fEnd").dataset.iso === D.iso(D.at(1, 12)), app.$("#fEnd").dataset.iso);
      await app.submitReservation();
      app.checkText("#formMsg", "automaticky potvrzena", "Rezervace je automaticky potvrzena");
      await app.calendarShowDay(D.at(1));
      app.check("Kalendář zobrazuje novou rezervaci jako „Vaše rezervace“", !!app.find("#timetableGrid .tt2-ev.mine", "Vaše rezervace"));
    }
  },
  {
    id: "AT-REZ-04", diagram: "REZ", uc: "Kontrola dostupnosti vozidla", actor: "Zaměstnanec (Jana)", impl: "ok",
    title: "Obsazené vozidlo nelze v kolizním termínu rezervovat",
    given: "Výchozí data: Volkswagen Passat — 3CD 5678 má zítra 09:00–15:00 potvrzenou rezervaci Lucie. Jana je přihlášená.",
    when: "V kalendáři zobrazí Passat 3CD 5678, zvolí předvolbu „Zítra (08:00–17:00)“ a klikne na „Vytvořit rezervaci“.",
    then: "Ve výběru vozidel je Passat označen „❌ (Obsazeno v tomto termínu)“ a nejde zvolit; po odeslání se zobrazí „Vozidlo Volkswagen Passat je v tomto termínu již rezervováno…“ a žádná rezervace nevznikne.",
    async run(app) {
      await app.login(U.jana);
      const before = app.text("#myResCount");
      await app.calendarVehicle("3CD 5678");
      await app.preset("tomorrow_1");
      const opt = app.optionFor("3CD 5678");
      app.check("Passat 3CD 5678 je ve výběru označen jako obsazený a nelze ho zvolit", opt.disabled && opt.textContent.includes("Obsazeno v tomto termínu"), opt.textContent);
      await app.submitReservation();
      app.checkText("#formMsg", "Vozidlo Volkswagen Passat je v tomto termínu již rezervováno.");
      app.check("Počet rezervací Jany se nezměnil", app.text("#myResCount") === before, app.text("#myResCount"));
    }
  },
  {
    id: "AT-REZ-05", diagram: "REZ", uc: "Kontrola dostupnosti vozidla", actor: "Zaměstnanec (Jana)", impl: "ok",
    title: "Vozidlo s prošlou STK nelze rezervovat",
    given: "Výchozí data: Škoda Superb — 1HI 9988 má prošlou STK. Jana je přihlášená.",
    when: "Prohlédne výběr vozidel, v kalendáři zobrazí Škoda Superb, zvolí „Zítra (08:00–17:00)“ a klikne na „Vytvořit rezervaci“.",
    then: "Superb je ve výběru „❌ (Prošlá STK — Nelze rezervovat)“, kalendář ukazuje „Vozidlo má prošlou STK…“ a odeslání skončí hláškou „Vozidlo Škoda Superb má prošlou STK … a nelze jej rezervovat!“.",
    async run(app) {
      await app.login(U.jana);
      const before = app.text("#myResCount");
      const opt = app.optionFor("1HI 9988");
      app.check("Superb je ve výběru označen „Prošlá STK — Nelze rezervovat“ a nelze ho zvolit", opt.disabled && opt.textContent.includes("Prošlá STK — Nelze rezervovat"), opt.textContent);
      await app.calendarVehicle("1HI 9988");
      app.checkText("#timetableGrid", "Vozidlo má prošlou STK", "Kalendář vozidla upozorní na prošlou STK");
      await app.preset("tomorrow_1");
      await app.submitReservation();
      app.checkText("#formMsg", "Vozidlo Škoda Superb má prošlou STK");
      app.check("Počet rezervací Jany se nezměnil", app.text("#myResCount") === before, app.text("#myResCount"));
    }
  },
  {
    id: "AT-REZ-06", diagram: "REZ", uc: "Kontrola dostupnosti vozidla", actor: "Zaměstnanec (Jana)", impl: "ok",
    title: "Zaměstnanec nemůže mít ve stejném čase dvě vozidla",
    given: "Výchozí data: Jana má právě probíhající rezervaci Škoda Octavia — 4AB 5678 (do 5 h od teď). Jana je přihlášená.",
    when: "Vybere Toyota Corolla — 2GH 7890, začátek za 1 h, konec za 3 h a klikne na „Vytvořit rezervaci“.",
    then: "Zobrazí se „V tomto časovém rozmezí již máte zarezervované jiné vozidlo. V jednom čase lze mít max 1 auto.“ a rezervace nevznikne.",
    async run(app) {
      await app.login(U.jana);
      const before = app.text("#myResCount");
      await app.chooseVehicle("2GH 7890");
      await app.pickDate("fStart", D.hours(1));
      await app.pickDate("fEnd", D.hours(3));
      await app.submitReservation();
      app.checkText("#formMsg", "V tomto časovém rozmezí již máte zarezervované jiné vozidlo.");
      app.check("Počet rezervací Jany se nezměnil", app.text("#myResCount") === before, app.text("#myResCount"));
    }
  },
  {
    id: "AT-REZ-07", diagram: "REZ", uc: "Vytvoření rezervace", actor: "Zaměstnanec (Jana)", impl: "ok",
    title: "Neplatný termín je odmítnut (minulost, méně než 30 min, konec před začátkem)",
    given: "Výchozí data, Jana je přihlášená, ve formuláři je vybrána Toyota Corolla — 2GH 7890.",
    when: "Postupně odešle termíny: a) včera 10:00–12:00, b) zítra 10:00–10:15, c) zítra 12:00–10:00.",
    then: "a) „Nelze vytvořit rezervaci v minulosti…“, b) „Minimální časový blok půjčení je 30 minut.“, c) „Zkontrolujte prosím termín nebo zvolte dostupné vozidlo.“; žádná rezervace nevznikne.",
    async run(app) {
      await app.login(U.jana);
      const before = app.text("#myResCount");
      await app.chooseVehicle("2GH 7890");
      await app.pickDate("fStart", D.at(-1, 10));
      await app.pickDate("fEnd", D.at(-1, 12));
      await app.submitReservation();
      app.checkText("#formMsg", "Nelze vytvořit rezervaci v minulosti.", "a) Termín v minulosti je odmítnut");
      await app.pickDate("fStart", D.at(1, 10));
      await app.pickDate("fEnd", D.at(1, 10, 15));
      await app.submitReservation();
      app.checkText("#formMsg", "Minimální časový blok půjčení je 30 minut.", "b) Termín kratší než 30 minut je odmítnut");
      await app.pickDate("fStart", D.at(1, 12));
      await app.pickDate("fEnd", D.at(1, 10));
      await app.submitReservation();
      app.checkText("#formMsg", "Zkontrolujte prosím termín nebo zvolte dostupné vozidlo.", "c) Konec před začátkem je odmítnut");
      app.check("Počet rezervací Jany se nezměnil", app.text("#myResCount") === before, app.text("#myResCount"));
    }
  },
  {
    id: "AT-REZ-08", diagram: "REZ", uc: "Zrušení / Úprava rezervace", actor: "Správce (Martin), Zaměstnanec (Jana)", impl: "ok",
    title: "Správce zruší potvrzenou rezervaci jiného zaměstnance a termín se uvolní",
    given: "Výchozí data: Lucie má na zítra 09:00–15:00 potvrzený Volkswagen Passat — 3CD 5678. Přihlášen je správce Martin.",
    when: "V záložce „Všechny rezervace“ klikne u rezervace Passatu 3CD 5678 na „Zrušit“ a potvrdí dialog. Poté se přihlásí Jana a zvolí „Zítra (08:00–17:00)“.",
    then: "Aplikace si vyžádá potvrzení; rezervace se přesune do „Zamítnuté a zrušené“ se stavem Zrušeno; Lucie dostane oznámení o zrušení; Jana vidí Passat 3CD 5678 na zítřek jako „✅ (Dostupné)“.",
    async run(app) {
      await app.login(U.martin);
      await app.adminTab("res");
      const row = app.getRow("#resSections", "3CD 5678");
      app.checkText(row, "Lucie Horáková", "Rezervace Passatu 3CD 5678 patří Lucii");
      await app.clickIn(row, "Zrušit");
      app.check("Aplikace si vyžádá potvrzení zrušení", app.confirms.some(c => c.includes("Opravdu chcete zrušit")), app.confirms.join(" | "));
      await app.click(app.get("#resSections details summary"), "Rozbalit sekci „Zamítnuté a zrušené“");
      app.checkText(app.getRow("#resSections details", "3CD 5678"), "Zrušeno", "Rezervace je v sekci „Zamítnuté a zrušené“ se stavem Zrušeno");
      app.check("Lucie dostala oznámení o zrušení", app.stored().notifications.some(n => n.who === U.lucie && n.text.includes("zrušena správcem")));
      await app.logout();
      await app.login(U.jana);
      await app.preset("tomorrow_1");
      const opt = app.optionFor("3CD 5678");
      app.check("Jana vidí Passat 3CD 5678 na zítřek jako dostupný", !opt.disabled && opt.textContent.includes("Dostupné"), opt.textContent);
    }
  },
  {
    id: "AT-REZ-09", diagram: "REZ", uc: "Zrušení / Úprava rezervace", actor: "Zaměstnanec", impl: "missing",
    title: "Zaměstnanec upraví nebo zruší vlastní rezervaci",
    given: "Zaměstnanec má budoucí potvrzenou rezervaci.",
    when: "V „Moje rezervace“ zvolí u rezervace Upravit (nový termín / vozidlo), resp. Zrušit.",
    then: "Úprava projde kontrolou dostupnosti a uloží se; zrušená rezervace přejde do stavu Zrušeno a termín se uvolní; zaměstnanec dostane oznámení.",
    note: "V1.0.0 v „Moje rezervace“ chybí akce Upravit / Zrušit — zrušit umí jen správce (AT-REZ-08). Aktivitní diagram „Zrušení / Úprava rezervace“ popisuje cílové chování."
  },
  {
    id: "AT-REZ-10", diagram: "REZ", uc: "Převzetí a vrácení vozidla", actor: "Zaměstnanec", impl: "missing",
    title: "Převzetí vozidla na začátku rezervace",
    given: "Zaměstnanec má potvrzenou rezervaci, jejíž začátek právě nastal.",
    when: "U rezervace zvolí „Převzít vozidlo“ a zadá počáteční stav tachometru (a paliva).",
    then: "Rezervace přejde do stavu IN_PROGRESS, vozidlo do stavu „V provozu“ a stav tachometru se uloží.",
    note: "Neimplementováno ve v1.0.0 (viz aktivitní diagram Převzetí a vrácení vozidla)."
  },
  {
    id: "AT-REZ-11", diagram: "REZ", uc: "Převzetí a vrácení vozidla", actor: "Zaměstnanec", impl: "missing",
    title: "Vrácení vozidla po skončení rezervace",
    given: "Zaměstnanec má převzaté vozidlo (rezervace IN_PROGRESS).",
    when: "Zvolí „Vrátit vozidlo“, zadá konečný stav tachometru a uvede, zda zjistil poškození.",
    then: "Rezervace přejde do stavu COMPLETED; bez poškození je vozidlo „Dostupné“, s poškozením se založí hlášení vady a vozidlo je „Mimo provoz / vyžaduje servis“.",
    note: "Neimplementováno ve v1.0.0."
  },
  {
    id: "AT-REZ-12", diagram: "REZ", uc: "Schvalování / Zamítání rezervací", actor: "Správce (Martin)", impl: "ok",
    title: "Správce schválí čekající rezervaci",
    given: "Výchozí data: Petr má rezervaci Toyota Corolla — 2GH 3456 ve stavu Čeká na schválení. Přihlášen je Martin.",
    when: "V panelu „Ke schválení“ klikne u rezervace Petra na „Schválit“.",
    then: "Seznam „Ke schválení“ je prázdný („Žádné požadavky ke schválení.“); v záložce „Všechny rezervace“ je rezervace 2GH 3456 ve stavu Potvrzeno.",
    async run(app) {
      await app.login(U.martin);
      const item = app.find("#pendingList .ritem", "Petr Dvořák");
      app.check("V „Ke schválení“ je rezervace Petra Dvořáka", !!item, app.text("#pendingList"));
      await app.clickIn(item, "Schválit");
      app.checkText("#pendingList", "Žádné požadavky ke schválení.");
      app.check("Počítadlo „Ke schválení“ ukazuje 0", app.text("#pendingCount") === "0", app.text("#pendingCount"));
      await app.adminTab("res");
      app.checkText(app.getRow("#resSections", "2GH 3456"), "Potvrzeno", "V „Všechny rezervace“ má rezervace 2GH 3456 stav Potvrzeno");
      app.check("Rezervace je uložena ve stavu CONFIRMED", app.storedReservation(2).status === "CONFIRMED", app.storedReservation(2).status);
    }
  },
  {
    id: "AT-REZ-13", diagram: "REZ", uc: "Schvalování / Zamítání rezervací", actor: "Správce (Martin)", impl: "ok",
    title: "Správce zamítne čekající rezervaci",
    given: "Výchozí data: Petr má rezervaci Toyota Corolla — 2GH 3456 ve stavu Čeká na schválení. Přihlášen je Martin.",
    when: "V panelu „Ke schválení“ klikne u rezervace Petra na „Zamítnout“.",
    then: "Rezervace zmizí ze seznamu „Ke schválení“ a v „Všechny rezervace → Zamítnuté a zrušené“ má stav Zamítnuto; Petr dostane oznámení o zamítnutí.",
    async run(app) {
      await app.login(U.martin);
      await app.clickIn(app.get("#pendingList .ritem", "Petr Dvořák"), "Zamítnout");
      app.checkText("#pendingList", "Žádné požadavky ke schválení.");
      await app.adminTab("res");
      await app.click(app.get("#resSections details summary"), "Rozbalit sekci „Zamítnuté a zrušené“");
      app.checkText(app.getRow("#resSections details", "2GH 3456"), "Zamítnuto", "Rezervace 2GH 3456 je mezi zamítnutými");
      app.check("Rezervace je uložena ve stavu REJECTED", app.storedReservation(2).status === "REJECTED", app.storedReservation(2).status);
      app.check("Petr dostal oznámení o zamítnutí", app.stored().notifications.some(n => n.who === U.petr && n.text.includes("zamítnuta")));
    }
  },
  {
    id: "AT-REZ-14", diagram: "REZ", uc: "Správa vozového parku", actor: "Správce (Martin), Zaměstnanec (Jana)", impl: "ok",
    title: "Správce přidá nové vozidlo a zaměstnanec si ho může rezervovat",
    given: "Výchozí data, přihlášen je Martin, záložka „Vozový park“.",
    when: "Klikne na „+ Přidat nové vozidlo“, vyplní Škoda Fabia, SPZ 9TS 0001, Hatchback, Ostrava — centrála, STK a ručení za rok, 1000 km a uloží. Poté se přihlásí Jana.",
    then: "Vozidlo 9TS 0001 je v tabulce vozového parku; Jana ho ve formuláři rezervace vidí jako „✅ (Dostupné)“.",
    async run(app) {
      await app.login(U.martin);
      await app.clickText("#adminFleet button", "+ Přidat nové vozidlo");
      await app.waitVisible("#vehicleModal", "Formulář vozidla");
      await app.fill("#mvName", "Škoda Fabia");
      await app.fill("#mvPlate", "9TS 0001");
      await app.choose("#mvType", "Hatchback");
      await app.fill("#mvLocation", "Ostrava — centrála");
      await app.pickDate("mvStkDate", D.at(365), { dateOnly: true });
      await app.pickDate("mvGreenCardDate", D.at(365), { dateOnly: true });
      await app.fill("#mvMileage", "1000");
      await app.clickText("#vehicleModal button", "Uložit vozidlo");
      app.checkVisible("#vehicleModal", false, "Formulář vozidla se zavře");
      app.checkText(app.getRow("#fleetTable", "9TS 0001"), "Škoda Fabia", "Vozidlo 9TS 0001 je v tabulce vozového parku");
      await app.logout();
      await app.login(U.jana);
      const opt = app.optionFor("9TS 0001");
      app.check("Jana vidí Škodu Fabia 9TS 0001 jako dostupnou", !opt.disabled && opt.textContent.includes("Dostupné"), opt.textContent);
    }
  },
  {
    id: "AT-REZ-15", diagram: "REZ", uc: "Správa vozového parku", actor: "Správce (Martin), Zaměstnanec (Jana)", impl: "ok",
    title: "Prošlá STK zadaná správcem vyvolá kritické upozornění a zablokuje vozidlo",
    given: "Výchozí data, přihlášen je Martin.",
    when: "V tabulce vozového parku klikne u Toyota Corolla — 2GH 7890 na „Upravit“, nastaví platnost STK na včerejší datum a uloží. Poté se přihlásí Jana.",
    then: "V tabulce je u vozidla „Prošlá“; v „Kritická upozornění“ je „Toyota Corolla (2GH 7890) má prošlou STK“; Jana vidí vozidlo jako „❌ (Prošlá STK — Nelze rezervovat)“.",
    async run(app) {
      await app.login(U.martin);
      await app.clickIn(app.getRow("#fleetTable", "2GH 7890"), "Upravit");
      await app.waitVisible("#vehicleModal", "Formulář vozidla");
      app.checkText("#vModalTitle", "Upravit vozidlo: Toyota Corolla", "Otevře se úprava vozidla Toyota Corolla");
      await app.pickDate("mvStkDate", D.at(-1), { dateOnly: true });
      await app.clickText("#vehicleModal button", "Uložit vozidlo");
      app.checkText(app.getRow("#fleetTable", "2GH 7890"), "Prošlá", "V tabulce je u vozidla STK označená jako „Prošlá“");
      app.checkText("#alertsList", "Toyota Corolla (2GH 7890) má prošlou STK", "Kritická upozornění obsahují prošlou STK vozidla");
      await app.logout();
      await app.login(U.jana);
      const opt = app.optionFor("2GH 7890");
      app.check("Jana nemůže vozidlo vybrat (Prošlá STK)", opt.disabled && opt.textContent.includes("Prošlá STK"), opt.textContent);
    }
  },
  {
    id: "AT-REZ-16", diagram: "REZ", uc: "Správa vozového parku", actor: "Správce (Martin)", impl: "ok",
    title: "Správce odebere vozidlo z flotily",
    given: "Výchozí data: Hyundai i30 — 8KL 3344 má dnes potvrzenou rezervaci Lucie. Přihlášen je Martin.",
    when: "V tabulce vozového parku klikne u Hyundai i30 na „Smazat“ a potvrdí dialog.",
    then: "Aplikace si vyžádá potvrzení; vozidlo zmizí z tabulky i z dat a odstraní se i jeho rezervace.",
    async run(app) {
      await app.login(U.martin);
      await app.clickIn(app.getRow("#fleetTable", "8KL 3344"), "Smazat");
      app.check("Aplikace si vyžádá potvrzení odebrání", app.confirms.some(c => c.includes("odebrat toto vozidlo")), app.confirms.join(" | "));
      app.check("Vozidlo 8KL 3344 zmizelo z tabulky", !app.row("#fleetTable", "8KL 3344"));
      const data = app.stored();
      app.check("Vozidlo je odstraněné z uložených dat", !data.vehicles.some(v => v.plate === "8KL 3344"));
      app.check("Rezervace odebraného vozidla jsou odstraněné", !data.reservations.some(r => r.vehicleId === 12));
    }
  },
  {
    id: "AT-REZ-17", diagram: "REZ", uc: "Správa vozového parku", actor: "Správce (Martin)", impl: "ok",
    title: "Přehled STK a povinného ručení s filtry",
    given: "Testovací data: Škoda Superb 1HI 9988 má STK prošlou před 30 dny; Volkswagen Passat 3CD 9900 má STK za 10 dní a ručení prošlé před 5 dny; ostatní vozidla mají platnost rok dopředu. Přihlášen je Martin.",
    when: "Otevře záložku „STK / Ručení“ a postupně přepne filtry „Vše“, „Pouze STK“, „Pouze Ručení“.",
    then: "„Vše“: červeně Superb (STK) a Passat 3CD 9900 (Ručení), oranžově Passat 3CD 9900 (STK, zbývá 10 dní). „Pouze STK“ ukáže jen 2 položky STK, „Pouze Ručení“ jen 1 položku ručení.",
    async run(app) {
      await app.login(U.martin);
      await app.adminTab("stk");
      const items = () => app.$$("#stkTabList .ritem").map(el => ({ text: norm(el.textContent), kind: norm(el.querySelector(".badge").textContent), red: !!el.querySelector(".badge.rejected") }));
      let list = items();
      app.check("Filtr „Vše“ zobrazí 3 položky", list.length === 3, list.map(i => i.text).join(" | "));
      app.check("Červeně: Škoda Superb (1HI 9988) — prošlá STK", list.some(i => i.red && i.kind === "STK" && i.text.includes("Škoda Superb (1HI 9988)")));
      app.check("Červeně: Volkswagen Passat (3CD 9900) — prošlé ručení", list.some(i => i.red && i.kind === "Ručení" && i.text.includes("Volkswagen Passat (3CD 9900)")));
      app.check("Oranžově: Volkswagen Passat (3CD 9900) — STK, zbývá 10 dní", list.some(i => !i.red && i.kind === "STK" && i.text.includes("3CD 9900") && i.text.includes("zbývá 10 dní")));
      await app.click(app.$("#filterStkOnly"), "Přepnout filtr „Pouze STK“");
      list = items();
      app.check("„Pouze STK“ zobrazí jen 2 položky STK", list.length === 2 && list.every(i => i.kind === "STK"), list.map(i => i.text).join(" | "));
      await app.click(app.$("#filterGcOnly"), "Přepnout filtr „Pouze Ručení“");
      list = items();
      app.check("„Pouze Ručení“ zobrazí jen 1 položku ručení", list.length === 1 && list[0].kind === "Ručení", list.map(i => i.text).join(" | "));
    }
  },
  {
    id: "AT-REZ-18", diagram: "REZ", uc: "Správa uživatelů a přístupů", actor: "Všechny role", impl: "ok",
    title: "Každá role vidí jen své funkce",
    given: "Výchozí data, nikdo není přihlášen.",
    when: "Postupně se přihlásí Jana (zaměstnanec), Martin (správce) a administrátor.",
    then: "Nepřihlášený vidí jen uvítání; zaměstnanec formulář rezervace bez správcovských panelů; správce panely správy bez správy uživatelů; administrátor správcovské panely i „Správa uživatelů a oprávnění“.",
    async run(app) {
      app.checkVisible("#loggedOutView", true, "Nepřihlášený uživatel vidí uvítací panel");
      app.checkVisible("#employeeView", false, "Nepřihlášený nevidí formulář rezervace");
      app.checkVisible("#managerView", false, "Nepřihlášený nevidí správu vozového parku");
      await app.login(U.jana);
      app.checkVisible("#employeeView", true, "Zaměstnanec vidí formulář rezervace");
      app.checkVisible("#managerView", false, "Zaměstnanec nevidí správu vozového parku");
      app.checkVisible("#adminView", false, "Zaměstnanec nevidí správu uživatelů");
      await app.logout();
      await app.login(U.martin);
      app.checkVisible("#managerView", true, "Správce vidí správu vozového parku");
      app.checkVisible("#adminView", false, "Správce nevidí správu uživatelů");
      app.checkVisible("#employeeView", false, "Správce nevidí zaměstnanecký formulář");
      await app.logout();
      await app.login(U.admin);
      app.checkVisible("#managerView", true, "Administrátor vidí správu vozového parku");
      app.checkVisible("#adminView", true, "Administrátor vidí „Správa uživatelů a oprávnění“");
    }
  },

  /* ===================== SPR — Správa rezervací ===================== */
  {
    id: "AT-SPR-01", diagram: "SPR", uc: "Ověření způsobilosti uživatele", actor: "Zaměstnanec se zákazem řízení (Petr Dvořák)", impl: "ok",
    title: "Zaměstnanec se zákazem řízení nemůže vytvořit rezervaci",
    given: "Výchozí data: Petr má pozastavené oprávnění k řízení.",
    when: "Petr se přihlásí a pokusí se vytvořit rezervaci.",
    then: "Zobrazí se banner „🚫 Pozastaveno oprávnění k řízení“; tlačítko je neaktivní s textem „Řízení pozastaveno (Nelze rezervovat)“; kalendář je jen pro čtení; žádná rezervace nevznikne.",
    async run(app) {
      await app.login(U.petr);
      app.checkVisible("#driverBanBanner", true, "Zobrazí se banner o pozastaveném oprávnění");
      app.checkText("#driverBanBanner", "Pozastaveno oprávnění k řízení");
      const btn = app.$("#subResBtn");
      app.check("Tlačítko rezervace je neaktivní: „Řízení pozastaveno (Nelze rezervovat)“", btn.disabled && norm(btn.textContent) === "Řízení pozastaveno (Nelze rezervovat)", btn.textContent);
      app.checkText("#timetableGrid", "kalendář je pouze pro čtení", "Kalendář je jen pro čtení");
      const before = app.stored().reservations.length;
      await app.click(btn, "Pokusit se kliknout na neaktivní tlačítko");
      app.check("Žádná rezervace nevznikla", app.stored().reservations.length === before);
    }
  },
  {
    id: "AT-SPR-02", diagram: "SPR", uc: "Ověření způsobilosti uživatele", actor: "Administrátor, Zaměstnanec (Jana)", impl: "partial",
    title: "Odebrání oprávnění k řízení se okamžitě projeví při rezervaci",
    given: "Výchozí data, přihlášen je administrátor.",
    when: "Ve „Správa uživatelů“ klikne u Jany na „Upravit“, odškrtne „Oprávněn řídit služební vozidla“ a uloží. Poté se přihlásí Jana.",
    then: "V tabulce uživatelů je u Jany „Zákaz“; Jana vidí banner o pozastaveném oprávnění a nemůže rezervovat.",
    note: "Pravidlo „1 rok bez nehody“ systém v1.0.0 neeviduje — způsobilost posuzuje administrátor a zapíná / vypíná ji příznakem oprávnění k řízení.",
    async run(app) {
      await app.login(U.admin);
      await app.clickIn(app.getRow("#usersTable", U.jana), "Upravit");
      await app.waitVisible("#userModal", "Formulář uživatele");
      await app.setChecked("#muCanDrive", false, "Odškrtnout „Oprávněn řídit služební vozidla“");
      await app.clickText("#userModal button", "Uložit uživatele");
      app.checkText(app.getRow("#usersTable", U.jana), "Zákaz", "U Jany je v tabulce „Zákaz“");
      await app.logout();
      await app.login(U.jana);
      app.checkVisible("#driverBanBanner", true, "Jana vidí banner o pozastaveném oprávnění");
      app.check("Jana nemůže odeslat rezervaci", app.$("#subResBtn").disabled);
    }
  },
  {
    id: "AT-SPR-03", diagram: "SPR", uc: "Odeslání oznámení o změně stavu («extend» Vytvoření rezervace)", actor: "Zaměstnanec (Jana), Správce (Martin)", impl: "partial",
    title: "Vytvoření rezervace ke schválení odešle oznámení zaměstnanci i správci",
    given: "Výchozí data, Jana je přihlášená.",
    when: "Vytvoří rezervaci Dacia Duster — 5IJ 7890 od zítřka 08:00 na 5 dní. Poté se přihlásí Martin.",
    then: "Jana má v „Oznámení“: „Rezervace vozidla Dacia Duster přesahuje 3 dny a čeká na schválení správce.“; Martin má: „Nová rezervace ke schválení: Dacia Duster (Jana Nováková, … dní).“",
    note: "Místo e-mailu se v1.0.0 posílají oznámení v aplikaci (panel „Oznámení“). Napojení na e-mailovou službu je v plánu.",
    async run(app) {
      await app.login(U.jana);
      await app.chooseVehicle("5IJ 7890");
      await app.pickDate("fStart", D.at(1, 8));
      await app.pickDate("fEnd", D.at(5, 17));
      await app.submitReservation();
      app.checkText("#notifList", "Rezervace vozidla Dacia Duster přesahuje 3 dny a čeká na schválení správce.", "Jana dostane oznámení o čekající rezervaci");
      await app.logout();
      await app.login(U.martin);
      app.checkText("#notifList", "Nová rezervace ke schválení: Dacia Duster (Jana Nováková", "Správce dostane oznámení o nové rezervaci ke schválení");
    }
  },
  {
    id: "AT-SPR-04", diagram: "SPR", uc: "Odeslání oznámení o změně stavu («extend» Schvalování)", actor: "Správce (Martin), Zaměstnanec (Petr)", impl: "partial",
    title: "Schválení rezervace odešle zaměstnanci oznámení",
    given: "Výchozí data: Petr má rezervaci Toyota Corolla — 2GH 3456 ke schválení. Přihlášen je Martin.",
    when: "Martin rezervaci schválí. Poté se přihlásí Petr.",
    then: "Petr má v „Oznámení“ zprávu „Vaše rezervace vozidla Toyota Corolla (…) byla schválena.“",
    note: "Oznámení v aplikaci místo e-mailu (viz AT-SPR-03).",
    async run(app) {
      await app.login(U.martin);
      await app.clickIn(app.get("#pendingList .ritem", "Petr Dvořák"), "Schválit");
      await app.logout();
      await app.login(U.petr);
      app.checkText("#notifList", "Vaše rezervace vozidla Toyota Corolla", "Petr má oznámení o své rezervaci");
      app.checkText("#notifList", "byla schválena.", "Oznámení říká, že rezervace byla schválena");
    }
  },
  {
    id: "AT-SPR-05", diagram: "SPR", uc: "Schvalování / Zamítání rezervací", actor: "Správce (Martin)", impl: "ok",
    title: "Akce u rezervace odpovídají jejímu stavu (stavový model)",
    given: "Výchozí data, přihlášen je Martin, záložka „Všechny rezervace“.",
    when: "Prohlédne akce u čekající, potvrzené budoucí, proběhlé a zamítnuté rezervace; poté čekající rezervaci zamítne.",
    then: "Čekající: Schválit + Zamítnout; potvrzená budoucí: jen Zrušit; proběhlá a zamítnutá/zrušená: žádná akce. Po zamítnutí už rezervace žádnou akci nenabízí.",
    note: "Diagram uvádí při vytvoření přechod DRAFT → PENDING. Aplikace stav DRAFT nemá: rezervace do 3 dnů vzniká rovnou jako CONFIRMED, delší jako PENDING.",
    async run(app) {
      await app.login(U.martin);
      await app.adminTab("res");
      const buttons = row => [...row.querySelectorAll("button")].map(b => norm(b.textContent));
      const pending = buttons(app.getRow("#resSections", "2GH 3456"));
      app.check("Čekající rezervace nabízí „Schválit“ a „Zamítnout“", pending.join(",") === "Schválit,Zamítnout", pending.join(", "));
      const upcoming = buttons(app.getRow("#resSections", "3CD 5678"));
      app.check("Potvrzená budoucí rezervace nabízí jen „Zrušit“", upcoming.join(",") === "Zrušit", upcoming.join(", "));
      const past = app.getRow("#resSections", "4AB 1234");
      app.check("Proběhlá rezervace nenabízí žádnou akci", buttons(past).length === 0 && norm(past.textContent).includes("proběhlo"), past.textContent);
      await app.clickIn(app.getRow("#resSections", "2GH 3456"), "Zamítnout");
      await app.click(app.get("#resSections details summary"), "Rozbalit sekci „Zamítnuté a zrušené“");
      const closed = app.$$("#resSections details tbody tr");
      app.check("Zamítnuté a zrušené rezervace nenabízejí žádnou akci", closed.length >= 2 && closed.every(r => buttons(r).length === 0), `${closed.length} řádků`);
      app.checkText(app.getRow("#resSections details", "2GH 3456"), "Zamítnuto", "Zamítnutá rezervace je mezi zamítnutými");
    }
  },
  {
    id: "AT-SPR-06", diagram: "SPR", uc: "Zrušení / Úprava rezervace («include» Kontrola dostupnosti)", actor: "Zaměstnanec, Správce", impl: "missing",
    title: "Úprava rezervace na obsazený termín je odmítnuta",
    given: "Zaměstnanec má budoucí rezervaci; jiné vozidlo / termín je obsazený.",
    when: "Upraví rezervaci na termín, kdy je vozidlo obsazené, a uloží.",
    then: "Zobrazí se chyba „termín obsazen“ a původní rezervace zůstane beze změny; úprava na volný termín se uloží a odejde oznámení o změně.",
    note: "Úprava rezervace není ve v1.0.0 implementovaná."
  },

  /* ===================== UCT — Správa účtů ===================== */
  {
    id: "AT-UCT-01", diagram: "UCT", uc: "Ověření identity při přihlášení", actor: "Zaměstnanec (Jana)", impl: "ok",
    title: "Přihlášení platným e-mailem a heslem, odhlášení",
    given: "Výchozí data, nikdo není přihlášen.",
    when: "Klikne na „Přihlásit se“, zadá jana.novakova@carside.cz a heslo „heslo“ a odešle formulář. Poté klikne na „Odhlásit se“.",
    then: "Horní lišta ukazuje „Jana Nováková (Zaměstnanec)“; log obsahuje „200 OK — Uživatel přihlášen“. Po odhlášení se zobrazí uvítací panel a tlačítko „Přihlásit se“.",
    async run(app) {
      await app.loginWithForm(U.jana, "heslo");
      await app.waitFor(() => app.text("#topbarAuth").includes("Jana Nováková"), "Po přihlášení se v liště nezobrazilo jméno.");
      app.checkText("#topbarAuth", "Jana Nováková (Zaměstnanec)", "Horní lišta ukazuje jméno a roli");
      app.checkVisible("#loginModal", false, "Přihlašovací okno se zavře");
      await app.openLog();
      app.checkText("#logBody", "200 OK — Uživatel přihlášen (Jana Nováková, role: employee)", "Log zaznamená úspěšné přihlášení");
      await app.logout();
      app.checkVisible("#loggedOutView", true, "Po odhlášení se zobrazí uvítací panel");
      app.checkText("#logBody", "Uživatel Jana Nováková se odhlásil", "Log zaznamená odhlášení");
    }
  },
  {
    id: "AT-UCT-02", diagram: "UCT", uc: "Ověření identity při přihlášení", actor: "Neověřený uživatel", impl: "ok",
    title: "Přihlášení s chybným heslem je odmítnuto",
    given: "Výchozí data, nikdo není přihlášen.",
    when: "Zadá jana.novakova@carside.cz a heslo „spatne-heslo“ a odešle formulář.",
    then: "Zobrazí se „Nesprávný e-mail nebo heslo.“, uživatel zůstane nepřihlášený a log obsahuje „401 Unauthorized“.",
    async run(app) {
      await app.loginWithForm(U.jana, "spatne-heslo");
      app.checkText("#loginMsg", "Nesprávný e-mail nebo heslo.");
      app.checkVisible("#loginModal", true, "Přihlašovací okno zůstane otevřené");
      await app.click(app.$("#loginModal .cdp-nav"), "Zavřít přihlašovací okno");
      app.checkText("#topbarAuth", "Přihlásit se", "Uživatel zůstal nepřihlášený");
      await app.openLog();
      app.checkText("#logBody", "401 Unauthorized — Neplatný email nebo heslo", "Log zaznamená odmítnuté přihlášení");
    }
  },
  {
    id: "AT-UCT-03", diagram: "UCT", uc: "Vytvoření uživatelského účtu", actor: "Administrátor, nový zaměstnanec", impl: "ok",
    title: "Administrátor vytvoří účet a nový uživatel se přihlásí",
    given: "Výchozí data (5 uživatelů), přihlášen je administrátor.",
    when: "Klikne na „+ Nový zaměstnanec“, vyplní Tomáš Testovací, tomas.testovaci@carside.cz, roli Zaměstnanec a uloží. Poté se odhlásí a Tomáš se přihlásí e-mailem a výchozím heslem „heslo“.",
    then: "Formulář předvyplní kód EMP-006; uživatel je v tabulce (počet 6); Tomáš se úspěšně přihlásí a vidí zaměstnanecký pohled.",
    async run(app) {
      await app.login(U.admin);
      await app.clickText("#adminView button", "+ Nový zaměstnanec");
      await app.waitVisible("#userModal", "Formulář uživatele");
      app.check("Formulář předvyplní kód zaměstnance EMP-006", app.$("#muCode").value === "EMP-006", app.$("#muCode").value);
      await app.fill("#muFirstName", "Tomáš");
      await app.fill("#muLastName", "Testovací");
      await app.fill("#muEmail", "tomas.testovaci@carside.cz");
      await app.fill("#muPhone", "+420 700 000 000");
      await app.choose("#muRole", "employee");
      await app.clickText("#userModal button", "Uložit uživatele");
      const row = app.getRow("#usersTable", "tomas.testovaci@carside.cz");
      app.checkText(row, "Tomáš Testovací", "Nový uživatel je v tabulce");
      app.checkText(row, "Zaměstnanec", "Nový uživatel má roli Zaměstnanec");
      app.check("Počet uživatelů je 6", app.text("#userCount") === "6", app.text("#userCount"));
      await app.logout();
      await app.loginWithForm("tomas.testovaci@carside.cz", "heslo");
      await app.waitFor(() => app.text("#topbarAuth").includes("Tomáš Testovací"), "Nový uživatel se nepřihlásil.");
      app.checkText("#topbarAuth", "Tomáš Testovací (Zaměstnanec)", "Nový uživatel je přihlášen");
      app.checkVisible("#employeeView", true, "Nový uživatel vidí zaměstnanecký pohled");
    }
  },
  {
    id: "AT-UCT-04", diagram: "UCT", uc: "Vytvoření uživatelského účtu", actor: "Administrátor", impl: "ok",
    title: "Účet s již použitým e-mailem nelze vytvořit",
    given: "Výchozí data, přihlášen je administrátor.",
    when: "Vytvoří nového zaměstnance s e-mailem jana.novakova@carside.cz.",
    then: "Aplikace zobrazí „Uživatel s tímto e-mailem již existuje.“ a počet uživatelů zůstane 5.",
    async run(app) {
      await app.login(U.admin);
      await app.clickText("#adminView button", "+ Nový zaměstnanec");
      await app.waitVisible("#userModal", "Formulář uživatele");
      await app.fill("#muFirstName", "Jana");
      await app.fill("#muLastName", "Duplicitní");
      await app.fill("#muEmail", U.jana);
      await app.clickText("#userModal button", "Uložit uživatele");
      app.checkAlert("Uživatel s tímto e-mailem již existuje.");
      await app.clickText("#userModal button", "Zrušit", "Zavřít formulář tlačítkem „Zrušit“");
      app.check("Počet uživatelů zůstal 5", app.text("#userCount") === "5", app.text("#userCount"));
    }
  },
  {
    id: "AT-UCT-05", diagram: "UCT", uc: "Přiřazení role", actor: "Administrátor, Lucie Horáková", impl: "ok",
    title: "Změna role zaměstnance na správce",
    given: "Výchozí data, přihlášen je administrátor.",
    when: "U Lucie Horákové klikne na „Upravit“, změní roli na „Správce flotily“ a uloží. Poté se Lucie přihlásí (lucie.horakova@carside.cz / heslo).",
    then: "V tabulce má Lucie roli „Správce flotily“; po přihlášení vidí panely správce („Ke schválení“, vozový park) a ne zaměstnanecký formulář.",
    async run(app) {
      await app.login(U.admin);
      await app.clickIn(app.getRow("#usersTable", U.lucie), "Upravit");
      await app.waitVisible("#userModal", "Formulář uživatele");
      await app.choose("#muRole", "manager");
      await app.clickText("#userModal button", "Uložit uživatele");
      app.checkText(app.getRow("#usersTable", U.lucie), "Správce flotily", "Lucie má v tabulce roli Správce flotily");
      await app.logout();
      await app.loginWithForm(U.lucie, "heslo");
      await app.waitFor(() => app.text("#topbarAuth").includes("Lucie Horáková"), "Lucie se nepřihlásila.");
      app.checkText("#topbarAuth", "Lucie Horáková (Správce flotily)", "Lucie je přihlášena jako správce");
      app.checkVisible("#managerView", true, "Lucie vidí panely správce");
      app.checkVisible("#employeeView", false, "Lucie už nevidí zaměstnanecký formulář");
    }
  },
  {
    id: "AT-UCT-06", diagram: "UCT", uc: "Deaktivace / smazání účtu", actor: "Administrátor", impl: "missing",
    title: "Deaktivovaný nebo smazaný účet se nemůže přihlásit",
    given: "Existuje aktivní účet zaměstnance.",
    when: "Administrátor účet deaktivuje (resp. smaže) a zaměstnanec se pokusí přihlásit.",
    then: "Přihlášení je odmítnuto; deaktivovaný účet je v tabulce označen jako neaktivní, smazaný v tabulce chybí; jeho budoucí rezervace se zruší.",
    note: "V1.0.0 chybí tlačítko pro deaktivaci i smazání; atribut status (ACTIVE) se v aplikaci nemění."
  },
  {
    id: "AT-UCT-07", diagram: "UCT", uc: "Reset hesla", actor: "Zaměstnanec", impl: "partial",
    title: "Žádost o obnovu zapomenutého hesla",
    given: "Výchozí data, nikdo není přihlášen.",
    when: "V přihlašovacím okně klikne na „Zapomenuté heslo?“, zadá neexistuje@carside.cz a odešle; poté zadá jana.novakova@carside.cz a odešle.",
    then: "Pro neznámý e-mail se zobrazí „E-mail nebyl v systému nalezen.“; pro existující „Instrukce pro obnovu hesla byly odeslány na váš e-mail.“; log obsahuje „POST /auth/reset-password“.",
    note: "Odeslání e-mailu s odkazem a samotná změna hesla jsou zatím simulované (jen hláška a záznam v logu).",
    async run(app) {
      await app.openLogin();
      await app.clickText("#loginModal button", "Zapomenuté heslo?");
      await app.waitVisible("#resetModal", "Okno obnovy hesla");
      await app.fill("#rEmail", "neexistuje@carside.cz");
      await app.clickText("#resetModal button", "Odeslat instrukce");
      app.checkText("#resetMsg", "E-mail nebyl v systému nalezen.");
      await app.fill("#rEmail", U.jana);
      await app.clickText("#resetModal button", "Odeslat instrukce");
      app.checkText("#resetMsg", "Instrukce pro obnovu hesla byly odeslány na váš e-mail.");
      await app.openLog();
      app.checkText("#logBody", `POST /auth/reset-password (${U.jana})`, "Log zaznamená žádost o reset hesla");
    }
  },
  {
    id: "AT-UCT-08", diagram: "UCT", uc: "Reset hesla", actor: "Administrátor, Zaměstnanec (Jana)", impl: "partial",
    title: "Administrátor odešle zaměstnanci odkaz pro reset hesla",
    given: "Výchozí data, přihlášen je administrátor.",
    when: "U Jany klikne na „Reset hesla“. Poté se přihlásí Jana.",
    then: "Aplikace potvrdí „Instrukce k resetu hesla byly zaslány na jana.novakova@carside.cz.“; Jana má v „Oznámení“: „Správce vám zaslal odkaz pro resetování hesla.“",
    note: "Samotná změna hesla přes odkaz zatím není implementovaná.",
    async run(app) {
      await app.login(U.admin);
      await app.clickIn(app.getRow("#usersTable", U.jana), "Reset hesla");
      app.checkAlert(`Instrukce k resetu hesla byly zaslány na ${U.jana}.`);
      await app.logout();
      await app.login(U.jana);
      app.checkText("#notifList", "Správce vám zaslal odkaz pro resetování hesla.", "Jana má oznámení s odkazem pro reset hesla");
    }
  },

  /* ===================== PRV — Provoz vozidla ===================== */
  {
    id: "AT-PRV-01", diagram: "PRV", uc: "Kontrola stavu při převzetí / vrácení", actor: "Zaměstnanec", impl: "missing",
    title: "Kontrola stavu vozidla při převzetí a vrácení",
    given: "Zaměstnanec přebírá (vrací) rezervované vozidlo.",
    when: "Projde kontrolní seznam stavu vozidla a zadá stav tachometru a paliva («include»).",
    then: "Bez zadání tachometru a paliva nelze kontrolu dokončit; údaje se uloží k rezervaci; při zjištěné závadě lze rovnou založit hlášení («extend»).",
    note: "Neimplementováno ve v1.0.0 — vazba na AT-REZ-10 / AT-REZ-11."
  },
  {
    id: "AT-PRV-02", diagram: "PRV", uc: "Zadání stavu tachometru a paliva", actor: "Správce (Martin)", impl: "partial",
    title: "Aktualizace stavu tachometru vozidla",
    given: "Výchozí data: Toyota Corolla — 2GH 7890 má 62 000 km. Přihlášen je Martin.",
    when: "U vozidla klikne na „Upravit“, zadá najeté kilometry 62 500 a uloží.",
    then: "V tabulce vozového parku je u vozidla 62 500 km a hodnota je uložená.",
    note: "Tachometr zatím zadává jen správce ve formuláři vozidla; zaměstnanec ho při převzetí/vrácení nezadává a stav paliva se neeviduje.",
    async run(app) {
      await app.login(U.martin);
      await app.clickIn(app.getRow("#fleetTable", "2GH 7890"), "Upravit");
      await app.waitVisible("#vehicleModal", "Formulář vozidla");
      await app.fill("#mvMileage", "62500");
      await app.clickText("#vehicleModal button", "Uložit vozidlo");
      const km = app.getRow("#fleetTable", "2GH 7890").children[4];
      app.check("V tabulce je u vozidla 62 500 km", app.text(km).replace(/\D/g, "") === "62500", app.text(km));
      app.check("Stav tachometru je uložen", app.stored().vehicles.find(v => v.id === 9).mileage === 62500);
    }
  },
  {
    id: "AT-PRV-03", diagram: "PRV", uc: "Hlášení závady nebo poškození vozidla", actor: "Zaměstnanec (Jana), Správce (Martin)", impl: "ok",
    title: "Zaměstnanec nahlásí vadu a správce ji vidí k řešení",
    given: "Výchozí data, Jana je přihlášená.",
    when: "Klikne na „⚠️ Nahlásit vadu na voze“, vybere Toyota Corolla (2GH 7890), popíše „Svítí kontrolka tlaku v pneumatikách.“ a odešle. Otevře detail vozidla v bočním panelu. Poté se přihlásí Martin.",
    then: "Aplikace potvrdí odeslání hlášení; detail vozidla ukazuje otevřenou vadu; Martin má oznámení „Nahlášena nová vada u vozidla Toyota Corolla (2GH 7890)“, vada je v „Kritická upozornění“ (VADA) a v záložce „Hlášené vady / Chyby“ jako otevřená.",
    async run(app) {
      await app.login(U.jana);
      await app.clickText("#employeeView button", "Nahlásit vadu na voze");
      await app.waitVisible("#reportDefectModal", "Formulář hlášení vady");
      await app.choose("#rdVehicle", "9");
      await app.fill("#rdText", "Svítí kontrolka tlaku v pneumatikách.");
      await app.clickText("#reportDefectModal button", "Odeslat hlášení");
      app.checkAlert("Hlášení o vadě bylo úspěšně odesláno správci flotily.");
      await app.click(app.get("#fleetList .fleetcard", "2GH 7890"), "Otevřít detail vozidla Toyota Corolla 2GH 7890 v bočním panelu");
      await app.waitVisible("#vehicleDetailModal", "Detail vozidla");
      app.checkText("#vdBody", "Otevřená vada: Svítí kontrolka tlaku v pneumatikách.", "Detail vozidla ukazuje nahlášenou otevřenou vadu");
      await app.clickText("#vehicleDetailModal button", "Zavřít");
      await app.logout();
      await app.login(U.martin);
      app.checkText("#notifList", "Nahlášena nová vada u vozidla Toyota Corolla (2GH 7890)", "Správce dostane oznámení o nové vadě");
      const alert = app.row("#alertsList", "Svítí kontrolka tlaku");
      app.check("Vada je v kritických upozorněních jako VADA", !!alert && norm(alert.textContent).startsWith("VADA"), app.text("#alertsList"));
      await app.adminTab("defects");
      app.checkText(app.getRow("#defectsTabList", "Svítí kontrolka tlaku"), "Otevřená", "V záložce vad je hlášení jako otevřené");
    }
  },
  {
    id: "AT-PRV-04", diagram: "PRV", uc: "Řešení škody / servisu", actor: "Správce (Martin)", impl: "ok",
    title: "Správce označí vadu jako vyřešenou",
    given: "Výchozí data: u Škoda Superb je otevřená vada „Nefunkční vyhřívání sedadla řidiče.“ Přihlášen je Martin.",
    when: "V záložce „Hlášené vady / Chyby“ klikne u vady na „Označit vyřešeno“.",
    then: "Vada se přesune do „Vyřešené vady a opravy (1)“ se stavem Vyřešeno a zmizí z „Kritická upozornění“.",
    async run(app) {
      await app.login(U.martin);
      app.checkText("#alertsList", "Nefunkční vyhřívání", "Před vyřešením je vada v kritických upozorněních");
      await app.adminTab("defects");
      await app.clickIn(app.getRow("#defectsTabList", "Nefunkční vyhřívání"), "Označit vyřešeno");
      app.checkText("#defectsTabList", "Vyřešené vady a opravy (1)", "Vada je v sekci vyřešených");
      app.checkText(app.getRow("#defectsTabList", "Nefunkční vyhřívání"), "Vyřešeno", "Vada má stav Vyřešeno");
      app.checkNoText("#alertsList", "Nefunkční vyhřívání", "Vada zmizela z kritických upozornění");
      const defect = app.stored().vehicles.find(v => v.id === 3).defects.find(d => d.id === 101);
      app.check("Vada je uložena ve stavu RESOLVED", defect.status === "RESOLVED", defect.status);
    }
  },
  {
    id: "AT-PRV-05", diagram: "PRV", uc: "Řešení škody / servisu", actor: "Správce (Martin)", impl: "ok",
    title: "Správce upraví popis a stav vady a poté ji smaže",
    given: "Výchozí data: otevřená vada u Škoda Superb. Přihlášen je Martin, záložka „Hlášené vady / Chyby“.",
    when: "Klikne na „Upravit“, změní popis na „Vyhřívání sedadla vyměněno v servisu.“ a stav na „Vyřešeno / Opraveno“ a uloží. Poté klikne na „Smazat“ a potvrdí.",
    then: "Vada má nový popis a stav Vyřešeno; po smazání se zobrazí „Žádné nahlášené vady v systému.“",
    async run(app) {
      await app.login(U.martin);
      await app.adminTab("defects");
      await app.clickIn(app.getRow("#defectsTabList", "Nefunkční vyhřívání"), "Upravit");
      await app.waitVisible("#editDefectModal", "Formulář úpravy vady");
      app.check("Formulář je předvyplněný původním popisem", app.$("#edText").value === "Nefunkční vyhřívání sedadla řidiče.", app.$("#edText").value);
      await app.fill("#edText", "Vyhřívání sedadla vyměněno v servisu.");
      await app.choose("#edStatus", "RESOLVED");
      await app.clickText("#editDefectModal button", "Uložit změny");
      app.checkText(app.getRow("#defectsTabList", "Vyhřívání sedadla vyměněno v servisu."), "Vyřešeno", "Vada má nový popis a stav Vyřešeno");
      await app.clickIn(app.getRow("#defectsTabList", "Vyhřívání sedadla vyměněno"), "Smazat");
      app.check("Aplikace si vyžádá potvrzení smazání", app.confirms.some(c => c.includes("smazat tuto hlášenou vadu")));
      app.checkText("#defectsTabList", "Žádné nahlášené vady v systému.");
    }
  },

  /* ===================== RID — Řidičský průkaz ===================== */
  {
    id: "AT-RID-01", diagram: "RID", uc: "Nahrání řidičského průkazu", actor: "Zaměstnanec (Petr), Administrátor", impl: "partial",
    title: "Zaměstnanec nahraje doklad (odvolání s přílohou)",
    given: "Výchozí data: Petr má zákaz řízení a podané odvolání ve stavu „Čeká na vyřízení“.",
    when: "Petr klikne na „Podat odvolání / Zobrazit stav“, napíše zdůvodnění, přiloží obrázek ridicsky_prukaz.png a odešle. Poté se přihlásí administrátor a otevře žádost Petra.",
    then: "Okno ukazuje stav „Čeká na vyřízení adminem“; po odeslání aplikace potvrdí „Vaše odvolání bylo odesláno k přezkoumání administrátorovi.“; administrátor má oznámení o odvolání a v detailu žádosti vidí přílohu ridicsky_prukaz.png s náhledem.",
    note: "Nahrání dokladu je v1.0.0 řešeno jako odvolání proti zákazu řízení s přílohou; obecné nahrání ŘP (bez zákazu) a nahrání správcem chybí (AT-RID-06).",
    async run(app) {
      await app.login(U.petr);
      await app.clickText("#driverBanBanner button", "Podat odvolání");
      await app.waitVisible("#appealModal", "Okno odvolání");
      app.checkText("#appealStatusBox", "Čeká na vyřízení adminem", "Okno ukazuje stav dříve podaného odvolání");
      await app.fill("#apText", "Doplňuji sken platného řidičského průkazu.");
      app.attachFile("#apFile", "ridicsky_prukaz.png", TINY_PNG, "image/png");
      await app.clickText("#appealModal button", "Odeslat odvolání");
      await app.waitFor(() => app.alerts.some(a => a.includes("odvolání bylo odesláno")), "Aplikace nepotvrdila odeslání odvolání.");
      app.checkAlert("Vaše odvolání bylo odesláno k přezkoumání administrátorovi.");
      const appeal = app.storedUser(U.petr).appeal;
      app.check("Odvolání je uloženo s přílohou ridicsky_prukaz.png ve stavu PENDING", appeal.file === "ridicsky_prukaz.png" && appeal.status === "PENDING" && String(appeal.fileData).startsWith("data:image/png"), JSON.stringify({ file: appeal.file, status: appeal.status }));
      await app.logout();
      await app.login(U.admin);
      app.checkText("#notifList", "Zaměstnanec Petr Dvořák podal odvolání k zákazu řízení.", "Administrátor dostane oznámení o odvolání");
      await app.clickIn(app.getRow("#usersTable", U.petr), "Žádost");
      await app.waitVisible("#appealDetailModal", "Detail odvolání");
      app.checkText("#adFileBox", "ridicsky_prukaz.png", "Detail žádosti ukazuje přílohu");
      app.check("Příloha má náhled obrázku", !!app.$("#adFileBox img.ad-preview"));
    }
  },
  {
    id: "AT-RID-02", diagram: "RID", uc: "Nahrání řidičského průkazu", actor: "Zaměstnanec (Petr)", impl: "ok",
    title: "Příloha větší než 1 MB je odmítnuta",
    given: "Výchozí data, Petr je přihlášený.",
    when: "Otevře okno odvolání, vyplní text, přiloží soubor velky_sken.pdf (1,2 MB) a odešle.",
    then: "Zobrazí se „Příloha je příliš velká (…). Maximum je 1.0 MB …“ a původní odvolání zůstane beze změny.",
    async run(app) {
      await app.login(U.petr);
      await app.clickText("#driverBanBanner button", "Podat odvolání");
      await app.waitVisible("#appealModal", "Okno odvolání");
      await app.fill("#apText", "Posílám sken ve vysokém rozlišení.");
      app.attachFile("#apFile", "velky_sken.pdf", new Uint8Array(1.2 * 1024 * 1024), "application/pdf");
      await app.clickText("#appealModal button", "Odeslat odvolání");
      await app.waitFor(() => app.text("#appealMsg"), "Aplikace nezobrazila chybu přílohy.");
      app.checkText("#appealMsg", "Příloha je příliš velká");
      app.check("Původní odvolání zůstalo beze změny", app.storedUser(U.petr).appeal.file === "potvrzeni_bezuhonnosti.pdf", app.storedUser(U.petr).appeal.file);
    }
  },
  {
    id: "AT-RID-03", diagram: "RID", uc: "Schválení nebo zamítnutí řidičského oprávnění", actor: "Administrátor, Zaměstnanec (Petr)", impl: "partial",
    title: "Schválení odvolání obnoví oprávnění k řízení",
    given: "Výchozí data: Petr má zákaz řízení a čekající odvolání s přílohou potvrzeni_bezuhonnosti.pdf. Přihlášen je administrátor.",
    when: "U Petra klikne na „📄 Žádost“, prohlédne zdůvodnění a přílohu a klikne na „Schválit & Povolit řízení“. Poté se přihlásí Petr a vytvoří rezervaci Toyota Corolla — 2GH 7890 na zítra 08:00–17:00.",
    then: "Detail ukazuje text odvolání a přílohu s náhledem PDF; u Petra je „Povoleno“; Petr už nevidí banner o zákazu, má oznámení „…SCHVÁLENO (oprávnění k řízení obnoveno)“ a rezervace je automaticky potvrzena.",
    note: "Podle diagramu schvaluje oprávnění správce vozového parku; v aplikaci to dělá administrátor.",
    async run(app) {
      await app.login(U.admin);
      app.checkText(app.getRow("#usersTable", U.petr), "Zákaz", "Petr má v tabulce „Zákaz“");
      await app.clickIn(app.getRow("#usersTable", U.petr), "Žádost");
      await app.waitVisible("#appealDetailModal", "Detail odvolání");
      app.checkText("#adText", "Žádám o opětovné udělení oprávnění k řízení.", "Detail ukazuje zdůvodnění odvolání");
      app.checkText("#adFileBox", "potvrzeni_bezuhonnosti.pdf", "Detail ukazuje přílohu");
      app.check("Příloha PDF má náhled", !!app.$("#adFileBox iframe.ad-preview"));
      await app.click(app.$("#adApproveBtn"), "Kliknout na „Schválit & Povolit řízení“");
      app.checkVisible("#appealDetailModal", false, "Detail odvolání se zavře");
      app.checkText(app.getRow("#usersTable", U.petr), "Povoleno", "Petr má v tabulce „Povoleno“");
      await app.logout();
      await app.login(U.petr);
      app.checkVisible("#driverBanBanner", false, "Petr už nevidí banner o zákazu řízení");
      app.checkText("#notifList", "SCHVÁLENO (oprávnění k řízení obnoveno)", "Petr dostane oznámení o schválení");
      await app.chooseVehicle("2GH 7890");
      await app.preset("tomorrow_1");
      await app.submitReservation();
      app.checkText("#formMsg", "automaticky potvrzena", "Petr může znovu vytvořit rezervaci");
    }
  },
  {
    id: "AT-RID-04", diagram: "RID", uc: "Schválení nebo zamítnutí řidičského oprávnění", actor: "Administrátor, Zaměstnanec (Petr)", impl: "partial",
    title: "Zamítnutí odvolání ponechá zákaz řízení",
    given: "Výchozí data, přihlášen je administrátor.",
    when: "U Petra otevře „📄 Žádost“ a klikne na „Zamítnout odvolání“. Poté se přihlásí Petr a otevře „Podat odvolání / Zobrazit stav“.",
    then: "U Petra zůstane „Zákaz“; Petr dál vidí banner, v okně odvolání stav „Zamítnuto“ a má oznámení „…ZAMÍTNUTO“.",
    note: "Podle diagramu rozhoduje správce vozového parku; v aplikaci administrátor.",
    async run(app) {
      await app.login(U.admin);
      await app.clickIn(app.getRow("#usersTable", U.petr), "Žádost");
      await app.waitVisible("#appealDetailModal", "Detail odvolání");
      await app.click(app.$("#adRejectBtn"), "Kliknout na „Zamítnout odvolání“");
      app.checkText(app.getRow("#usersTable", U.petr), "Zákaz", "Petr má v tabulce dál „Zákaz“");
      await app.logout();
      await app.login(U.petr);
      app.checkVisible("#driverBanBanner", true, "Petr dál vidí banner o zákazu řízení");
      app.checkText("#notifList", "ZAMÍTNUTO", "Petr dostane oznámení o zamítnutí");
      await app.clickText("#driverBanBanner button", "Podat odvolání");
      await app.waitVisible("#appealModal", "Okno odvolání");
      app.checkText("#appealStatusBox", "Zamítnuto", "Okno odvolání ukazuje stav Zamítnuto");
    }
  },
  {
    id: "AT-RID-05", diagram: "RID", uc: "Upozornění na blížící se konec platnosti", actor: "Systém", impl: "missing",
    title: "Upozornění na blížící se konec platnosti řidičského průkazu",
    given: "Zaměstnanec má evidovaný řidičský průkaz, jehož platnost končí do 30 dnů.",
    when: "Systém provede pravidelnou kontrolu platnosti.",
    then: "Zaměstnanec i správce dostanou upozornění; po vypršení platnosti nelze vytvořit rezervaci.",
    note: "Neimplementováno — platnost ŘP se neeviduje. Obdobné upozornění existuje pro STK a ručení vozidel (AT-REZ-17)."
  },
  {
    id: "AT-RID-06", diagram: "RID", uc: "Nahrání řidičského průkazu", actor: "Správce vozového parku", impl: "missing",
    title: "Správce nahraje řidičský průkaz za zaměstnance",
    given: "Zaměstnanec předal správci kopii řidičského průkazu.",
    when: "Správce v profilu zaměstnance nahraje sken a zadá datum platnosti.",
    then: "Doklad se uloží k zaměstnanci, proběhne kontrola platnosti a doklad čeká na schválení.",
    note: "Neimplementováno — nahrávat přílohu umí jen zaměstnanec v rámci odvolání."
  },

  /* ===================== HIS — Historie jízd ===================== */
  {
    id: "AT-HIS-01", diagram: "HIS", uc: "Prohlížení historie jízd", actor: "Správce (Martin)", impl: "partial",
    title: "Správce prohlíží proběhlé, zamítnuté a zrušené rezervace",
    given: "Výchozí data: Lucie měla před 3 dny Škoda Octavia — 4AB 1234; Janě byla zamítnuta rezervace Ford Transit — 7EF 3411. Přihlášen je Martin.",
    when: "Otevře záložku „Všechny rezervace“ a rozbalí „Zamítnuté a zrušené“.",
    then: "Mezi schválenými je rezervace 4AB 1234 Lucie označená „proběhlo“; v „Zamítnuté a zrušené“ je rezervace 7EF 3411 Jany se stavem Zamítnuto.",
    note: "Historie jízd = historie rezervací. Skutečné jízdy (GPS, trasy) se neevidují.",
    async run(app) {
      await app.login(U.martin);
      await app.adminTab("res");
      const past = app.getRow("#resSections", "4AB 1234");
      app.checkText(past, "Lucie Horáková", "Proběhlá rezervace 4AB 1234 patří Lucii");
      app.checkText(past, "proběhlo", "Rezervace je označená „proběhlo“");
      await app.click(app.get("#resSections details summary"), "Rozbalit sekci „Zamítnuté a zrušené“");
      const rejected = app.getRow("#resSections details", "7EF 3411");
      app.checkText(rejected, "Jana Nováková", "Zamítnutá rezervace 7EF 3411 patří Janě");
      app.checkText(rejected, "Zamítnuto", "Rezervace má stav Zamítnuto");
    }
  },
  {
    id: "AT-HIS-02", diagram: "HIS", uc: "Zobrazení najetých kilometrů", actor: "Správce (Martin)", impl: "partial",
    title: "Zobrazení najetých kilometrů vozidla",
    given: "Výchozí data: Toyota Corolla — 2GH 7890 má 62 000 km. Přihlášen je Martin.",
    when: "Prohlédne tabulku vozového parku a otevře detail vozidla 2GH 7890 v bočním panelu.",
    then: "Každé vozidlo má v tabulce najeté km, u 2GH 7890 je 62 000 km; detail vozidla ukazuje „Najeté km: 62 000 km“.",
    note: "Zobrazuje se aktuální stav tachometru, ne kilometry po jednotlivých jízdách.",
    async run(app) {
      await app.login(U.martin);
      const rows = app.$$("#fleetTable tr");
      app.check("Každé vozidlo v tabulce má údaj o najetých km", rows.length > 0 && rows.every(r => app.text(r.children[4]).endsWith("km")), `${rows.length} řádků`);
      const km = app.getRow("#fleetTable", "2GH 7890").children[4];
      app.check("U 2GH 7890 je 62 000 km", app.text(km).replace(/\D/g, "") === "62000", app.text(km));
      await app.click(app.get("#fleetList .fleetcard", "2GH 7890"), "Otevřít detail vozidla 2GH 7890 v bočním panelu");
      await app.waitVisible("#vehicleDetailModal", "Detail vozidla");
      const detail = app.text("#vdBody");
      app.check("Detail vozidla ukazuje najeté km 62 000", /Najeté km: 62\D?000 km/.test(detail), detail);
    }
  },
  {
    id: "AT-HIS-03", diagram: "HIS", uc: "Prohlížení auditních logů", actor: "Správce (Martin)", impl: "ok",
    title: "Auditní log zaznamenává akce uživatelů",
    given: "Výchozí data, nikdo není přihlášen.",
    when: "Martin se přihlásí, schválí rezervaci Petra a rozbalí „Log komunikace“.",
    then: "Log je rozbalený a obsahuje číslované záznamy s aktérem, mj. „Demo přihlášení (Martin Kučera)“ a „PUT /reservations/2/status (akce: CONFIRM)“.",
    async run(app) {
      await app.login(U.martin);
      await app.clickIn(app.get("#pendingList .ritem", "Petr Dvořák"), "Schválit");
      await app.openLog();
      app.check("Log komunikace je rozbalený", app.$("#logWrap").classList.contains("open"));
      app.checkText("#logBody", "Demo přihlášení (Martin Kučera)", "Log obsahuje přihlášení správce");
      app.checkText("#logBody", "PUT /reservations/2/status (akce: CONFIRM)", "Log obsahuje schválení rezervace");
      const lines = app.$$("#logBody .logline");
      app.check("Každý záznam má pořadové číslo a aktéra", lines.length > 0 && lines.every(l => app.text(l.querySelector(".n")) && app.text(l.querySelector(".actor"))), `${lines.length} záznamů`);
    }
  },
  {
    id: "AT-HIS-04", diagram: "HIS", uc: "Prohlížení auditních logů", actor: "Nepřihlášený, Zaměstnanec, Správce", impl: "partial", known: true,
    title: "Auditní log vidí jen správce a administrátor",
    given: "Výchozí data, nikdo není přihlášen.",
    when: "Zkontroluje stránku jako nepřihlášený uživatel, jako Jana (zaměstnanec) a jako Martin (správce).",
    then: "Nepřihlášený ani zaměstnanec panel „Log komunikace“ nevidí; správce ano.",
    note: "Známá odchylka v1.0.0: panel „Log komunikace“ je ukázkový a zobrazuje se všem, i nepřihlášeným. Podle diagramu Historie jízd mají k auditním logům přístup jen Správce a Administrátor — test proto očekávaně selže, dokud se přístup neomezí.",
    async run(app) {
      app.checkVisible("#logWrap", false, "Nepřihlášený uživatel nevidí auditní log");
      await app.login(U.jana);
      app.checkVisible("#logWrap", false, "Zaměstnanec nevidí auditní log");
      await app.logout();
      await app.login(U.martin);
      app.checkVisible("#logWrap", true, "Správce vidí auditní log");
    }
  },
  {
    id: "AT-HIS-05", diagram: "HIS", uc: "Filtrování dle řidiče, vozidla a období", actor: "Správce (Martin)", impl: "partial",
    title: "Filtrování obsazenosti podle vozidla a týdne v kalendáři",
    given: "Výchozí data: Lucie má zítra Volkswagen Passat — 3CD 5678; Toyota Corolla — 2GH 7890 nemá žádnou rezervaci. Přihlášen je Martin.",
    when: "V kalendáři zobrazí Passat 3CD 5678 (týden se zítřkem), pak Toyota 2GH 7890, přepne na další týden a nakonec zvolí „Přehled všech vozidel“.",
    then: "U Passatu je vidět rezervace Lucie, u Toyoty žádná; přepnutí týdne změní zobrazené období; přehled ukazuje řádek pro každé vozidlo.",
    note: "Filtr podle řidiče a filtrování auditního logu chybí; filtruje se jen kalendář podle vozidla a týdne.",
    async run(app) {
      const C = "#timetableGridManager";
      await app.login(U.martin);
      await app.calendarVehicle("3CD 5678", C);
      await app.calendarShowDay(D.at(1), C);
      app.check("U Passatu 3CD 5678 je vidět rezervace Lucie", !!app.find(`${C} .tt2-ev`, "Lucie Horáková"));
      await app.calendarVehicle("2GH 7890", C);
      app.check("U Toyoty 2GH 7890 není žádná rezervace", app.$$(`${C} .tt2-ev`).length === 0, `${app.$$(`${C} .tt2-ev`).length} rezervací`);
      const range = app.text(`${C} .tt2-range`);
      await app.click(app.$(`${C} [aria-label="Další týden"]`), "Přejít na další týden");
      app.check("Přepnutí týdne změní zobrazené období", app.text(`${C} .tt2-range`) !== range, app.text(`${C} .tt2-range`));
      await app.calendarVehicle("ALL", C);
      const rows = app.$$(`${C} .tt-row:not(.tt-header)`);
      app.check("Přehled všech vozidel má řádek pro každé vozidlo", rows.length === app.stored().vehicles.length, `${rows.length} řádků`);
    }
  },

  /* ===================== KLI — Digitální klíč ===================== */
  {
    id: "AT-KLI-01", diagram: "KLI", uc: "Digitální odemčení / zamknutí vozidla", actor: "Zaměstnanec", impl: "missing",
    title: "Digitální odemčení a zamknutí rezervovaného vozidla",
    given: "Zaměstnanec má právě probíhající potvrzenou rezervaci a spárované zařízení (telefon / karta).",
    when: "U rezervace zvolí „Odemknout“, po jízdě „Zamknout“.",
    then: "Vozidlo se odemkne jen v čase jeho rezervace; mimo rezervaci nebo u cizího vozidla je odemčení odmítnuto; akce se zapíše do auditního logu.",
    note: "Neimplementováno ve v1.0.0 (budoucí rozšíření IoT)."
  },
  {
    id: "AT-KLI-02", diagram: "KLI", uc: "Hlášení ztráty zařízení / klíče", actor: "Zaměstnanec", impl: "missing",
    title: "Nahlášení ztráty zařízení automaticky zablokuje přístup",
    given: "Zaměstnanec má aktivní digitální přístup.",
    when: "Nahlásí ztrátu zařízení / klíče.",
    then: "Přístup přes ztracené zařízení se okamžitě zablokuje («include» Blokace přístupu) a správce dostane upozornění.",
    note: "Neimplementováno ve v1.0.0."
  },
  {
    id: "AT-KLI-03", diagram: "KLI", uc: "Blokace přístupu k vozidlu", actor: "Správce vozového parku", impl: "missing",
    title: "Správce zablokuje přístup k vozidlu",
    given: "Zaměstnanec má aktivní digitální přístup.",
    when: "Správce u zaměstnance / zařízení zvolí „Blokovat přístup“.",
    then: "Pokus o odemčení blokovaným zařízením je odmítnut a zapsán do logu.",
    note: "Neimplementováno ve v1.0.0."
  },
  {
    id: "AT-KLI-04", diagram: "KLI", uc: "Obnovení přístupu k vozidlu", actor: "Správce vozového parku", impl: "missing",
    title: "Správce obnoví zablokovaný přístup",
    given: "Přístup zaměstnance je zablokovaný.",
    when: "Správce zvolí „Obnovit přístup“ (případně spáruje nové zařízení).",
    then: "Zaměstnanec může vozidlo v čase své rezervace opět odemknout.",
    note: "Neimplementováno ve v1.0.0."
  }
];
