# Final project submission / Závěrečné odevzdání

<!-- Fill in CZ or EN. Use paths relative to this project, with sections, pages, IDs or methods as needed. Refer to actual artifacts. Replace ...; mark missing or unverified items honestly. Do not copy entire documents into this file. -->

## 1. Identification / Identifikace

- Project / reservation domain: Car-side – rezervace firemních sdílených vozidel (vozový park)
- Team / exercise group: Car-side
- Members (name, student ID): 
    - Matěj Šostý (SOS0043)
    - Adam Hráček (HRA0296)
    - Jakub Skalík (SKA0215)
    - Radek Číhala (CIH0059)

- Repository URL: https://github.com/Sosto1/Car-side
- Final submitted commit/tag (note any differences from ZIP): V1.1.2
- Build, run, test instructions (path and section): podrobně v `README.md` („Spuštění aplikace“, „CP1 Walking Skeleton“, „Akceptační testy“) a `tests/akceptacni_testy.md` (kap. 1). Potřeba je Python 3, pro API server Node.js. Vše se spouští z kořenové složky projektu:
  - **Aplikace:** `python src/app.py` → otevře se http://localhost:8000
  - **API server (volitelný):** jednou `npm install` ve složce `server/`, pak `node server/server.js` → http://localhost:3000
  - **Akceptační testy:** `python tests/test-app/serve.py` → otevře se http://127.0.0.1:8001/tests/test-app/, tlačítko „Spustit automatické testy“
  - **Walking skeleton:** `python src/walking_skeleton.py` → na konci vypíše PASS

  Aplikace funguje i bez API serveru, data pak bere ze souboru `src/mock-data.js`. Server jen při prvním spuštění načte data z `database.sqlite`, změny se dál ukládají do prohlížeče. Testovací aplikace ovládá skutečnou aplikaci v rámečku a 40 automatických testů proběhne asi za 5 s. Musí se otevřít přes `serve.py`, ne přímo ze souboru. Na konci stránky je odškrtávací formulář.

- Test data/configuration instructions: Nic se nekonfiguruje, demo data jsou součástí aplikace.
  - **Demo účty** (heslo u všech `heslo`): `jana.novakova@carside.cz` (zaměstnanec), `petr.dvorak@carside.cz` (zaměstnanec se zákazem řízení), `martin.kucera@carside.cz` (správce vozového parku), `admin@carside.cz` (administrátor)
  - **Výchozí data:** `src/mock-data.js`; termíny rezervací se počítají od dnešního dne

  V přihlašovacím okně jde použít rychlé přihlášení demo profilem. Tlačítko „Obnovit výchozí databázi“ dole na stránce vrátí data do původního stavu. Pro ruční zkoušení scénářů je lepší nespouštět API server, protože `database.sqlite` má uložené rezervace s pevnými daty. Automatické testy si před každým testem načtou vlastní čistá data, popsaná v `tests/akceptacni_testy.md` (kap. 3).

## 2. Product status / Stav produktu

<!-- YES / PARTLY / NO; justified N/A only where genuinely applicable. Add Approve if separate; include other agreed functions. The four core operations are not optional. -->

| Function / rule | Specified | Designed | Implemented | Verified | Evidence or known gap |
|---|---|---|---|---|---|
| Create Reservation | YES | YES | YES | YES | `docs/intent-and-change.md` (Core operations); SD01; `src/services.js` `ReservationService.create`; testy AT-REZ-01, 02, 03, 07 |
| Check Availability | YES | YES | YES | YES | SD02; `ReservationService.hasVehicleClash` / `hasEmployeeClash` + kontrola STK; testy AT-REZ-04, 05, 06 |
| Confirm Reservation | YES | YES | YES | YES | do 3 dnů automaticky `CONFIRMED`, nad 3 dny schvaluje správce; SD03, STD01; testy AT-REZ-01, AT-REZ-12 |
| Cancel Reservation | YES | YES | PARTLY | PARTLY | zrušit potvrzenou rezervaci umí jen správce (SD04, AT-REZ-08); zrušení vlastní rezervace zaměstnancem chybí (AT-REZ-09) |
| Approval workflow (C02 v0.2) | YES | YES | YES | YES | ADR-03; `diagrams/aktivitni/Aktivitni_SchvaleniRezervace.puml`; `ReservationService.approve` / `reject`; testy AT-REZ-02, 12, 13, AT-SPR-04, 05 |
| Relevant business rules / invariant | YES | YES | YES | YES | nepřekrývání rezervací, max. 1 auto na zaměstnance, zákaz řízení, prošlá STK, min. 30 min, ne v minulosti; AT-REZ-04–07, AT-SPR-01; pravidla se kontrolují jen v prohlížeči, ne na serveru |

## 3. Declared completed functionality / Deklarovaná dokončená funkcionalita

- Selected functionality (at least one; ideally the C03/C05/C07 thread): Vytvoření rezervace s kontrolou dostupnosti a schválením správcem
- User goal, scope and success outcome (1–3 sentences): Zaměstnanec si rezervuje vozidlo na zvolený termín. Systém zkontroluje kolize, STK a oprávnění řidiče; rezervace do 3 dnů se potvrdí hned, delší čeká na schválení správcem, který ji schválí nebo zamítne.
- Relevant main and alternative/failure scenario IDs: hlavní AT-REZ-01, AT-REZ-02, AT-REZ-12; alternativní/chybové AT-REZ-04, 05, 06, 07, 13, AT-SPR-01 (`tests/akceptacni_testy.md`)

| Existing artifact / claim | Exact path + locator (section, ID, diagram, class, method, test) |
|---|---|
| Requirements, scenarios and acceptance conditions | `docs/intent-and-change.md` – Core operations, Common / Domain-specific business rule; `tests/akceptacni_testy.md` – kap. 4 a 5 |
| Use case, activity and state views; business rules/invariants | `diagrams/usecase-diagram/UseCase_Rezervace.puml`, `UseCase_SpravaRezervaci.puml`; `diagrams/aktivitni/Aktivitni_SchvaleniRezervace.puml`; `diagrams/stavove/STD01_Rezervace.puml` |
| Architecture (ownership, interfaces, static/runtime view), relevant ADR | `docs/architecture-and-decisions.md` – kap. 1–3, ADR-01, ADR-02, ADR-03; `diagrams/architektura/architektura_dokumentace.md` (AR01–AR05) |
| Design sequence and class diagram | `diagrams/sekvencni_diagramy/sekvencni_dokumentace.md` – SD01, SD02, SD03, SD04; `diagrams/tridni_diagramy/tridni_dokumentace.md` – TD01, TD02 |
| Detailed design (unit, contract, significant logic and branches) | `diagrams/navrhove_vzory/navrhove_vzory_dokumentace.md` – NV01 State, NV02 Chain of Responsibility, NV05, NV06 |
| Actual implementation and persistent state handling | `src/services.js` – `ReservationService` (`create`, `approve`, `reject`, `cancel`, `ALLOWED_TRANSITIONS`), `LocalStore`; `src/app.js` – `submitReservation`, `managerDecision`; `server/server.js` – `ReservationRepository`; `src/walking_skeleton.py` – `ReservationService` |
| Verification cases (positive + relevant negative/boundary) | `tests/akceptacni_testy.md` – AT-REZ-01–08, 12, 13, AT-SPR-01–05; `tests/test-app/testcases.js`; scénář v `src/walking_skeleton.py` |
| Executed test results / oracle / tested version | testovací aplikace `tests/test-app/` (`python tests/test-app/serve.py`): 39/40 automatických testů splněno, nesplněný AT-HIS-04 je mimo tento scope; oracle = zobrazené hlášky a uložený stav. `python src/walking_skeleton.py` → PASS. Verze: větev `testing` |
| Related findings, changes and relevant operational/validation evidence (if applicable) | `tests/akceptacni_testy.md` – kap. 12 (odchylky diagramů od implementace); oprava ztráty změn po obnovení stránky (commit 0d1c408, větev `bugs`) |

- Known limitations / unverified claims within this scope: změny se ukládají jen do LocalStorage prohlížeče, ne do databáze; pravidla (překryv apod.) se kontrolují jen v klientovi; zaměstnanec nemůže upravit ani zrušit vlastní rezervaci; stav DRAFT z diagramů aplikace nemá; notifikace jsou jen v aplikaci, ne e-mailem; návrhové vzory z NV01–NV06 nejsou v kódu použity doslova.

## 4. Index of existing deliverables / Index existujících výstupů

<!-- A file or section may cover multiple exercises. Preserve actual historical baselines; give a relevant included extract if an issue, PR or CI log is otherwise private/unavailable. No new standalone report is required. -->

| Assignment | Existing artifact locations, version / evidence / gap |
|---|---|
| C01 — Project Frame, review, engineering spike, walking skeleton | `docs/intent-and-change.md`, `docs/future-pressure.md`, `docs/evidence-and-evolution.md` – kap. 1–2, `src/walking_skeleton.py`, větev `feature/c01-spike` |
| C02 — Specification v0.1/v0.2, approval change, behavior verification | |
| C03–C04 — AS-IS, architecture, decisions, design, implementation/conformance | `docs/architecture-and-decisions.md` (ADR-01–05), `diagrams/` (use case, SD01–SD10, TD01–TD02, STD01–STD03, AR01–AR05), `src/`, `server/` |
| C05 — Detailed design, derived tests, execution and DD/code consistency | |
| C06 — Assessment of another team, received findings and owner disposition | |
| C07/C08 (CP1) — A Technical Review, B Risks, C Six-slide Status Report | |
| C08 — Controlled Change, baseline tests, impact/options and decision | |
| C09 — Change outcome, review, integration/regression, build/CI, clean checkout, release | tagy `0.1.0-BETA`, `1.0.0`, `1.0.1`, `1.0.2`; větve `main`, `bugs`, `v2.0.0` (`ROADMAP_v2.0.0.md`); `Presentation/Car-side – shrnutí práce.pdf` |
| C10 — Four operational situations, observed outcomes and logs | |
| C11 — All four validation plans A–D | |
| C12 — Executed validation, findings and conclusion | |

## 5. Final engineering conclusion / Závěrečné technické zhodnocení

<!-- Keep concise. Refer to existing decisions/evidence instead of repeating them. This replaces the oral defence for this submission. -->

- What can actually be delivered and demonstrated? Which evidence supports that claim? Webová aplikace v1.0.0: rezervace s kontrolou dostupnosti, automatické potvrzení / schválení správcem, správa vozidel, vad, uživatelů a odvolání. Doloženo akceptačními testy (`tests/akceptacni_testy.md`, testovací aplikace 39/40) a walking skeletonem (PASS); shrnutí v `Presentation/Car-side – akceptační testy.pdf`.
- Most important engineering decision and its trade-off (link to existing ADR/decision): ADR-03 – rezervace do 3 dnů se potvrzují automaticky, delší schvaluje správce. Méně práce pro správce za cenu toho, že krátké rezervace nikdo nekontroluje.
- What is still incomplete, failed, blocked or not verified? What risk or practical limitation follows? Data se ukládají jen v prohlížeči a přihlášení se ověřuje na klientovi (hesla v prostém textu) – aplikaci tak nejde reálně sdílet mezi uživateli. Chybí digitální klíč. Auditní log vidí všichni (AT-HIS-04).
- Release decision (READY / CONDITIONAL / HOLD) for the stated scope, with reasons and evidence references:
