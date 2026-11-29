/* ============================================================
   Car-side — Akceptační testy: ovládání testované aplikace
   ------------------------------------------------------------
   Skutečná aplikace (src/index.html) běží v iframe na stejném
   originu. Harness ji ovládá stejně jako uživatel: kliká na
   tlačítka, vyplňuje formuláře a čte, co je vidět na obrazovce.

   Pořadí načtení v index.html:
     ../../src/mock-data.js → harness.js → testcases.js → runner.js
   (z mock-data.js se bere INITIAL_DATABASE pro testovací data)
   ============================================================ */
"use strict";

const APP_URL = "../../src/index.html";
const APP_STORE_KEY = "carside_db_v3";          // musí odpovídat STORE_KEY v src/app.js
const APP_SESSION_KEY = "carside_session_user"; // musí odpovídat SESSION_KEY v src/app.js
const CS_MONTHS = ["Leden", "Únor", "Březen", "Duben", "Květen", "Červen", "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec"];

/* Demo účty (heslo u všech: „heslo“) */
const U = Object.freeze({
  jana: "jana.novakova@carside.cz",
  petr: "petr.dvorak@carside.cz",
  lucie: "lucie.horakova@carside.cz",
  martin: "martin.kucera@carside.cz",
  admin: "admin@carside.cz"
});

/** Chyba = nesplněné očekávání testu (na rozdíl od chyby samotného testu). */
class AssertionError extends Error {}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s ?? "").replace(/\s+/g, " ").trim();
const short = (s, n = 140) => { s = norm(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

/* ---------- Datumy relativní k dnešku ---------- */
const D = {
  pad: n => String(n).padStart(2, "0"),
  /** Den posunutý o `days` od dneška v čase h:m. */
  at(days, h = 0, m = 0) { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d; },
  /** Nejbližší celá hodina posunutá o `h` hodin (stejně jako _inHours v mock-data.js). */
  hours(h) { const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + h); return d; },
  iso(d) { return `${d.getFullYear()}-${D.pad(d.getMonth() + 1)}-${D.pad(d.getDate())}T${D.pad(d.getHours())}:${D.pad(d.getMinutes())}`; },
  isoDate(d) { return D.iso(d).slice(0, 10); },
  cs(d, withTime = true) { return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}${withTime ? ` ${D.pad(d.getHours())}:${D.pad(d.getMinutes())}` : ""}`; }
};

/* ---------- Testovací data (Dáno) ----------
   Vychází z výchozí databáze aplikace (INITIAL_DATABASE z src/mock-data.js).
   Termíny STK a ručení jsou přepočítané relativně k dnešku, aby výsledky
   nezávisely na datu spuštění. */
function buildFixture() {
  const db = JSON.parse(JSON.stringify(INITIAL_DATABASE));
  const day = n => D.isoDate(D.at(n, 12));
  const vehicle = id => db.vehicles.find(v => v.id === id);

  db.vehicles.forEach(v => { v.stkDate = day(365); v.greenCardDate = day(365); });
  vehicle(3).stkDate = day(-30);       // Škoda Superb 1HI 9988 – prošlá STK
  vehicle(5).stkDate = day(10);        // Volkswagen Passat 3CD 9900 – STK končí do 30 dní
  vehicle(5).greenCardDate = day(-5);  // Volkswagen Passat 3CD 9900 – prošlé povinné ručení

  const r = (id, vehicleId, email, name, start, end, status) =>
    ({ id, vehicleId, employeeEmail: email, employeeName: name, start: D.iso(start), end: D.iso(end), status });
  db.reservations = [
    r(1, 2, U.jana, "Jana Nováková", D.hours(-2), D.hours(5), "CONFIRMED"),     // Octavia 4AB 5678 – právě probíhá
    r(2, 8, U.petr, "Petr Dvořák", D.at(2, 8), D.at(6, 17), "PENDING"),          // Toyota 2GH 3456 – čeká na schválení
    r(3, 4, U.lucie, "Lucie Horáková", D.at(1, 9), D.at(1, 15), "CONFIRMED"),    // Passat 3CD 5678 – zítra
    r(4, 6, U.martin, "Martin Kučera", D.hours(-1), D.at(1, 12), "CONFIRMED"),   // Ford 7EF 9012 – probíhá
    r(5, 1, U.lucie, "Lucie Horáková", D.at(-3, 8), D.at(-3, 17), "CONFIRMED"),  // Octavia 4AB 1234 – proběhlo
    r(6, 7, U.jana, "Jana Nováková", D.at(-1, 8), D.at(-1, 12), "REJECTED"),     // Ford 7EF 3411 – zamítnuto
    r(7, 12, U.lucie, "Lucie Horáková", D.hours(3), D.hours(6), "CONFIRMED")     // Hyundai 8KL 3344 – dnes později
  ];
  db.adminTab = "fleet";
  db.logOpen = false;
  return db;
}

/* ---------- Harness ---------- */
class AppHarness {
  constructor(frame) {
    this.frame = frame;
    this.alerts = [];
    this.confirms = [];
    this.stepDelay = 0;          // > 0 = pomalý režim (zvýrazní prvky, aby šlo sledovat průběh)
    this.onLog = null;           // (kind, text) => void; kind: "act" | "check" | "info"
  }

  get win() { return this.frame.contentWindow; }
  get doc() { return this.frame.contentDocument; }

  log(kind, text) { if (this.onLog) this.onLog(kind, text); }
  info(text) { this.log("info", text); }

  /** Načte aplikaci s čistými testovacími daty a bez přihlášeného uživatele. */
  async boot(fixture) {
    localStorage.setItem(APP_STORE_KEY, JSON.stringify(fixture));
    localStorage.removeItem(APP_SESSION_KEY);
    this.alerts = [];
    this.confirms = [];
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Aplikace se nenačetla do 15 s.")), 15000);
      this.frame.addEventListener("load", () => { clearTimeout(timer); resolve(); }, { once: true });
      this.frame.src = `${APP_URL}?test=${Date.now()}`;
    });
    if (!this.doc || !this.win) throw new Error("Do testované aplikace nelze přistoupit (spusťte testy přes serve.py, ne z disku).");
    this.patchDialogs();
    await this.waitFor(() => this.$("#topbarAuth button"), "Aplikace po načtení nevykreslila horní lištu.");
  }

  /** alert() a confirm() by zablokovaly test — zaznamenáme je a potvrzení automaticky odsouhlasíme. */
  patchDialogs() {
    this.win.alert = msg => { this.alerts.push(String(msg)); this.log("info", `Dialog aplikace: „${short(msg)}“`); };
    this.win.confirm = msg => { this.confirms.push(String(msg)); this.log("info", `Potvrzovací dialog „${short(msg)}“ → OK`); return true; };
  }

  /* ---------- Hledání prvků ---------- */
  $(sel, root) { return (root || this.doc).querySelector(sel); }
  $$(sel, root) { return [...(root || this.doc).querySelectorAll(sel)]; }
  el(target, root) { return typeof target === "string" ? this.$(target, root) : target; }
  text(target, root) { const el = this.el(target, root); return el ? norm(el.textContent) : ""; }

  isVisible(target) {
    const el = this.el(target);
    return !!el && !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }

  /** První viditelný prvek odpovídající selektoru, který obsahuje daný text (nebo null). */
  find(sel, text, root) {
    return this.$$(sel, root).find(el => this.isVisible(el) && (!text || norm(el.textContent).includes(text))) || null;
  }

  /** Jako find(), ale když prvek chybí, test končí nesplněním. */
  get(sel, text, root) {
    const el = this.find(sel, text, root);
    if (!el) throw new AssertionError(`Na obrazovce chybí prvek ${sel}${text ? ` s textem „${text}“` : ""}.`);
    return el;
  }

  /** Řádek tabulky nebo položka seznamu v kontejneru, která obsahuje text. */
  row(container, text) { return this.find(`${container} tr, ${container} .ritem`, text); }
  getRow(container, text) {
    const el = this.row(container, text);
    if (!el) throw new AssertionError(`V ${container} chybí řádek s textem „${text}“.`);
    return el;
  }

  async waitFor(fn, message, timeout = 4000) {
    const t0 = performance.now();
    for (;;) {
      let v = null;
      try { v = fn(); } catch (e) { v = null; }
      if (v) return v;
      if (performance.now() - t0 > timeout) throw new AssertionError(message || "Vypršel čas čekání na aplikaci.");
      await sleep(25);
    }
  }

  async waitVisible(sel, label) {
    return this.waitFor(() => this.isVisible(sel) && this.$(sel), `${label || sel} se nezobrazil(o).`);
  }

  /* ---------- Akce uživatele ---------- */
  async highlight(el) {
    if (!this.stepDelay || !el || !el.style) return;
    try { el.scrollIntoView({ block: "center", behavior: "instant" }); } catch (e) {}
    const prev = el.style.outline, prevOff = el.style.outlineOffset;
    el.style.outline = "3px solid #e8a33d";
    el.style.outlineOffset = "2px";
    await sleep(this.stepDelay);
    el.style.outline = prev;
    el.style.outlineOffset = prevOff;
  }

  async click(target, label) {
    const el = this.el(target);
    if (!el) throw new AssertionError(`Nelze kliknout — prvek nenalezen (${label || target}).`);
    this.log("act", label || `Kliknout na „${short(el.textContent, 50)}“`);
    await this.highlight(el);
    el.click();
    await sleep(0);
  }

  async clickText(sel, text, label, root) {
    return this.click(this.get(sel, text, root), label || `Kliknout na „${text}“`);
  }

  async clickIn(root, text, label) {
    return this.clickText("button, summary, a", text, label, root);
  }

  async fill(sel, value, label) {
    const el = this.get(sel);
    this.log("act", label || `Vyplnit ${sel}: „${value}“`);
    await this.highlight(el);
    el.value = value;
    el.dispatchEvent(new this.win.Event("input", { bubbles: true }));
    el.dispatchEvent(new this.win.Event("change", { bubbles: true }));
  }

  async choose(sel, value, label) {
    const el = this.$(sel);
    if (!el) throw new AssertionError(`Chybí výběr ${sel}.`);
    const opt = [...el.options].find(o => o.value === String(value));
    if (!opt) throw new AssertionError(`Výběr ${sel} nemá možnost ${value}.`);
    this.log("act", label || `Vybrat „${short(opt.textContent, 60)}“`);
    await this.highlight(el);
    el.value = String(value);
    el.dispatchEvent(new this.win.Event("change", { bubbles: true }));
  }

  async setChecked(sel, checked, label) {
    const el = this.get(sel);
    this.log("act", label || `${checked ? "Zaškrtnout" : "Odškrtnout"} ${sel}`);
    await this.highlight(el);
    el.checked = checked;
    el.dispatchEvent(new this.win.Event("change", { bubbles: true }));
  }

  attachFile(sel, name, bytes, type) {
    const input = this.$(sel);
    const dt = new this.win.DataTransfer();
    dt.items.add(new this.win.File([bytes], name, { type }));
    input.files = dt.files;
    input.dispatchEvent(new this.win.Event("change", { bubbles: true }));
    const size = bytes.length < 1024 ? `${bytes.length} B` : `${(bytes.length / 1048576).toFixed(1)} MB`;
    this.log("act", `Přiložit soubor ${name} (${size})`);
  }

  /** Vybere datum (a čas) ve vlastním výběru data aplikace — stejně jako uživatel. */
  async pickDate(inputId, date, { dateOnly = false } = {}) {
    const input = this.$(`#${inputId}`);
    this.log("act", `Vybrat ${dateOnly ? "datum" : "termín"} ${D.cs(date, !dateOnly)} (${input.previousElementSibling ? norm(input.previousElementSibling.textContent) : inputId})`);
    await this.highlight(input);
    input.click();
    await this.waitVisible("#cdpModal", "Výběr data");

    const target = date.getFullYear() * 12 + date.getMonth();
    for (let guard = 0; guard < 120; guard++) {
      const [name, year] = this.text("#cdpMonthTitle").split(" ");
      const shown = Number(year) * 12 + CS_MONTHS.indexOf(name);
      if (shown === target) break;
      this.$(`#cdpModal [onclick="cdpChangeMonth(${shown < target ? 1 : -1})"]`).click();
    }
    const dayBtn = this.$$("#cdpGrid .cdp-day:not(.muted)").find(b => b.textContent === String(date.getDate()));
    if (!dayBtn) throw new Error(`Ve výběru data chybí den ${date.getDate()}.`);
    dayBtn.click();

    if (!dateOnly) {
      if (date.getMinutes() % 5) throw new Error("Výběr času v aplikaci umí jen násobky 5 minut.");
      const h = this.$("#cdpHour"), m = this.$("#cdpMin");
      h.value = String(date.getHours()); h.dispatchEvent(new this.win.Event("change", { bubbles: true }));
      m.value = String(date.getMinutes()); m.dispatchEvent(new this.win.Event("change", { bubbles: true }));
    }
    this.$('#cdpModal [onclick="cdpConfirm()"]').click();
    await sleep(0);

    const expected = dateOnly ? D.isoDate(date) : D.iso(date);
    if (input.dataset.iso !== expected) throw new Error(`Výběr data nastavil ${input.dataset.iso}, očekáváno ${expected}.`);
  }

  /* ---------- Přihlášení ---------- */
  async openLogin() {
    await this.clickText("#topbarAuth button", "Přihlásit se", "Kliknout na „Přihlásit se“ v horní liště");
    await this.waitVisible("#loginModal", "Přihlašovací okno");
  }

  /** Rychlé přihlášení demo profilem (tlačítka v přihlašovacím okně). */
  async login(email) {
    await this.openLogin();
    const chip = this.$$("#loginModal .chip").find(b => (b.getAttribute("onclick") || "").includes(email));
    await this.click(chip, `Rychlé přihlášení: ${chip ? norm(chip.textContent) : email} (${email})`);
    await this.waitFor(() => this.text("#topbarAuth").includes("Odhlásit se"), `Přihlášení uživatele ${email} se nezdařilo.`);
  }

  async loginWithForm(email, password) {
    await this.openLogin();
    await this.fill("#lEmail", email, `Zadat e-mail ${email}`);
    await this.fill("#lPassword", password, "Zadat heslo");
    await this.clickText("#loginModal button[type=submit]", "Přihlásit se", "Odeslat přihlašovací formulář");
  }

  async logout() {
    await this.clickText("#topbarAuth button", "Odhlásit se", "Odhlásit se");
    await this.waitFor(() => this.text("#topbarAuth").includes("Přihlásit se"), "Odhlášení se nezdařilo.");
  }

  /* ---------- Rezervace (zaměstnanec) ---------- */
  optionFor(plate) {
    const opt = [...this.$("#fVehicle").options].find(o => o.textContent.includes(plate));
    if (!opt) throw new AssertionError(`Ve výběru vozidla chybí vozidlo ${plate}.`);
    return opt;
  }

  /** Výběr vozidla ve formuláři „Nová rezervace“ (jen nabízená, tj. ne zakázaná, vozidla). */
  async chooseVehicle(plate) {
    const opt = this.optionFor(plate);
    if (opt.disabled) throw new AssertionError(`Vozidlo ${plate} nelze ve formuláři vybrat: „${short(opt.textContent)}“.`);
    await this.choose("#fVehicle", opt.value, `Ve formuláři vybrat vozidlo „${short(opt.textContent, 70)}“`);
  }

  async preset(key) {
    const chip = this.$(`#resForm .chip[onclick="setPreset('${key}')"]`);
    await this.click(chip, `Kliknout na předvolbu termínu „${chip ? norm(chip.textContent) : key}“`);
  }

  async submitReservation() {
    await this.click(this.$("#subResBtn"), "Kliknout na „Vytvořit rezervaci“");
    return this.text("#formMsg");
  }

  /** Výběr vozidla v kalendáři obsazenosti (`ALL` = přehled všech vozidel). */
  async calendarVehicle(plate, container = "#timetableGrid") {
    const sel = this.$(`${container} .tt2-select`);
    const opt = plate === "ALL" ? [...sel.options].find(o => o.value === "ALL") : [...sel.options].find(o => o.textContent.includes(plate));
    if (!opt) throw new AssertionError(`V kalendáři nelze vybrat ${plate}.`);
    await this.choose(`${container} .tt2-select`, opt.value, `V kalendáři zobrazit „${norm(opt.textContent)}“`);
  }

  /** Přepne týden v kalendáři tak, aby byl vidět daný den. */
  async calendarShowDay(day, container = "#timetableGrid") {
    const key = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
    for (let i = 0; i < 6; i++) {
      const col = this.$(`${container} .tt2-daycol[data-day="${key}"]`);
      if (col) return col;
      await this.click(this.$(`${container} [aria-label="Další týden"]`), "V kalendáři přejít na další týden");
    }
    throw new AssertionError(`Kalendář nezobrazil den ${D.cs(day, false)}.`);
  }

  /** Klik do volného místa kalendáře (30min sloty, výchozí délka výběru 2 h). */
  async calendarClick(day, hour, minute = 0, container = "#timetableGrid") {
    const col = await this.calendarShowDay(day, container);
    const slotPx = 44 * 30 / 60;   // TT_HOUR_H * TT_SLOT_MIN / 60 v src/app.js
    const idx = hour * 2 + (minute >= 30 ? 1 : 0);
    this.log("act", `Kliknout do kalendáře: ${D.cs(day, false)} v ${D.pad(hour)}:${D.pad(minute)}`);
    await this.highlight(col);
    const rect = col.getBoundingClientRect();
    const opts = { bubbles: true, cancelable: true, pointerId: 7, pointerType: "mouse", isPrimary: true, button: 0, clientX: rect.left + rect.width / 2, clientY: rect.top + idx * slotPx + slotPx / 2 };
    col.dispatchEvent(new this.win.PointerEvent("pointerdown", opts));
    col.dispatchEvent(new this.win.PointerEvent("pointerup", opts));
    await sleep(0);
  }

  /* ---------- Správce / administrátor ---------- */
  async adminTab(key) {
    const ids = { fleet: "#tabFleet", res: "#tabRes", stk: "#tabStk", defects: "#tabDefects" };
    await this.click(this.$(ids[key]), `Otevřít záložku „${this.text(ids[key])}“`);
  }

  async openLog() {
    if (!this.$("#logWrap").classList.contains("open")) await this.click(this.$("#logWrap .loghead"), "Rozbalit „Log komunikace“");
  }

  /* ---------- Data uložená aplikací ---------- */
  stored() { return JSON.parse(localStorage.getItem(APP_STORE_KEY) || "{}"); }
  storedUser(email) { return (this.stored().users || []).find(u => u.email === email); }
  storedReservation(id) { return (this.stored().reservations || []).find(r => r.id === id); }

  /* ---------- Ověření (Pak) ---------- */
  check(label, ok, actual) {
    if (!ok) throw new AssertionError(actual !== undefined ? `${label} — skutečnost: „${short(actual, 200)}“` : label);
    this.log("check", label);
  }

  checkText(target, expected, label) {
    const t = this.text(target);
    this.check(label || `Zobrazí se „${expected}“`, t.includes(expected), t || "(prázdné)");
  }

  checkNoText(target, unexpected, label) {
    const t = this.text(target);
    this.check(label || `Nezobrazí se „${unexpected}“`, !t.includes(unexpected), t);
  }

  checkVisible(sel, visible, label) {
    this.check(label || `${sel} je ${visible ? "zobrazen" : "skryt"}`, this.isVisible(sel) === visible, visible ? "skryto" : "zobrazeno");
  }

  checkAlert(expected, label) {
    this.check(label || `Aplikace zobrazí hlášení „${expected}“`, this.alerts.some(a => a.includes(expected)), this.alerts.join(" | ") || "žádné hlášení");
  }
}

/* Nejmenší platný PNG obrázek (1×1 px) pro test přílohy */
const TINY_PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="), c => c.charCodeAt(0));
