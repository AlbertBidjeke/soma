const quickList = [
  ["infinity", "Infinito", "endlessPage()"],
  ["cart", "Compras", "miniPage(-15)"],
  ["estimate", "Estimar", "miniPage(-17)"],
  ["target", "Atenção", "miniPage(-18)"],
  ["times", "7 e 8", "factorPage()"],
  ["book", "Erros", "notebook()"],
  ["catalog", "Memória", "snapshotPage()"],
  ["abacus", "Ábaco", "beadLab()"],
  ["teacher", "Professor", "coachPage()"],
  ["blocks", "Blocos", "blockPage()"],
  ["speed", "Ritmo", "pacePage()"],
  ["calendar", "Calendário", "calendarPage(0,true)"],
  ["audio", "Áudio", "listenPage()"],
  ["chart", "Tabuada", "tablesPage()"],
];
function quickSlots() {
  return db.quick || [0, 1, 2, 3];
}
function customizePage() {
  area(
    "Seus atalhos",
    `<section class="panel custom"><h2>Início</h2><p>Escolha quatro treinos. Para trocar dois de lugar, selecione um que já está na lista.</p>
 ${quickSlots()
   .map(
     (item, i) =>
       `<label>${i + 1} ${mark(quickList[item][0])}<select aria-label="Atalho ${i + 1}" onchange="setSlot(${i},+this.value)">${quickList.map(([, label], j) => `<option value="${j}" ${item === j ? "selected" : ""}>${label}</option>`).join("")}</select></label>`,
   )
   .join("")}
 <p>As mudanças são salvas automaticamente.</p><button class="cta" onclick="home()">Ver início →</button>
 <button class="ghost" onclick="delete db.quick;save();customizePage()">Restaurar padrão</button></section>`,
  );
}
function setSlot(i, value) {
  const slots = quickSlots(),
    other = slots.indexOf(value);
  if (other !== -1) slots[other] = slots[i];
  slots[i] = value;
  db.quick = slots;
  save();
  customizePage();
}
function snapshotPage() {
  area(
    "Memória visual",
    `<section class="panel"><h2>Fotografe os números</h2>
 <div class="numberGrid demo">${[3, 7, 2, 8].map((n) => `<b>${n}</b>`).join("")}</div>
 <p>Guarde os números de cada linha. Quando sumirem, digite da esquerda para a direita, começando pela linha de cima. No exemplo, digite 3728.</p>
 <label class="choice">Dígitos<select id="snapSize">${[4, 6, 8].map((n, j) => `<option value="${j}">${n}</option>`).join("")}</select></label>
 <label class="choice">Exposição<select id="snapMs"><option value="4000">4 segundos</option><option value="2000">2 segundos</option><option value="1000">1 segundo</option></select></label>
 <button class="cta" onclick="series(-26,2,{level:+$('snapSize').value,exposure:+$('snapMs').value})">Começar 5 rodadas →</button></section>`,
  );
}
function snapshotQuestion(s) {
  const ans = Array.from({ length: 4 + 2 * s.level }, () => rand(0, 9)).join(
    "",
  );
  return {
    i: 2,
    level: s.level,
    snapshot: true,
    ans,
    duration: s.exposure,
    topic: "Memória visual",
    text: "Digite por linhas",
    why: "Memorize uma linha de cada vez e mantenha a ordem dos dígitos.",
  };
}
function numberGrid(q, guess) {
  return `<span class="numberGrid" style="--cols:${q.ans.length / 2}">${[...q.ans].map((n, i) => `<b class="${guess == null ? "" : guess[i] === n ? "good" : "miss"}">${n}${guess == null ? "" : `<small>${guess[i] === n ? "✓" : "Digitou " + (guess[i] || "–")}</small>`}</b>`).join("")}</span>`;
}
function reviewVisual(q) {
  const pair = factorCorrection(q);
  if (pair) return bridgeView(pair.bridge);
  if (q.snapshot) return numberGrid(q, q.last);
  if (q.size) return spatialResult(q, q.last);
  if (q.search) return searchBoard(q);
  if (q.i === 2 && !q.frames)
    return `<div class="digitReview">${[...q.ans].map((n, j) => `<b class="${q.last?.[j] === n ? "good" : "miss"}">${n}</b>`).join("")}</div>`;
  if (q.picks || !q.last || +q.last === +q.ans) return "";
  const max = Math.max(+q.last, +q.ans);
  return `<div class="compareBars">${[q.last, q.ans].map((v) => `<div style="width:${(100 * Number(v)) / max}%"></div>`).join("")}</div>`;
}
function notebook(filter = -1, selected = 0) {
  const entries = db.errors
    .map((q, j) => ({ q, j }))
    .reverse()
    .filter(({ q }) => filter === -1 || q.i === filter);
  const menu = `<label class="choice">Pendentes<select onchange="notebook(+this.value)">${["Tudo", ...names].map((name, i) => `<option value="${i - 1}" ${i - 1 === filter ? "selected" : ""}>${name} (${i ? db.errors.filter((q) => q.i === i - 1).length : db.errors.length})</option>`).join("")}</select></label>`;
  const rows = entries
    .map(({ q, j }, k) => {
      const pair = factorCorrection(q);
      return `<details class="mistake" ${k === selected ? "open" : ""}><summary>${q.text}<small>${q.topic || names[q.i]}</small></summary>
  ${q.size ? "" : `<div class="answers"><span>Você marcou<b>${q.last ? displayAnswer(q, q.last) : "—"}</b></span><span>Correto<b>${displayAnswer(q, q.ans)}</b></span></div>`}
  ${reviewVisual(q)}${lessonHelp(pair ? { ...q, steps: pair.steps } : q)}
  <button class="cta" onclick="special(-2,[db.errors[${j}]],{bookFilter:${filter}})">Refazer →</button>
  ${pair ? `<button class="ghost" onclick="studyLesson(2,${5 + pair.bridge.index})">Rever o atalho</button>` : q.tech ? `<button class="ghost" onclick="studyLesson(${q.tech.split("-").join(",")})">Rever técnica</button>` : ""}</details>`;
    })
    .join("");
  area(
    "Caderno de erros",
    `${menu}${rows ? `<p>Abra uma conta para conferir o raciocínio. Ao acertar a revisão, a questão sai do caderno.</p>${rows}` : `<section class="panel"><h2>Sem erros pendentes</h2><p>Os erros dessa seleção aparecerão aqui.</p>${focusLink()}</section>`}`,
  );
}
// Keep the same DOM nodes while a bead moves. Each state changes a single rod.
const beadDemos = [
  [
    "27 + 8",
    [
      [0, "Comece em zero."],
      [20, "Suba duas peças inferiores na dezena."],
      [25, "Aproxime a superior da unidade. Ela vale 5."],
      [27, "Suba duas inferiores na unidade."],
      [37, "Para somar 8, some 10 primeiro. Suba mais uma na dezena."],
      [35, "Retire 2 na unidade. Você somou 10 e tirou 2."],
    ],
  ],
  [
    "3 + 4",
    [
      [0, "Observe a coluna das unidades."],
      [3, "Suba três peças inferiores."],
      [8, "Para somar 4, desça a superior e adicione 5."],
      [7, "Afaste uma inferior. Somar 5 e retirar 1 dá mais 4."],
    ],
  ],
  [
    "14 − 9",
    [
      [0, "Comece em zero."],
      [10, "Suba uma peça na dezena."],
      [14, "Suba quatro na unidade."],
      [4, "Para retirar 9, retire uma dezena."],
      [9, "Agora precisamos somar 1. Primeiro desça a superior para somar 5."],
      [5, "Afaste as quatro inferiores. Você somou 5 e tirou 4. Restam 5."],
    ],
  ],
];
function beadLab(id = 0) {
  studyScreen(
    "Ábaco animado",
    `<div class="filters beadTabs">${beadDemos.map(([name], i) => `<button aria-pressed="${id === i}" onclick="beadLab(${i})">${name}</button>`).join("")}</div>
 <section id="guide" class="panel center">${boardMarkup()}<div id="moveNote" aria-live="polite"></div><div class="stepNav"><button class="ghost" id="prevBead" aria-label="Anterior" onclick="beadStep(-1)">←</button><button id="playSteps" class="ghost" onclick="autoBeads()">Animar</button><button class="ghost" id="nextBead" onclick="beadStep(1)">Próximo</button></div></section>
 <button class="mix" onclick="studio(4)">${mark("abacus")}Agora tente no ábaco →</button>`,
  );
  resetBoard(2);
  board();
  const root = $("guide");
  root.frames = beadDemos[id][1];
  root.step = 0;
  root.querySelectorAll(".bead").forEach((b) => (b.disabled = true));
  beadStep(0);
}
function beadStep(delta) {
  stopLesson();
  const g = $("guide"),
    frames = g.frames;
  g.step = (g.step + delta) % frames.length;
  const [value, text] = frames[g.step];
  const before = digits;
  digits = String(value).padStart(2, "0").split("").map(Number);
  board();
  [...$("board").children].forEach((el, j) =>
    el.classList.toggle("moving", digits[j] !== before[j]),
  );
  $("value").textContent = value;
  $("prevBead").disabled = !g.step;
  $("nextBead").textContent =
    g.step === frames.length - 1 ? "Repetir" : "Próximo";
  $("moveNote").innerHTML =
    `<small>Passo ${g.step + 1} de ${frames.length}</small><div>${text}</div>`;
}
function autoBeads() {
  const g = $("guide"),
    btn = $("playSteps");
  if (btn.textContent === "Pausar") return stopLesson();
  if (g.step === g.frames.length - 1) beadStep(1);
  btn.textContent = "Pausar";
  stepTimer = setTimeout(
    () => {
      if (g !== $("guide")) return;
      beadStep(1);
      if (g.step < g.frames.length - 1) autoBeads();
    },
    g.step ? 3600 : 900,
  );
}
