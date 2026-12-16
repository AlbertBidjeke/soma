const main = document.querySelector("main"),
  $ = (id) => document.getElementById(id),
  names = ["Cálculo mental", "Ábaco", "Memória", "Lógica", "Matemática"],
  labels = [
    "Contas rápidas",
    "Soroban virtual",
    "Sequências de dígitos",
    "Padrões e problemas",
    "Frações à derivada",
  ],
  colors = ["#bbabff", "#ffad7a", "#79d9fc", "#ff94c4", "#cafa70"];
const drawings = [
  '<rect x="10" y="4" width="44" height="56" rx="9"/><rect x="17" y="11" width="30" height="12" rx="3" fill="white"/><path d="M18 34h8m-4-4v8m14-4h9M18 45l7 7m0-7-7 7m18-2h9m-9-5h9"/>',
  '<rect x="4" y="6" width="56" height="52" rx="6"/><path fill="#2b2a30" d="M10 12h44v40H10z"/><path stroke="white" d="M19 13v38m13-38v38m13-38v38M10 28h43"/>' +
    [19, 32, 45]
      .map((x, i) =>
        [i ? 21 : 17, i ? 35 : 40, i ? 43 : 48]
          .map((y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="4"/>')
          .join(""),
      )
      .join(""),
  '<rect x="6" y="10" width="38" height="48" rx="6" transform="rotate(-12 25 34)"/><g transform="rotate(10 39 30)"><rect x="20" y="5" width="38" height="49" rx="6"/><path fill="white" d="M39 15l4 9 10 2-8 7 2 10-8-5-9 5 2-10-7-7 10-2z"/></g>',
  '<path d="M8 18h17C15-1 47-1 38 18h15v15C71 25 65 55 53 45v13H8V43C27 52 26 23 8 31Z"/>',
  '<path d="M5 13q13-6 27 2 14-8 27-2v43q-16-5-27 2-11-7-27-2z"/><path d="M32 15v43M12 25h12m-12 8h12m-12 8h8m20-8 5 6 8-16" fill="none"/>',
];
function icon(i) {
  return (
    '<svg viewBox="0 0 64 64" stroke="#101216" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="' +
    colors[i] +
    '">' +
    drawings[i] +
    "</svg>"
  );
}
const day = (n = 0) => {
  let d = new Date();
  d.setDate(d.getDate() - n);
  return d.toLocaleDateString("sv-SE");
};
let db = { stats: names.map(() => [0, 0]), days: {}, level: 0, errors: [] },
  session;
try {
  db = JSON.parse(localStorage.getItem("somaV1")) || db;
} catch {}
db.auto ??= true;
db.skills ??= names.map(() => ({ level: db.level, batch: [] }));
function save() {
  try {
    localStorage.setItem("somaV1", JSON.stringify(db));
  } catch {
    $("msg").textContent =
      "Armazenamento bloqueado. Seu progresso só vale nesta sessão.";
  }
}
function totals() {
  return db.stats.reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
}
function page(html, tab) {
  document.querySelector(".achievement.notice")?.remove();
  finishClock();
  document.body.classList.remove("quiet");
  main.innerHTML = html;
  document.body.classList.toggle("playing", !!$("exercise"));
  for (const id of ["inicio", "treinos", "prog", "estudar"]) {
    $(id).classList.toggle("active", id === tab);
    if (id === tab) $(id).setAttribute("aria-current", "page");
    else $(id).removeAttribute("aria-current");
  }
  updateRank();
  window.scrollTo(0, 0);
}
function stats() {
  let [a, b] = totals(),
    s = 0,
    j = db.days[day()] ? 0 : 1;
  while (db.days[day(j++)]) s++;
  return (
    '<div class="stats">' +
    [
      [
        "Sequência",
        s + (s === 1 ? " dia" : " dias"),
        "#ff9a62",
        '<path d="M18 2Q21 13 24 14L27 9C40 32 20 38 12 32Q0 26 9 13L12 18Z"/><path fill="#ffe588" d="M18 18Q30 32 18 33Q8 32 18 18"/>',
      ],
      [
        "Precisão",
        b ? Math.round((a / b) * 100) + "%" : "—",
        "#cafa70",
        '<circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="18" cy="18" r="9" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="18" cy="18" r="4"/>',
      ],
      [
        "Exercícios",
        b,
        "#b6a5ff",
        '<rect x="4" y="17" width="7" height="15" rx="3"/><rect x="15" y="9" width="7" height="23" rx="3"/><rect x="26" y="3" width="7" height="29" rx="3"/>',
      ],
    ]
      .map(
        ([l, v, c, g]) =>
          `<div class="stat row"><svg viewBox="0 0 36 36" style="color:${c}" fill="currentColor">${g}</svg><div><small>${l}</small><b>${v}</b></div></div>`,
      )
      .join("") +
    "</div>"
  );
}
function home() {
  finishClock();
  let n = db.days[day()]?.daily || 0;
  page(
    `${dashboard(n)}${stats()}${personalTip()}<div class="section line"><h2>Treino livre</h2>${level()}</div><div class="grid">${names.map((x, i) => `<button class="card" style="--accent:${colors[i]}" onclick="start(${i})"><span class="arrow">→</span>${icon(i)}<strong>${x}</strong><small>${labels[i]}</small><span class="badge">${levels[difficulty(i)]}</span></button>`).join("")}</div><div class="footrow"><button class="ghost studio" onclick="studio()">Soroban livre · Abrir ábaco →</button><small>${db.auto ? "O nível se ajusta a cada 5 respostas por habilidade." : "O nível fixo vale para todos os treinos."}</small></div>`,
    "inicio",
  );
}
function weekly() {
  const samples = db.activeSpeed?.[difficulty(0)] || [];
  const avg = samples.length
    ? (samples.reduce((a, b) => a + b, 0) / samples.length)
        .toFixed(1)
        .replace(".", ",") + " s"
    : "—";
  const days = Array.from({ length: 7 }, (_, i) => day(6 - i));
  const weakest = db.stats
    .map(([a, b], i) => ({ i, rate: b ? a / b : -1 }))
    .sort((a, b) => a.rate - b.rate)[0];
  return `<div class="panel"><h2>Últimos 7 dias</h2><div class="week">${days
    .map((date) => {
      const record = db.days[date] || {};
      const answered = record.attempts || 0;
      return `<div><small>${date.slice(8)}/${date.slice(5, 7)}</small><div class="pillar"><div style="height:${Math.min(100, answered * 10)}%"></div></div><b>${answered}</b></div>`;
    })
    .join("")}</div><p>Exercícios por dia · barra cheia aos 10</p>
<div class="note"><b>Cálculo mental · ${levels[difficulty(0)]}</b><p>Tempo ativo médio dos últimos ${samples.length} acertos no nível atual</p><h2>${avg}</h2></div>
<button class="cta" onclick="start(${weakest.i})">${weakest.rate < 0 ? "Experimentar" : "Reforçar"} ${names[weakest.i]} →</button></div>`;
}
function progress() {
  finishClock();
  page(
    `<div class="wrap"><h1 class="reportTitle">${mark("graph")} Estatísticas</h1>${progressLinks()}<button class="cta" onclick="milestones()">Metas, erros e ranking →</button>${timeReport()}${stats()}${weekly()}<div class="panel"><h2>Acertos por habilidade</h2><p>Em modo adaptativo, 4 ou 5 acertos em 5 respostas sobem um nível. Com até 2 acertos, o nível diminui. Revisões ficam fora do ajuste.</p>${names
      .map((x, i) => {
        let [a, b] = db.stats[i];
        return `<div class="entry"><div class="line"><b>${x} · ${levels[difficulty(i)]}</b><small>${a} de ${b} acertos</small></div><div class="bar"><div style="background:${colors[i]};width:${b ? (a / b) * 100 : 0}%"></div></div></div>`;
      })
      .join(
        "",
      )}<div class="note">Revisão • ${db.errors.length} pendentes<p>${db.errors.length ? "Refaça até 10 questões por vez. Cada acerto remove uma questão da lista." : "Quando você errar, a questão aparecerá aqui para tentar de novo."}</p>${db.errors.length ? '<button class="cta" onclick="start(-2)">Revisar erros →</button>' : ""}</div></div><p>Uma resposta por dia mantém a sequência. Os dados ficam neste navegador.</p></div>`,
    "prog",
  );
}
function show() {
  let s = session;
  if (![-2, -8, -24, -25, -27].includes(s.mode)) {
    const skill = s.qs[s.pos].i;
    s.qs[s.pos] = s.mode <= -4 ? specialQuestion(s, skill) : generate(skill);
  }
  let q = s.qs[s.pos],
    i = q.frames ? 2 : q.i;
  s.lock = false;

  if (i === 1) resetBoard(q.rods || 4);
  page(`<div class="wrap"><div class="line">${s.fromCatalog ? '<button class="ghost" onclick="reopenCatalog()">← Treinos</button>' : s.focusPair ? '<button class="ghost" onclick="factorPage()">← Voltar</button>' : s.bookFilter != null ? '<button class="ghost" onclick="notebook(session.bookFilter)">← Voltar</button>' : s.mode === -24 ? '<button class="ghost" onclick="favoritesPage(1,session.folder)">← Voltar</button>' : s.mode === -25 ? '<button class="ghost" onclick="budgetPage()">← Voltar</button>' : s.mode === -26 ? '<button class="ghost" onclick="snapshotPage()">← Voltar</button>' : s.mode === -27 ? `<button class="ghost" onclick="drillPage(${s.drill})">← Voltar</button>` : s.mode <= -21 ? '<button class="ghost" onclick="studyPage()">← Estudar</button>' : s.mode === -14 ? '<button class="ghost" onclick="endEndless()">Encerrar</button>' : '<button class="ghost" onclick="home()">← Início</button>'}<b>${specials[s.mode] || (s.mode === -3 ? "Meu treino" : s.mode === -2 ? "Revisão" : s.mode === -1 ? "Treino diário" : "Treino livre")}</b><small>${s.drill === 82 ? "Nº " + (s.pos + 1) : s.mode === -14 ? "Nº " + (s.count + 1) : s.limit ? s.score + " pts" : s.pos + s.offset + 1 + " / " + (s.qs.length + s.offset)}</small></div>${s.mode === -14 ? `<div class="liveScore" id="liveScore">${s.score} acertos em ${s.count} · +${10 * s.score} XP</div>` : `<div class="bar"><div style="width:${s.limit ? (100 * s.activeMs) / s.limit : (100 * (s.offset + s.pos)) / (s.offset + s.qs.length)}%"></div></div>`}${clockBar()}<div class="panel center" id="exercise"><div class="taskHeader"><span class="tag" style="color:${colors[i]}">${names[q.i]} ${q.level != null ? "· " + levels[q.level] : ""} ${q.topic ? "• " + q.topic : ""}</span>${exerciseStar(q)}</div>
<h2 class="${q.text.length < 28 ? "task" : ""}" id="prompt">${q.voice ? "Cálculo por áudio" : q.size ? "Memorize o padrão" : q.flash ? "Some os números" : q.frames ? "Some as imagens" : i === 2 ? "Memorize os dígitos" : q.text}</h2>
${q.search ? searchBoard(q) : ""}
${q.voice ? '<p id="voiceStatus"></p>' + voiceButtons() : ""}
${q.size ? '<div id="memory"><p>Observe por ' + (q.duration / 1000).toLocaleString("pt-BR") + ' segundos.</p><button class="cta" onclick="reveal()">Mostrar padrão</button></div>' : i === 2 ? '<div id="memory"><p>A sequência ficará visível por ' + (q.duration / 1000).toLocaleString("pt-BR") + ' segundos.</p><button class="cta" onclick="reveal()">Mostrar sequência</button></div>' : ""}
<form id="answer" ${i === 2 ? "hidden" : ""} onsubmit="check();return false">
${q.picks ? shortcutButtons(q) : q.search ? countPicker() : q.size ? spatialAnswer(q) : i === 1 ? boardMarkup() : '<input required id="num" inputmode="numeric" autocomplete="off" maxlength="12" pattern="[0-9]+" placeholder="Sua resposta" aria-label="Sua resposta"><br>'}
${q.tip ? "<details><summary>Ver explicação</summary>" + q.tip + "</details>" : ""}<button class="cta" ${q.picks ? "hidden" : ""} ${q.size || q.search ? "disabled" : ""}>Conferir →</button></form><div id="feedback" aria-live="polite"></div></div></div>`);
  document.body.classList.toggle("quiet", !!db.focus);
  if (s.limit) {
    $("clockbar").classList.add("sprint");
    $("elapsed").previousElementSibling.textContent = "Restam";
    $("lap").parentElement.hidden = true;
    $("exercise").classList.add("racing");
    if (s.pos)
      $("prompt").insertAdjacentHTML(
        "afterend",
        s.results[s.pos - 1].ok
          ? '<b class="change">+1 ponto</b>'
          : '<b class="warn">Anterior · ' + s.qs[s.pos - 1].ans + "</b>",
      );
  }
  if (s.mode === -11 && db.duels?.[s.level]) {
    const mark = db.duels[s.level];
    $("prompt").insertAdjacentHTML(
      "beforebegin",
      `<p>Meta anterior · ${mark.hits}/5 em ${(mark.ms / 1000).toFixed(1)} s</p>`,
    );
  }
  clarifyTask(q);
  prepareDrill(q, s);
  if (i === 1) board();
  if (i !== 2) beginClock(i, s);
  if (q.voice) playCurrent();
}
function reveal() {
  let q = session.qs[session.pos];
  $("memory").hidden = true;
  if (q.chunks) $("prompt").textContent = q.ans.match(/../g).join(" ");
  else if (q.snapshot) $("prompt").innerHTML = numberGrid(q);
  else if (q.size) $("prompt").innerHTML = tiles(q, true);
  else $("prompt").textContent = q.ans.split("").join(" ");
  beginClock(q.i, session, q.duration);
}
function check() {
  let s = session;
  if (s.lock || !clock || clock.paused) return;
  tick();
  if (s.ended || s.lock || !clock || clock.paused || clock.memoryMs) return;
  if (!drillInput(s, s.qs[s.pos], $("num"))) return;
  if ((s.qs[s.pos].search || s.qs[s.pos].picks) && !$("num").value) return;
  if (s.qs[s.pos].size && $("num").value.length !== s.qs[s.pos].ans.length)
    return;
  s.lock = true;
  let q = s.qs[s.pos],
    v =
      q.i === 1 && !q.frames ? String(Number(digits.join(""))) : $("num").value,
    ok = v === q.ans;
  let d = (db.days[day()] ??= { daily: 0, round: 0 });
  if (s.mode === -1 && s.date === day()) {
    if (d.daily < 10) d.daily++;
    if (s.pos === s.qs.length - 1) d.round++;
  }
  const seconds = finishClock() / 1000;
  if (s.ended) return;
  const before = addGrowth(q, ok, s, seconds);
  logMilestones(s, q, ok, seconds, v);
  if (!ok && !s.expired) q.last = v;
  d.attempts = (d.attempts || 0) + 1;
  d.hits = (d.hits || 0) + Number(ok);
  if (
    q.i === 0 &&
    ok &&
    !q.picks &&
    !q.voice &&
    !q.flash &&
    !q.fact &&
    ![-2, -8, -24].includes(s.mode)
  ) {
    logOperation(q, seconds);
    db.activeSpeed ??= [[], [], []];
    let samples = db.activeSpeed[q.level];
    samples.push(seconds);
    if (samples.length > 20) samples.shift();
  }
  if (![-2, -8, -24].includes(s.mode)) {
    db.recent ??= names.map(() => []);
    const log = db.recent[q.i];
    log.push(Number(ok));
    if (log.length > 10) log.shift();
  }
  logPace(q, s, ok, seconds);
  trackResult(s, q, ok, seconds);
  const change = learn(q, ok);
  db.stats[q.i][1]++;
  if (ok) {
    s.score++;
    db.stats[q.i][0]++;
    db.errors = db.errors.filter((x) => x !== q);
  } else if (!db.errors.includes(q)) {
    db.errors.push(q);
  } else {
    db.errors = db.errors.filter((x) => x !== q);
    db.errors.push(q);
  }
  recordTechnique(s, q, ok);
  if (s.mode === -21 && s.pos === s.qs.length - 1) finishStudy(s);
  save();
  cue(ok);
  if (!s.limit && !db.focus) announce(before);
  if (s.limit) {
    s.pos++;
    s.qs.push({ i: 0 });
    return show();
  }
  $("answer").hidden = true;
  if (s.mode === -14)
    $("liveScore").textContent =
      `${s.score} acertos em ${s.count} · +${10 * s.score} XP`;
  if (q.search)
    document
      .querySelectorAll(".search span")
      .forEach((el) =>
        el.classList.toggle(
          "match",
          el.textContent === q.text.match(/\d+/)?.[0],
        ),
      );
  if (q.voice) {
    $("voiceStatus").textContent = q.text;
    $("voiceStatus").nextElementSibling.remove();
  }
  updateRank();
  const shortcut = factorCorrection(q);
  $("feedback").innerHTML =
    `<div class="note"><b style="color:${ok ? "var(--l)" : "#ffba8c"}">${ok ? "Acertou! +10 XP" : s.expired ? "Tempo esgotado." : q.size ? "Revise as posições." : "Sua resposta foi " + displayAnswer(q, v) + ". Tente de novo na revisão."}</b><div class="resultLine">${q.size ? spatialResult(q, v) : "Resposta correta <b>" + (q.topic === "Mercado" || q.cash != null ? "R$ " : "") + displayAnswer(q, q.ans) + "</b>"} · ${seconds.toFixed(1).replace(".", ",")} s</div>${q.snapshot ? numberGrid(q, v) : shortcut ? bridgeView(shortcut.bridge) : ""}${q.why}${!ok ? "<details><summary>Professor · ver passo a passo</summary>" + lessonHelp(q) + "</details>" : ""}${change}</div><button id="next" class="cta" onclick="advance()">${s.mode !== -14 && s.pos + 1 === s.qs.length ? "Ver resultado" : "Próximo"} →</button>`;
  if (q.search) {
    $("next").focus({ preventScroll: true });
    $("next").scrollIntoView({ block: "nearest" });
  } else $("next").focus();
}
function advance() {
  let s = session;
  if (s.mode === -14) {
    s.qs = [{ i: s.skill === -1 ? s.count % 5 : s.skill }];
    return show();
  }
  if (++s.pos < s.qs.length) return show();
  if (s.mode === -5) return diagnosis();
  page(
    `<div class="wrap panel center"><span class="tag" style="color:var(--l)">+${10 * s.score} XP</span><h2>${s.mode === -7 ? (s.unlocked ? "Dia concluído!" : s.score < 4 ? "Tente mais uma vez" : "Prática concluída!") : "Sessão concluída!"}</h2>${s.mode === -7 ? '<button class="ghost" onclick="trail()">Voltar à trilha</button>' : ""}${[-2, -8].includes(s.mode) ? '<button class="ghost" onclick="reviewPage()">Ver próximas revisões</button>' : ""}<p>Você acertou ${s.score} de ${s.qs.length} nesta sessão.</p><h2>${duration(s.activeMs)} de treino ativo</h2><p>Média de ${(s.activeMs / 1000 / s.qs.length).toFixed(1).replace(".", ",")} s por questão</p>${s.focusPair ? factorResult(s) : s.bookFilter != null ? '<button class="ghost" onclick="notebook(session.bookFilter)">Voltar ao caderno</button>' : s.mode === -26 ? '<button class="ghost" onclick="snapshotPage()">Treinar memória →</button>' : s.mode === -21 ? studyResult(s) : s.mode === -24 ? '<button class="ghost" onclick="favoritesPage(1,session.folder)">Meus exercícios →</button>' : s.mode === -25 ? budgetResult(s) : s.mode === -27 ? drillResult(s) : s.mode <= -22 ? challengeResult(s) : ""}${s.mode === -19 ? '<button class="ghost" onclick="adaptivePage()">Ver plano de hoje →</button>' : ""}${s.mode === -11 ? duelResult(s) : ""}${timeGoal()}${db.errors.length ? '<button class="ghost" onclick="start(-2)">Revisar erros</button>' : ""} <button class="cta" onclick="home()">Voltar ao início</button> <button class="ghost" onclick="progress()">Ver progresso</button></div>`,
  );
}
if (navigator.userAgent.includes("SomaAndroid/")) {
  document.body.classList.add("android");
  $("updates").hidden = false;
}
setupDock();
applyVisual();
home();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {
    $("msg").textContent = "O modo offline está indisponível.";
  });
}
