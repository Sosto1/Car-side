/* ============================================================
   Car-side — Akceptační testy: spouštění, výsledky a formulář
   ============================================================ */
"use strict";

const RESULTS_KEY = "carside_acceptance_results_v1";
const FORM_KEY = "carside_acceptance_form_v1";
const FRAME_W = 1280, FRAME_H = 880;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $id = id => document.getElementById(id);
const loadJson = key => { try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; } };
const saveJson = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} };
const seconds = ms => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;

const isAuto = tc => typeof tc.run === "function";
const testById = id => TESTS.find(t => t.id === id);
const diagramByCode = code => DIAGRAMS.find(d => d.code === code);

const RESULT_LABEL = { pass: "Splněno", fail: "Nesplněno", error: "Chyba testu", running: "Probíhá…" };
const FORM_LABEL = { pass: "✅ Splněno", fail: "❌ Nesplněno", na: "➖ N/A", "": "☐ nevyplněno" };

const state = {
  results: loadJson(RESULTS_KEY) || {},
  running: false,
  stopRequested: false
};
const form = Object.assign({ meta: {}, rows: {}, verdict: "", notes: "" }, loadJson(FORM_KEY) || {});

const harness = new AppHarness($id("appFrame"));

/* ---------- Náhled aplikace (iframe zmenšený na šířku panelu) ---------- */
function fitFrame() {
  const wrap = $id("frameWrap");
  const scale = Math.min(1, wrap.clientWidth / FRAME_W);
  const frame = $id("appFrame");
  frame.style.width = `${FRAME_W}px`;
  frame.style.height = `${FRAME_H}px`;
  frame.style.transform = `scale(${scale})`;
  wrap.style.height = `${Math.round(FRAME_H * scale)}px`;
}

/* ---------- Seznam diagramů a testů ---------- */
function statusOf(tc) {
  if (!isAuto(tc)) return "manual";
  const r = state.results[tc.id];
  return r ? r.status : "idle";
}

function resultText(tc) {
  const st = statusOf(tc);
  const r = state.results[tc.id];
  if (st === "manual") return "Ruční test";
  if (st === "idle") return "Nespuštěno";
  if (st === "running") return RESULT_LABEL.running;
  const label = st === "fail" && tc.known ? "Nesplněno — známá odchylka" : RESULT_LABEL[st];
  return `${label} · ${seconds(r.ms || 0)}`;
}

function tagsHtml(tc) {
  return `<span class="tag impl-${tc.impl}">${IMPL_LABEL[tc.impl]}</span>` +
    `<span class="tag ${isAuto(tc) ? "type-auto" : "type-manual"}">${isAuto(tc) ? "Automatický" : "Ruční"}</span>`;
}

function testBodyHtml(tc) {
  const r = state.results[tc.id];
  const log = r && r.log && r.log.length
    ? `<ol class="tc-log">${r.log.map(l => `<li class="lg-${l.kind}">${esc(l.text)}</li>`).join("")}</ol>`
    : "";
  const error = r && r.error ? `<div class="tc-error"><b>${r.status === "error" ? "Chyba při běhu testu" : "Nesplněné očekávání"}:</b> ${esc(r.error)}</div>` : "";
  return `
    <dl class="gwt">
      <dt>Případ užití</dt><dd>${esc(tc.uc)}</dd>
      <dt>Aktér</dt><dd>${esc(tc.actor)}</dd>
      <dt>Dáno</dt><dd>${esc(tc.given)}</dd>
      <dt>Když</dt><dd>${esc(tc.when)}</dd>
      <dt>Pak</dt><dd>${esc(tc.then)}</dd>
    </dl>
    ${tc.note ? `<p class="tc-note">${esc(tc.note)}</p>` : ""}
    ${error}
    ${log ? `<div class="tc-log-title">Průběh posledního spuštění</div>${log}` : ""}`;
}

function testHtml(tc) {
  const st = statusOf(tc);
  return `
    <details class="tc" id="tc-${tc.id}" data-status="${st}"${tc.known ? ' data-known="1"' : ""}>
      <summary>
        <span class="tc-dot" aria-hidden="true"></span>
        <span class="tc-id">${tc.id}</span>
        <span class="tc-title">${esc(tc.title)}</span>
        <span class="tc-tags">${tagsHtml(tc)}</span>
        <span class="tc-result">${esc(resultText(tc))}</span>
        ${isAuto(tc) ? `<button class="btn line small tc-run" type="button" data-run="${tc.id}">Spustit</button>` : `<span class="tc-run-ph"></span>`}
      </summary>
      <div class="tc-body">${testBodyHtml(tc)}</div>
    </details>`;
}

function diagramCounts(code) {
  const list = TESTS.filter(t => t.diagram === code);
  const auto = list.filter(isAuto);
  return {
    total: list.length,
    auto: auto.length,
    pass: auto.filter(t => statusOf(t) === "pass").length,
    fail: auto.filter(t => ["fail", "error"].includes(statusOf(t))).length,
    manual: list.length - auto.length
  };
}

function diagramHeadStats(code) {
  const c = diagramCounts(code);
  return `<span class="dg-stat">${c.total} testů</span>` +
    (c.auto ? `<span class="dg-stat ok">✔ ${c.pass}/${c.auto}</span>` : "") +
    (c.fail ? `<span class="dg-stat bad">✘ ${c.fail}</span>` : "") +
    (c.manual ? `<span class="dg-stat">✋ ${c.manual} ručně</span>` : "");
}

function renderDiagrams() {
  $id("diagramList").innerHTML = DIAGRAMS.map(d => {
    const tests = TESTS.filter(t => t.diagram === d.code);
    const coverage = d.useCases.map(uc => `
      <tr>
        <td>${esc(uc.name)}</td>
        <td>${esc(uc.actor)}</td>
        <td>${esc(uc.rel || "—")}</td>
        <td><span class="tag impl-${uc.impl}">${IMPL_LABEL[uc.impl]}</span></td>
        <td>${uc.tests.map(id => `<a href="#tc-${id}" data-jump="${id}" class="mono">${id}</a>`).join(", ")}</td>
      </tr>`).join("");
    const hasAuto = tests.some(isAuto);
    return `
      <section class="dg" id="dg-${d.code}">
        <header class="dg-head">
          <div class="dg-title">
            <h2>${esc(d.name)}</h2>
            <span class="dg-file mono">${d.file}.puml</span>
            <p class="sub">${esc(d.purpose)}</p>
          </div>
          <div class="dg-side">
            <div class="dg-stats" id="dgStats-${d.code}">${diagramHeadStats(d.code)}</div>
            <div class="dg-actions">
              <a class="btn line small" href="../../diagrams/usecase-diagram/png/${d.file}.png" target="_blank" rel="noopener">Zobrazit diagram</a>
              ${hasAuto ? `<button class="btn line small" type="button" data-run-diagram="${d.code}">▶ Spustit diagram</button>` : ""}
            </div>
          </div>
        </header>
        <details class="dg-cover">
          <summary>Pokrytí případů užití (${d.useCases.length})</summary>
          <div class="table-scroll">
            <table class="cov-table">
              <thead><tr><th>Případ užití</th><th>Aktér</th><th>Vazby</th><th>Stav v1.0.0</th><th>Testy</th></tr></thead>
              <tbody>${coverage}</tbody>
            </table>
          </div>
        </details>
        <div class="dg-tests">${tests.map(testHtml).join("")}</div>
      </section>`;
  }).join("");
}

function updateTest(tc) {
  const el = $id(`tc-${tc.id}`);
  if (!el) return;
  el.dataset.status = statusOf(tc);
  el.querySelector(".tc-result").textContent = resultText(tc);
  el.querySelector(".tc-body").innerHTML = testBodyHtml(tc);
  const stats = $id(`dgStats-${tc.diagram}`);
  if (stats) stats.innerHTML = diagramHeadStats(tc.diagram);
}

/* ---------- Souhrn ---------- */
function renderSummary(progress) {
  const auto = TESTS.filter(isAuto);
  const pass = auto.filter(t => statusOf(t) === "pass").length;
  const fail = auto.filter(t => ["fail", "error"].includes(statusOf(t))).length;
  const idle = auto.length - pass - fail;
  const manual = TESTS.length - auto.length;
  const ucs = DIAGRAMS.flatMap(d => d.useCases);
  const ucImpl = k => ucs.filter(u => u.impl === k).length;
  const pct = progress ? Math.round(progress.done / progress.total * 100) : null;

  $id("summary").innerHTML = `
    <div class="sm-tile"><span class="sm-num">${TESTS.length}</span><span class="sm-lbl">akceptačních testů v ${DIAGRAMS.length} diagramech</span></div>
    <div class="sm-tile ok"><span class="sm-num">${pass}<small>/${auto.length}</small></span><span class="sm-lbl">automatických splněno</span></div>
    <div class="sm-tile bad"><span class="sm-num">${fail}</span><span class="sm-lbl">automatických nesplněno</span></div>
    <div class="sm-tile"><span class="sm-num">${idle}</span><span class="sm-lbl">automatických nespuštěno</span></div>
    <div class="sm-tile"><span class="sm-num">${manual}</span><span class="sm-lbl">ručních testů</span></div>
    <div class="sm-tile wide"><span class="sm-lbl">Případy užití (${ucs.length})</span>
      <span class="sm-cov"><span class="tag impl-ok">${ucImpl("ok")} implementováno</span><span class="tag impl-partial">${ucImpl("partial")} částečně</span><span class="tag impl-missing">${ucImpl("missing")} chybí</span></span></div>
    ${pct !== null ? `<div class="sm-progress"><div class="sm-bar" style="width:${pct}%"></div><span>${progress.done} / ${progress.total} · ${esc(progress.label || "")}</span></div>` : ""}`;
}

/* ---------- Spouštění ---------- */
function setRunning(running) {
  state.running = running;
  document.body.classList.toggle("is-running", running);
  $id("runAllBtn").disabled = running;
  $id("stopBtn").disabled = !running;
  document.querySelectorAll("[data-run], [data-run-diagram]").forEach(b => { b.disabled = running; });
  $id("previewState").textContent = running ? "test probíhá" : "připraveno";
}

async function runTest(tc) {
  const res = { status: "running", log: [], error: null, ms: 0, at: new Date().toISOString() };
  state.results[tc.id] = res;
  updateTest(tc);
  const details = $id(`tc-${tc.id}`);
  details.scrollIntoView({ block: "nearest", behavior: "smooth" });

  harness.stepDelay = Number($id("speed").value);
  harness.onLog = (kind, text) => {
    res.log.push({ kind, text });
    $id("currentStep").innerHTML = `<b class="mono">${tc.id}</b> ${esc(text)}`;
  };

  const t0 = performance.now();
  try {
    await harness.boot(buildFixture());
    harness.info("Načtena čistá testovací data, nikdo není přihlášen.");
    await tc.run(harness);
    res.status = "pass";
  } catch (err) {
    res.status = err instanceof AssertionError ? "fail" : "error";
    res.error = err.message;
    if (!(err instanceof AssertionError)) console.error(tc.id, err);
  }
  res.ms = Math.round(performance.now() - t0);
  harness.onLog = null;
  saveJson(RESULTS_KEY, state.results);
  updateTest(tc);
  applyAutoResult(tc, false);
  $id("currentStep").innerHTML = `<b class="mono">${tc.id}</b> ${esc(res.status === "pass" ? "✔ splněno" : `✘ ${res.error}`)}`;
}

async function runTests(list) {
  if (state.running || !list.length) return;
  setRunning(true);
  state.stopRequested = false;
  if (state.ready) await state.ready.catch(() => {});
  const progress = { done: 0, total: list.length };
  for (const tc of list) {
    if (state.stopRequested) break;
    progress.label = `${tc.id} ${tc.title}`;
    renderSummary(progress);
    await runTest(tc);
    progress.done++;
    renderSummary(progress);
  }
  setRunning(false);
  renderSummary();
  renderChecklistTotals();
}

/* ---------- Odškrtávací formulář ---------- */
function rowState(id) {
  if (!form.rows[id]) form.rows[id] = { result: "", note: "", source: "" };
  return form.rows[id];
}

function saveForm() {
  form.meta = {
    tester: $id("ckTester").value,
    date: $id("ckDate").value,
    version: $id("ckVersion").value,
    browser: $id("ckBrowser").value
  };
  form.verdict = $id("ckVerdict").value;
  form.notes = $id("ckNotes").value;
  saveJson(FORM_KEY, form);
}

function guessBrowser() {
  const ua = navigator.userAgent;
  const m = /(Edg|OPR|Firefox|Chrome|Safari)\/(\d+)/.exec(ua);
  const name = m ? { Edg: "Edge", OPR: "Opera" }[m[1]] || m[1] : "Prohlížeč";
  const os = /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android" : /Linux/.test(ua) ? "Linux" : /iPhone|iPad/.test(ua) ? "iOS" : "";
  return `${name} ${m ? m[2] : ""}${os ? ` / ${os}` : ""}`.trim();
}

function checklistRowHtml(tc) {
  const row = rowState(tc.id);
  const radio = (value, label) => `
    <label class="seg-opt seg-${value}"><input type="radio" name="ck-${tc.id}" value="${value}" ${row.result === value ? "checked" : ""}><span>${label}</span></label>`;
  return `
    <tr data-id="${tc.id}" data-result="${row.result}">
      <td class="mono ck-id">${tc.id}</td>
      <td class="ck-name">${esc(tc.title)}<span class="sub">${esc(tc.uc)}</span></td>
      <td>${isAuto(tc) ? "Automatický" : "Ruční"}</td>
      <td><span class="tag impl-${tc.impl}">${IMPL_LABEL[tc.impl]}</span></td>
      <td class="ck-res">
        <div class="seg" role="radiogroup" aria-label="Výsledek ${tc.id}">${radio("pass", "Splněno")}${radio("fail", "Nesplněno")}${radio("na", "N/A")}</div>
        <span class="ck-src" ${row.source === "auto" ? "" : "hidden"}>z automatického testu</span>
      </td>
      <td><input type="text" class="ck-note" value="${esc(row.note)}" aria-label="Poznámka ${tc.id}"></td>
    </tr>`;
}

function renderChecklist() {
  $id("ckBody").innerHTML = DIAGRAMS.map(d =>
    `<tr class="ck-group"><td colspan="6">${esc(d.name)} <span class="mono">${d.file}.puml</span></td></tr>` +
    TESTS.filter(t => t.diagram === d.code).map(checklistRowHtml).join("")
  ).join("");

  $id("ckTester").value = form.meta.tester || "";
  $id("ckDate").value = form.meta.date || D.isoDate(new Date());
  $id("ckVersion").value = form.meta.version || "1.0.0";
  $id("ckBrowser").value = form.meta.browser || guessBrowser();
  $id("ckVerdict").value = form.verdict || "";
  $id("ckNotes").value = form.notes || "";
  renderChecklistTotals();
}

function renderChecklistTotals() {
  const count = v => TESTS.filter(t => rowState(t.id).result === v).length;
  const filled = TESTS.length - count("");
  $id("ckTotals").innerHTML = `
    <span class="ck-total ok">✔ Splněno <b>${count("pass")}</b></span>
    <span class="ck-total bad">✘ Nesplněno <b>${count("fail")}</b></span>
    <span class="ck-total">➖ N/A <b>${count("na")}</b></span>
    <span class="ck-total">☐ Nevyplněno <b>${count("")}</b></span>
    <span class="ck-total">Vyplněno ${filled} / ${TESTS.length}</span>`;
}

function updateChecklistRow(tc) {
  const tr = document.querySelector(`#ckBody tr[data-id="${tc.id}"]`);
  if (!tr) return;
  const row = rowState(tc.id);
  tr.dataset.result = row.result;
  tr.querySelectorAll("input[type=radio]").forEach(r => { r.checked = r.value === row.result; });
  tr.querySelector(".ck-note").value = row.note;
  tr.querySelector(".ck-src").hidden = row.source !== "auto";
}

/** Výsledek automatického testu → formulář. Ručně vyplněné řádky se přepíší jen na vyžádání (force). */
function applyAutoResult(tc, force) {
  const r = state.results[tc.id];
  if (!r || !["pass", "fail", "error"].includes(r.status)) return;
  const row = rowState(tc.id);
  if (row.source === "manual" && !force) return;
  row.result = r.status === "pass" ? "pass" : "fail";
  row.note = r.status === "pass" ? "" : (tc.known ? "Známá odchylka: " : "") + r.error;
  row.source = "auto";
  saveJson(FORM_KEY, form);
  updateChecklistRow(tc);
  renderChecklistTotals();
}

function prefillChecklist() {
  TESTS.forEach(tc => {
    if (isAuto(tc)) applyAutoResult(tc, true);
    else if (tc.impl === "missing" && !rowState(tc.id).result) {
      Object.assign(rowState(tc.id), { result: "na", note: "Neimplementováno ve v1.0.0", source: "auto" });
      updateChecklistRow(tc);
    }
  });
  saveJson(FORM_KEY, form);
  renderChecklistTotals();
}

function clearChecklist() {
  if (!confirm("Opravdu vymazat celý odškrtávací formulář?")) return;
  form.rows = {};
  form.verdict = "";
  form.notes = "";
  form.meta = { version: "1.0.0" };
  saveJson(FORM_KEY, form);
  renderChecklist();
}

/** Vyplněný formulář jako Markdown protokol. */
function checklistMarkdown() {
  const verdict = { accepted: "Akceptováno", "accepted-with-issues": "Akceptováno s výhradami", rejected: "Neakceptováno" }[form.verdict] || "—";
  const cell = s => String(s ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
  const count = v => TESTS.filter(t => rowState(t.id).result === v).length;
  const lines = [
    "# Protokol akceptačních testů — Car-side",
    "",
    `- **Tester:** ${cell(form.meta.tester) || "—"}`,
    `- **Datum testu:** ${cell(form.meta.date) || "—"}`,
    `- **Verze aplikace:** ${cell(form.meta.version) || "—"}`,
    `- **Prohlížeč / OS:** ${cell(form.meta.browser) || "—"}`,
    `- **Závěr akceptace:** ${verdict}`,
    "",
    `**Souhrn:** ✅ Splněno ${count("pass")} · ❌ Nesplněno ${count("fail")} · ➖ N/A ${count("na")} · ☐ Nevyplněno ${count("")} (celkem ${TESTS.length})`,
    ""
  ];
  DIAGRAMS.forEach(d => {
    lines.push(`## ${d.name} (${d.file}.puml)`, "", "| ID | Akceptační test | Typ | Implementace | Výsledek | Poznámka |", "|---|---|---|---|---|---|");
    TESTS.filter(t => t.diagram === d.code).forEach(tc => {
      const row = rowState(tc.id);
      lines.push(`| ${tc.id} | ${cell(tc.title)} | ${isAuto(tc) ? "Automatický" : "Ruční"} | ${IMPL_LABEL[tc.impl]} | ${FORM_LABEL[row.result]} | ${cell(row.note)} |`);
    });
    lines.push("");
  });
  lines.push("## Výhrady a poznámky", "", form.notes ? form.notes : "—", "", "---", "", "Podpis testera: ____________________    Podpis zadavatele: ____________________", "");
  return lines.join("\n");
}

function exportChecklist() {
  saveForm();
  const blob = new Blob([checklistMarkdown()], { type: "text/markdown;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `akceptace_carside_${form.meta.date || D.isoDate(new Date())}.md`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

/* ---------- Události ---------- */
function bindEvents() {
  $id("runAllBtn").addEventListener("click", () => runTests(TESTS.filter(isAuto)));
  $id("stopBtn").addEventListener("click", () => { state.stopRequested = true; $id("stopBtn").disabled = true; });

  $id("diagramList").addEventListener("click", ev => {
    const runBtn = ev.target.closest("[data-run]");
    if (runBtn) { ev.preventDefault(); runTests([testById(runBtn.dataset.run)]); return; }
    const dgBtn = ev.target.closest("[data-run-diagram]");
    if (dgBtn) { runTests(TESTS.filter(t => t.diagram === dgBtn.dataset.runDiagram && isAuto(t))); return; }
    const jump = ev.target.closest("[data-jump]");
    if (jump) {
      ev.preventDefault();
      const target = $id(`tc-${jump.dataset.jump}`);
      if (target) { target.open = true; target.scrollIntoView({ block: "center", behavior: "smooth" }); target.classList.add("flash"); setTimeout(() => target.classList.remove("flash"), 1200); }
    }
  });

  $id("ckBody").addEventListener("change", ev => {
    const tr = ev.target.closest("tr[data-id]");
    if (!tr) return;
    const row = rowState(tr.dataset.id);
    if (ev.target.type === "radio") row.result = ev.target.value;
    if (ev.target.classList.contains("ck-note")) row.note = ev.target.value;
    row.source = "manual";
    tr.dataset.result = row.result;
    tr.querySelector(".ck-src").hidden = true;
    saveJson(FORM_KEY, form);
    renderChecklistTotals();
  });

  ["ckTester", "ckDate", "ckVersion", "ckBrowser", "ckVerdict", "ckNotes"].forEach(id => $id(id).addEventListener("input", saveForm));
  $id("ckVerdict").addEventListener("change", saveForm);
  $id("ckPrefill").addEventListener("click", prefillChecklist);
  $id("ckExport").addEventListener("click", exportChecklist);
  $id("ckPrint").addEventListener("click", () => { saveForm(); window.print(); });
  $id("ckClear").addEventListener("click", clearChecklist);

  new ResizeObserver(fitFrame).observe($id("frameWrap"));
}

/* ---------- Start ---------- */
function init() {
  // rozpracovaný běh z minula (např. zavřená stránka) už neprobíhá
  Object.values(state.results).forEach(r => { if (r.status === "running") { r.status = "error"; r.error = "Test byl přerušen."; } });

  renderDiagrams();
  renderSummary();
  renderChecklist();
  bindEvents();
  fitFrame();

  if (location.protocol === "file:") {
    $id("fileWarning").classList.remove("hidden");
    $id("runAllBtn").disabled = true;
    document.querySelectorAll("[data-run], [data-run-diagram]").forEach(b => { b.disabled = true; });
    return;
  }
  state.ready = harness.boot(buildFixture()).catch(err => { $id("currentStep").textContent = err.message; });
}

init();
