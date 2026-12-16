const newActivities = [
  ["Matemática védica", "Produtos perto de 100", "studyLesson(9)", 41],
  ["Quadrados e cubos", "Cartões de memória e prática", "powersPage()", 42],
  [
    "Escolha o atalho",
    "Reconheça a transformação correta",
    "shortcutsPage()",
    43,
  ],
  ["Raízes quadradas", "Estime com uma reta numérica", "studyLesson(11)", 44],
  ["Três dígitos", "Multiplicações com centenas", "studyLesson(12)", 45],
  ["Escada de lógica", "Nove etapas de raciocínio", "logicPage()", 46],
  ["Professor adaptativo", "O que estudar e por quê", "coachPage()", 47],
];
function studyScreen(title, html) {
  page(
    `<div class="wrap activity"><button class="ghost" onclick="studyPage()">← Estudar</button><h1>${title}</h1>${html}</div>`,
    "estudar",
  );
}
function powersPage() {
  studyScreen(
    "Quadrados e cubos",
    `<section class="panel"><h2>Cartões de memória</h2><p>Tente lembrar o valor antes de virar o cartão. No fim, repasse os que errou. Os cartões registram tempo de treino, sem XP.</p>
 <label class="choice">Bases<select id="cardRange"><option value="0">2 a 10</option><option value="1">11 a 15</option><option value="2">16 a 20</option></select></label>
 <div class="choices"><button class="ghost" onclick="startCards(2)">Quadrados</button><button class="ghost" onclick="startCards(3)">Cubos</button><button class="ghost" onclick="startCards(0)">Misturar</button></div></section>
 <button class="mix" onclick="studyLesson(10)">${mark("book")}<div>Estudar e praticar<small>Confira o raciocínio e responda valendo XP.</small></div>→</button>`,
  );
}
function startCards(power) {
  const [start, end] = [
    [2, 10],
    [11, 15],
    [16, 20],
  ][+$("cardRange").value];
  const cards = [];
  for (let x = start; x <= end; x++)
    for (const p of power ? [power] : [2, 3]) cards.push([x, p]);
  showCards(shuffled(cards));
}
function showCards(cards, pos = 0, misses = []) {
  if (pos === cards.length) {
    studyScreen(
      "Fim da rodada",
      `<section class="panel center"><h2>${pos - misses.length} de ${pos} lembrados</h2><div id="missed"></div><button class="ghost" onclick="powersPage()">Escolher cartões</button></section>`,
    );
    if (misses.length) {
      const btn = document.createElement("button");
      btn.className = "cta";
      btn.textContent = `Repassar ${misses.length} →`;
      btn.onclick = () => showCards(shuffled(misses));
      $("missed").append(btn);
    }
    return;
  }
  const [x, p] = cards[pos];
  studyScreen(
    "Memorização",
    `${clockBar()}<section class="panel center" id="exercise"><div class="line"><b>${p === 2 ? "Quadrados" : "Cubos"}</b><small>${pos + 1} / ${cards.length}</small></div>
 <div class="bar"><div style="width:${(100 * pos) / cards.length}%"></div></div>
 <button id="powerCard"><strong>${x}${p === 2 ? "²" : "³"}</strong><span>Toque para revelar</span></button>
 <div id="rateCard" hidden><button class="ghost">Repassar</button><button class="cta">Lembrei</button></div></section><button class="ghost" onclick="powersPage()">Trocar cartões</button>`,
  );
  beginClock(4, null);
  $("powerCard").onclick = () => {
    finishClock();
    $("powerCard").disabled = true;
    $("powerCard").innerHTML =
      `<strong>${x ** p}</strong><span>${Array(p).fill(x).join(" × ")}</span>`;
    $("rateCard").hidden = false;
  };
  $("rateCard").firstElementChild.onclick = () =>
    showCards(cards, pos + 1, [...misses, cards[pos]]);
  $("rateCard").lastElementChild.onclick = () =>
    showCards(cards, pos + 1, misses);
}
const shortcutRules = [
  [0, 0, "+", 19, 20, -1],
  [1, 0, "−", 19, -20, 1],
  [2, 0, "×", 9, 10, -1],
  [2, 1, "×", 5, 10, 2],
  [2, 2, "×", 25, 100, 4],
  [2, 3, "×", 99, 100, -1],
  [3, 1, "÷", 5, 2, 10],
  [3, 2, "÷", 4, 1, 4],
  [3, 4, "÷", 25, 4, 100],
  [12, 0, "×", 101, 100, 1],
];
function shortcutsPage() {
  studyScreen(
    "Escolha o atalho",
    `<section class="panel"><h2>Qual conta dá o mesmo resultado?</h2><p>Procure uma transformação equivalente sem resolver tudo. Em 38 + 19, por exemplo, some 20 e tire 1.</p>
 <p>Escolha entre três opções. Cada toque confirma a resposta. O relógio mede o tempo de decisão em cinco rodadas.</p>
 <button class="cta" onclick="startShortcuts()">Começar →</button></section>`,
  );
}
function startShortcuts() {
  series(-22, 0, {
    rules: shuffled(shortcutRules.slice()),
    level: difficulty(0),
  });
}
function shortcutQuestion(s) {
  const [id, part, op, b, scale, adj] = s.rules[s.pos];
  const unit = op === "÷" ? b : b === 25 ? 4 : 1;
  const a =
    b === 101
      ? rand(101, 399)
      : rand(op === "−" ? 24 : 8, 48 + 40 * s.level) * unit;
  const sign = adj < 0 ? "−" : "+";
  const other = adj < 0 ? "+" : "−";
  let correct, wrong, ans;
  if (op === "+" || op === "−") {
    const start = `${a} ${op} 20`;
    correct = `${start} ${sign} 1`;
    wrong = [`${start} ${other} 1`, `${start} ${sign} 2`];
    ans = a + scale + adj;
  } else if (op === "×" && adj <= 1) {
    const start = `${a} × ${scale}`;
    correct = `${start} ${sign} ${a}`;
    wrong = [`${start} ${other} ${a}`, `${start} ${sign} 1`];
    ans = a * b;
  } else if (b === 4) {
    correct = `${a} ÷ 2 ÷ 2`;
    wrong = [`${a} ÷ 2 × 2`, `${a} ÷ 2 ÷ 4`];
    ans = a / 4;
  } else {
    const start = `${a} × ${scale}`;
    correct = `${start} ÷ ${adj}`;
    wrong = [`${start} ÷ ${adj * 2}`, `${start} ÷ ${adj / 2}`];
    ans = op === "×" ? a * b : a / b;
  }
  const picks = shuffled([correct, ...wrong]),
    text = `${a} ${op} ${b}`;
  const tip = topics[id][4][part][1];
  return {
    i: 0,
    text,
    level: s.level,
    topic: "Escolha o atalho",
    picks,
    tech: studyKey(id, part),
    ans: String(picks.indexOf(correct) + 1),
    steps: [tip, `${text} = ${correct} = ${ans}.`],
    why: `${tip} ${text} = ${ans}.`,
  };
}
function shortcutButtons(q) {
  return `<input type="hidden" id="num"><p>Qual opção dá o mesmo resultado?</p><div class="pickList">${q.picks.map((expr, i) => `<button type="button" onclick="$('num').value='${i + 1}';check()"><span>${"ABC"[i]}</span>${expr}</button>`).join("")}</div>`;
}
function displayAnswer(q, v) {
  if (q.decimal) return decimalText(v);
  return q.picks ? q.picks[Number(v) - 1] : v;
}
const logicSteps = [
  ["Saltos iguais", [0]],
  ["Dois padrões", [0, 1]],
  ["Saltos crescentes", [1, 2]],
  ["Conta inversa", [3]],
  ["Equilíbrio", [4]],
  ["Descobrir o termo", [2, 3, 4]],
  ["Sequências rápidas", [0, 1, 2]],
  ["Igualdades maiores", [3, 4]],
  ["Desafio misto", [0, 1, 2, 3, 4]],
];
function logicPage() {
  const cleared = (db.logic || []).filter((n) => n >= 4).length;
  studyScreen(
    "Escada de lógica",
    `<p>${cleared} de 9 etapas concluídas. Acerte pelo menos 4 de 5 questões para avançar.</p>
 <div class="ladder">${logicSteps.map(([label], j) => `${j % 3 === 0 ? `<h2>${levels[j / 3]}</h2>` : ""}<button class="${j === cleared ? "ready" : ""}" ${j > cleared ? "disabled" : ""} onclick="logicRun(${j})"><span>${j + 1}</span><b>${label}</b><small>${j > cleared ? "Bloqueada" : db.logic?.[j] != null ? db.logic[j] + "/5" + (j < cleared ? " ✓" : "") : "Começar →"}</small></button>`).join("")}</div><button class="ghost" onclick="studyLesson(7)">Estudar lógica</button>`,
  );
}
function logicRun(stage) {
  if (stage > 0 && !(db.logic?.[stage - 1] >= 4)) return;
  const parts = shuffled([...logicSteps[stage][1]]);
  special(
    -23,
    Array.from({ length: 5 }, (_, j) => ({
      lesson: 7,
      i: 3,
      level: Math.floor(stage / 3),
      part: parts[j % parts.length],
    })),
    { mixed: true, logicStage: stage },
  );
}
function challengeResult(s) {
  if (s.mode === -23) {
    const next = s.logicStage + 1;
    return `<section class="note"><b>Etapa ${next} · ${s.score >= 4 ? "Concluída" : "Tente de novo"}</b><p>Melhor marca · ${db.logic[s.logicStage]}/5</p>
 ${s.score >= 4 && next === 9 ? "Você concluiu a escada!" : `<button class="cta" onclick="logicRun(${s.score >= 4 ? next : s.logicStage})">${s.score >= 4 ? "Próxima etapa" : "Repetir etapa"} →</button>`}
 <button class="ghost" onclick="logicPage()">Ver escada</button></section>`;
  }
  const avg = studyAverage(s),
    missed = s.qs.find((q, j) => !s.results[j].ok);
  return `<section class="note">${avg != null ? `<b>${avg.toFixed(2).replace(".", ",")} s por escolha correta</b>` : ""}<div class="choices">${missed ? `<button class="ghost" onclick="studyLesson(${missed.tech.split("-").join(",")})">Rever ${skillName(missed.tech)}</button>` : ""}<button class="ghost" onclick="startShortcuts()">Jogar de novo</button></div></section>`;
}
