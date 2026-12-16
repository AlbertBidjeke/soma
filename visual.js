const marks = {
  times: "M6 6l12 12M6 18L18 6",
  abacus: "M3 3h18v18H3zM9 3v18M15 3v18M3 10h18M7 7h4M13 7h4M7 14h4M13 17h4",
  star: "M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1Z",
  blocks: "M3 12h9v9H3zM12 12h9v9h-9zM7.5 3h9v9h-9z",
  wallet: "M20 7H5a2 2 0 0 1 0-4h12v4M3 5v14a2 2 0 0 0 2 2h15V7m0 5h-6v4h6",
  home: "M3 10 12 3l9 7v10H15v-7H9v7H3z",
  catalog: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  graph: "M4 20v-6m7 6V9m7 11V4M3 8l6-5 4 2",
  palette:
    "M12 3a9 9 0 1 0 0 18c4 0-2-6 3-6h3c6 0 3-12-6-12ZM7 11h.3M10 7.5h.3M15 8h.3M7 15h.3",
  infinity:
    "M12 12c-2-3-4-5-6-5-5 0-5 10 0 10 4 0 8-10 12-10 5 0 5 10 0 10-2 0-4-2-6-5Z",
  cart: "M2 4h3l3 12h11l3-9H6M10 20h.2M18 20h.2M11 10h5",
  estimate: "M3 10c6-9 12 8 18-1M3 16c6-9 12 8 18-1",
  target:
    "M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0ZM12 12h.1",
  crown: "M3 6l5 4 4-7 4 7 5-4-2 11H5ZM6 21h12",
  check: "m5 12 5 5 9-10",
  search: "M4 10a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0ZM15 15l6 6",
};
function mark(type) {
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${marks[type]}"/></svg>`;
}
function setupDock() {
  $("dock").innerHTML = [
    ["inicio", "home", "Início", "home"],
    ["treinos", "catalog", "Treinos", "hub"],
    ["estudar", "book", "Estudar", "studyPage"],
    ["prog", "graph", "Progresso", "progress"],
  ]
    .map(
      ([id, key, label, action]) =>
        `<button id="${id}" onclick="${action}()">${mark(key)}${label}</button>`,
    )
    .join("");
}
const palettes = [
  ["Limão", "#cafa70", "#deff9b", "#101216", "#1b1e24"],
  ["Oceano", "#74dafa", "#b6f3ff", "#0b1523", "#172739"],
  ["Lavanda", "#c9acff", "#ead9ff", "#151224", "#252039"],
  ["Pêssego", "#ffb683", "#ffe0b9", "#1c1415", "#2d2224"],
];
function applyVisual() {
  const [, accent, glow, bg, panel] = palettes[db.theme] || palettes[0];
  const b = document.body;
  for (const [k, v] of Object.entries({ l: accent, glow, bg, p: panel }))
    b.style.setProperty("--" + k, v);
  b.classList.toggle("large", !!db.big);
  b.classList.toggle("plain", !!db.plain);
  document.querySelector('meta[name="theme-color"]').content = bg;
}
function visualPage() {
  area(
    "Aparência",
    `<div id="preview"><div><span class="tag">Prévia do treino</span><strong>27 + 18</strong></div>${$("runner").innerHTML}</div>
 <section class="panel prefs"><h2>Escolha uma cor</h2>
 <div class="swatches">${palettes.map(([label, accent], i) => `<button style="--swatch:${accent}" aria-pressed="${(db.theme || 0) === i}" onclick="setVisual('theme',${i})"><span>${mark("check")}</span>${label}</button>`).join("")}</div>
 ${[
   ["big", "Números maiores", "Amplia contas, valores e respostas."],
   [
     "plain",
     "Visual simples",
     "Oculta ilustrações e reduz as cores dos desafios.",
   ],
 ]
   .map(
     ([key, title, desc]) =>
       `<label class="switch"><span><b>${title}</b><small>${desc}</small></span><input type="checkbox" role="switch" ${db[key] ? "checked" : ""} onchange="setVisual('${key}',this.checked)"></label>`,
   )
   .join("")}
 <div class="line"><button class="ghost" onclick="resetVisual()">Restaurar padrão</button><button class="cta" onclick="home()">Concluir</button></div></section>
 <p role="status" id="visualStatus">As mudanças são salvas neste aparelho.</p>`,
    "home",
  );
}
function setVisual(key, value) {
  db[key] = value;
  applyVisual();
  save();
  document
    .querySelectorAll(".swatches button")
    .forEach((b, i) => b.setAttribute("aria-pressed", i === (db.theme || 0)));
  $("visualStatus").textContent = "Preferências aplicadas.";
}
function resetVisual() {
  delete db.theme;
  delete db.big;
  delete db.plain;
  save();
  applyVisual();
  visualPage();
}
function rankInfo() {
  const xp = totals()[0] * 10,
    lvl = Math.floor(xp / 100) + 1,
    r = Math.min(4, Math.floor(xp / 500));
  return { xp, lvl, r };
}
function updateRank() {
  const { xp, lvl, r } = rankInfo();
  $("rankTitle").textContent = ranks[r];
  document.querySelector(".xp").textContent = "★ " + xp + " XP";
  $("rankButton").setAttribute(
    "aria-label",
    `Ver patente ${ranks[r]}, nível ${lvl}, ${xp} XP`,
  );
}
function dashboard(n) {
  const p = todayPlan(),
    k = p.done,
    done = k === 10;
  return `<div class="dashboard"><div class="hero today">
  <div class="todayTop"><div class="todayInfo"><div class="tag">Plano adaptativo</div>
  <h1>${done ? "Concluído!" : "Plano de hoje"}</h1>
  <div class="todayStatus"><p>${done ? `${p.hits} acertos em 10 exercícios` : `${k ? "A seguir" : "Primeiro exercício"}<b>${names[p.list[k]]}</b>`}</p>
  <div class="dailyRing" role="progressbar" aria-label="Exercícios concluídos hoje no plano" aria-valuenow="${k}" aria-valuemin="0" aria-valuemax="10">
  <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${k * 10} 100" transform="rotate(-90 50 50)"/></svg>
  <strong>${k}<span>/10</span></strong></div></div></div>
  ${$("runner").innerHTML}</div>
  <div class="heroActions"><button class="cta" onclick="${done ? "progress()" : "startAdaptive()"}">${done ? "Ver progresso" : k ? "Continuar" : "Começar"} →</button><button class="morePlan" onclick="adaptivePage()">Ver plano</button></div></div>
 <section class="shortcuts"><div class="line"><h2>Atalhos</h2><button class="editQuick" onclick="customizePage()">Editar</button><button class="allModes" onclick="hub()">Ver todos →</button></div>
 <div class="quick">${quickSlots()
   .map((i) => quickList[i])
   .map(
     ([key, label, action], i) =>
       `<button onclick="${action}" style="--tint:${colors[i]}"><span>${mark(key)}</span>${label}</button>`,
   )
   .join("")}</div></section></div>
 ${due().length ? `<button class="due" onclick="reviewPage()">Revisão de hoje · ${due().length} questões →</button>` : ""}
 <div class="homeTools"><button onclick="favoritesPage()">${mark("star")} Favoritos</button><button onclick="budgetPage()">${mark("wallet")} Simulador</button></div>
 ${overview()}${timeGoal()}
 <div class="alternatives">${dailyPanel(n)}${practiceMenu()}</div>`;
}
const categories = ["Tudo", "Prática", "Evolução", "Ajustes"];
function catalog(items) {
  return `<label class="finder">${mark("search")}<input type="search" id="find" autocomplete="off" placeholder="Buscar por nome ou número" aria-label="Buscar treino por nome ou número" oninput="filterModes()"></label>
 <div class="filters">${categories.map((name, i) => `<button aria-pressed="${i === 0}" onclick="filterModes(${i})">${name}</button>`).join("")}</div>
 <p id="found" role="status">${items.length} resultados</p>
 <div id="catalog" class="options">${items
   .map(([label, desc, handler, number], i) => {
     const n = number ?? i + (i >= 19 ? 2 : 1),
       group = [5, 8, 9, 19, 30, 62].includes(n)
         ? 3
         : [1, 6, 7, 11, 12, 13, 16, 24, 25, 38, 47, 51, 58, 60, 63].includes(n)
           ? 2
           : 1;
     return `<button ${n === 11 ? 'id="more"' : n === 21 ? 'id="latest"' : ""} data-group="${group}" data-n="${n}" onclick="${handler}"><span style="color:${colors[i % 5]}">${String(n).padStart(2, "0")}</span>${accessory[n] ? mark(accessory[n]) : ""}<div>${label}<small>${desc}</small></div>›</button>`;
   })
   .join("")}</div>
 <p id="emptyModes" hidden>Nenhum resultado. <button class="ghost" onclick="$('find').value='';filterModes(0)">Limpar filtros</button></p>`;
}
function filterModes(group) {
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  const search = clean($("find").value);
  const filters = [...document.querySelectorAll(".filters button")];
  if (group == null)
    group = filters.findIndex((b) => b.getAttribute("aria-pressed") === "true");
  filters.forEach((b, i) => b.setAttribute("aria-pressed", i === group));
  let count = 0;
  for (const b of $("catalog").children) {
    const matches = /^\d+$/.test(search)
      ? Number(search) === Number(b.dataset.n)
      : clean(
          b.textContent +
            " " +
            (b.dataset.n === "30" ? "visual tema cores" : ""),
        ).includes(search);
    b.hidden = !matches || (!!group && Number(b.dataset.group) !== group);
    if (!b.hidden) count++;
  }
  $("emptyModes").hidden = !!count;
  $("found").textContent = count === 1 ? "1 resultado" : count + " resultados";
}
Object.assign(marks, {
  medal:
    "M8 12 3 3h6l3 5 3-5h6l-5 9M6 15a6 6 0 1 0 12 0 6 6 0 1 0-12 0ZM10 15l1.5 1.5 3-3",
  map: "M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15",
  trophy:
    "M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v5m-4 2h8",
  chart: "M3 3v18h18M6 15l5-6 4 3 6-8m-5 0h5v5",
  backup: "M5 4h14v16H5zM12 7v9m-4-4 4 4 4-4",
  bell: "M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3ZM10 20q2 3 4 0",
  calendar: "M3 6h18v15H3zM8 3v5m8-5v5M3 11h18m-13 5h.1m4 0h.1m4 0h.1",
  audio: "M3 9h4l6-5v16l-6-5H3zM17 8q4 4 0 8m3-11q6 7 0 14",
  speed: "M3 18a10 10 0 1 1 18 0ZM12 15l5-6M7 12h.1M12 8h.1",
  teacher: "M2 9l10-5 10 5-10 5zM6 12v5q6 4 12 0v-5M22 9v7",
});
const accessory = {
  1: "trophy",
  5: "target",
  6: "chart",
  7: "search",
  8: "backup",
  9: "bell",
  11: "calendar",
  12: "medal",
  13: "teacher",
  16: "graph",
  19: "audio",
  24: "speed",
  25: "crown",
  30: "palette",
  38: "map",
  40: "book",
  41: "book",
  42: "catalog",
  43: "target",
  44: "book",
  45: "book",
  46: "chart",
  47: "teacher",
  49: "star",
  50: "book",
  51: "map",
  52: "wallet",
  54: "blocks",
  55: "home",
  56: "star",
  57: "abacus",
  58: "calendar",
  60: "book",
  61: "catalog",
  62: "palette",
  63: "speed",
  64: "times",
};
function tilesMenu(items, cls) {
  return `<div class="${cls}">${items.map(([key, label, target], i) => `<button onclick="${target}()" style="--tint:${["#ffcb78", "#74e6ce", "#bcacff", "#95d7ff", "#fda9b6"][i % 5]}">${mark(key)}${label}</button>`).join("")}</div>`;
}
function overview() {
  return tilesMenu(
    [
      ["medal", "Conquistas", "medalsPage"],
      ["map", "Mapa de domínio", "masteryPage"],
      ["graph", "Estatísticas", "progress"],
    ],
    "overview",
  );
}
function progressLinks() {
  return tilesMenu(
    [
      ["medal", "Conquistas", "medalsPage"],
      ["map", "Mapa de domínio", "masteryPage"],
      ["crown", "Patente", "rankPage"],
      ["trophy", "Recordes", "records"],
      ["speed", "Velocidade", "speedPage"],
      ["chart", "Evolução mensal", "monthPage"],
      ["calendar", "Calendário", "calendarPage"],
      ["backup", "Backup", "backupPage"],
      ["book", "Técnicas", "progressMap"],
      ["book", "Erros", "notebook"],
      ["speed", "Ritmo", "pacePage"],
      ["times", "7 e 8", "factorPage"],
    ],
    "progressLinks",
  );
}
function masteryPage() {
  const rows = names.map((name, i) => {
    const log = (db.recent?.[i] || []).slice(-10),
      n = log.length,
      hits = log.reduce((a, b) => a + b, 0),
      pct = n ? Math.round((100 * hits) / n) : 0;
    const state =
      n < 5
        ? "Em avaliação"
        : pct >= 90
          ? "Consolidado"
          : pct >= 70
            ? "Em progresso"
            : "Reforçar";
    return `<button class="domain" onclick="start(${i})" style="--tint:${colors[i]}">${icon(i)}<div><div class="line"><b>${name}</b><strong>${n >= 5 ? pct + "%" : n + "/5"}</strong></div>
 <div class="attempts">${Array.from({ length: 10 }, (_, j) => `<span class="${j >= n ? "" : log[j] ? "hit" : "miss"}">${j >= n ? "" : log[j] ? "✓" : "×"}</span>`).join("")}</div>
 <small>${state} · ${n ? hits + " de " + n + " acertos" : "Começar treino"}</small></div>›</button>`;
  });
  area(
    "Mapa de domínio",
    `<p>Até 10 respostas recentes por habilidade, sem revisões. Toque em uma área para praticar.</p><div class="domains">${rows.join("")}</div>
 <details><summary>Como interpretar o mapa?</summary>Com 5 respostas, mostramos a precisão. Abaixo de 70% sugerimos reforço. De 70% até menos de 90% indica progresso. A partir de 90%, o desempenho recente está consolidado. A dificuldade pode variar entre as questões.</details>`,
    "progress",
  );
}
function countPicker() {
  return `<input type="hidden" id="num"><div class="countPad" aria-label="Quantidade encontrada">${Array.from({ length: 8 }, (_, j) => `<button type="button" aria-pressed="false" onclick="chooseCount(this)">${j + 1}</button>`).join("")}</div>`;
}
function chooseCount(el) {
  for (const other of el.parentElement.children)
    other.setAttribute("aria-pressed", el === other);
  $("num").value = el.textContent;
  document.querySelector("#answer .cta").disabled = false;
}
function clarifyTask(q) {
  const prompt = $("prompt"),
    panel = $("exercise");
  if (q.snapshot) {
    $("prompt").textContent = "Memorize as duas linhas";
    $("num").placeholder = "Dígitos em ordem";
    $("num").maxLength = q.ans.length;
  }
  if (q.cash != null) {
    panel.classList.add("practical");
    prompt.textContent = q.text.split(". ").slice(1).join(". ");
    prompt.insertAdjacentHTML(
      "beforebegin",
      `<div class="cashLine">${mark("wallet")} Saldo atual <strong>R$ ${q.cash.toLocaleString("pt-BR")}</strong></div>`,
    );
    $("num").placeholder = "Novo saldo em reais";
  }
  if (q.receipt) {
    panel.classList.add("practical");
    prompt.textContent = q.text.split(". ").pop();
    prompt.insertAdjacentHTML(
      "beforebegin",
      `<div class="receipt">${q.receipt.map(([name, amount]) => `<div class="line"><span>${name}</span><b>${amount}</b></div>`).join("")}</div>`,
    );
    $("num").placeholder = "R$ · Valor em reais";
    $("num").setAttribute("aria-label", "Resposta em reais inteiros");
  }
  if (q.topic === "Estimativa" && q.i === 4) {
    panel.classList.add("practical");
    const [expression, rule] = q.text.split(". ");
    prompt.textContent = expression;
    prompt.classList.add("expression");
    prompt.insertAdjacentHTML(
      "afterend",
      `<p class="hint">${rule || "Arredonde cada parcela e some."}</p>`,
    );
    $("num").placeholder = "Soma aproximada";
  }
  if (q.search) {
    panel.classList.add("countBoard");
    prompt.classList.remove("task");
    prompt.innerHTML = `Quantas vezes aparece <strong>${q.text.match(/\d+/)?.[0] || ""}</strong>?`;
  }
}

function settingsPage() {
  const options = [
    ["palette", "Aparência", "Cores, números e ilustrações", "visualPage()"],
    [
      "catalog",
      "Atalhos do início",
      "Escolha seus quatro treinos",
      "customizePage()",
    ],
    ["audio", "Som e vibração", "Volume e sinais de resposta", "effectsPage()"],
    [
      "target",
      "Modo foco",
      db.focus
        ? "Ligado · toque para desligar"
        : "Desligado · toque para ligar",
      "db.focus=!db.focus;save();settingsPage()",
    ],
    ["bell", "Lembretes", "Dias e horários", "reminderPage()"],
    ["backup", "Backup", "Guardar ou restaurar progresso", "backupPage()"],
  ];
  page(
    `<div class="wrap"><button class="ghost" onclick="home()">← Início</button><h1>Ajustes</h1><div class="options" id="preferences">${options.map(([icon, title, desc, action]) => `<button onclick="${action}">${mark(icon)}<div>${title}<small>${desc}</small></div>›</button>`).join("")}</div></div>`,
    "treinos",
  );
}
