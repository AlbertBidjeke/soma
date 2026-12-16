const specials = {
  [-26]: "Memória visual",
  [-24]: "Favoritos",
  [-25]: "Orçamento",
  [-4]: "Ábaco mental",
  [-5]: "Diagnóstico",
  [-6]: "Contra o relógio",
  [-7]: "Trilha",
  [-8]: "Revisão espaçada",
  [-9]: "Flash Anzan",
  [-10]: "Tabuada",
  [-11]: "Minha marca",
  [-12]: "Finanças",
  [-13]: "Áudio",
  [-14]: "Infinito",
  [-15]: "Compras",
  [-16]: "Memória espacial",
  [-17]: "Estimativa",
  [-18]: "Concentração",
  [-19]: "Plano de hoje",
  [-20]: "Operações",
  [-21]: "Prática",
  [-22]: "Atalhos",
  [-23]: "Lógica",
};
const stages = [
  "Primeiros passos",
  "Decomposição",
  "Imagens mentais",
  "Cálculo e padrões",
  "Ritmo e memória",
  "Problemas em etapas",
  "Precisão",
  "Agilidade",
  "Desafio final",
];
const coaching = [
  "Leia a pergunta inteira e estime um resultado antes de calcular.",
  "Divida números em dezenas e unidades. Para 28 + 15, some 10 e depois 5.",
  "Visualize as quantidades em grupos de cinco e dez.",
  "Procure o que se repete e teste sua regra no exemplo anterior.",
  "Nos números longos, use blocos de dois dígitos. Repita na mesma ordem.",
  "Resolva uma parte por vez e confira cada resultado intermediário.",
  "Antes de responder, confira a conta pela operação inversa quando possível.",
  "Procure atalhos já conhecidos. Priorize a precisão mesmo quando cronometrar.",
  "Explique a estratégia que você usou antes de ver a correção.",
];
const intervals = [1, 3, 7, 14];
function due() {
  return (db.deck || [])
    .filter((c) => c.due <= day())
    .sort((a, b) => a.due.localeCompare(b.due));
}
function practiceMenu() {
  const count = db.path?.length || 0;
  return `<button class="route" onclick="trail()"><span class="tag">Trilha de 90 dias</span><strong>${count === 90 ? "Concluída" : "Dia " + (count + 1) + " · " + stages[Math.floor(count / 10)]}　→</strong><div class="bar"><div style="width:${(100 * count) / 90}%"></div></div></button>`;
}
// Remember where the user entered a detail screen, including any catalog filter.
let originPage = "home",
  savedCatalog = null;
function reopenCatalog() {
  const saved = savedCatalog;
  hub();
  if (saved) {
    $("find").value = saved.text;
    filterModes(saved.group);
    window.scrollTo(0, saved.scroll);
  }
}
function area(title, body, back = "hub") {
  if ($("preferences")) originPage = "settingsPage";
  else if ($("catalog")) {
    savedCatalog = {
      text: $("find").value,
      group: [...document.querySelectorAll(".filters button")].findIndex(
        (b) => b.getAttribute("aria-pressed") === "true",
      ),
      scroll: window.scrollY,
    };
    originPage = "reopenCatalog";
  } else if (main.querySelector(".hero")) originPage = "home";
  else if (main.querySelector(".reportTitle")) originPage = "progress";
  if (title === "Explorar treinos") back = "home";
  else if (["hub", "home", "progress"].includes(back)) back = originPage;

  page(
    `<div class="wrap"><div class="line"><button class="ghost" onclick="${back}()">← Voltar</button><span class="tag change">Soma 4.8.1</span></div><h1 class="area-title">${title}</h1>${body}</div>`,
    title === "Aparência"
      ? "treinos"
      : [
            "Níveis e patentes",
            "Mapa de domínio",
            "Conquistas",
            "Evolução mensal",
            "Velocidade por operação",
            "Recordes pessoais",
            "Calendário de atividade",
            "Seu calendário",
            "Caderno de erros",
            "Tempo e precisão",
          ].includes(title)
        ? "prog"
        : "treinos",
  );
}
function hub() {
  const items = [
    ["Recordes pessoais", "Veja suas melhores marcas", "records()"],
    ["Contra o relógio", "30, 60 ou 120 segundos", "racePage()"],
    ["Revisão espaçada", due().length + " para hoje", "reviewPage()"],
    ["Ábaco mental", "Some sem tocar nas peças", "mentalPage()"],
    [
      "Modo foco",
      db.focus
        ? "Ligado · toque para desligar"
        : "Desligado · toque para ligar",
      "db.focus=!db.focus;save();hub()",
    ],
    ["Evolução mensal", "Precisão e tempo por dia", "monthPage()"],
    ["Diagnóstico", "Descubra o que reforçar", "diagnosis()"],
    ["Backup", "Guardar ou restaurar seus dados", "backupPage()"],
    ["Lembretes", "Escolha os dias e o horário", "reminderPage()"],
    [
      "Trilha de 90 dias",
      (db.path?.length || 0) + " etapas concluídas",
      "trail()",
    ],
    ...additions,
    ...mobileModes,
    ["Aparência", "Cor, tamanho dos números e ilustrações", "visualPage()"],
    ["Mapa de domínio", "Precisão nas cinco habilidades", "masteryPage()", 38],
    [
      "Atalhos avançados",
      "Linhas japonesas, Trachtenberg e quadrados",
      "studyLesson(8)",
      40,
    ],
    ...newActivities,
    [
      "Pastas de favoritos",
      "Organize os exercícios salvos",
      "favoritesPage(1)",
      56,
    ],
    ["Ábaco animado", "Veja os movimentos das peças", "beadLab()", 57],
    [
      "Intensidade de estudo",
      "Calendário por minutos e respostas",
      "calendarPage(0,true)",
      58,
    ],
    ["Caderno de erros", "Compare respostas e refaça", "notebook()", 60],
    [
      "Memória visual",
      "Memorize os dígitos em uma grade",
      "snapshotPage()",
      61,
    ],
    [
      "Personalizar atalhos",
      "Escolha os treinos do início",
      "customizePage()",
      62,
    ],
    ["Tempo e precisão", "Compare velocidade e acertos", "pacePage()", 63],
    [
      "Multiplicar por 7 e 8",
      "Quatro técnicas e treino misto",
      "factorPage()",
      64,
    ],
    ["Favoritos", "Técnicas e exercícios salvos", "favoritesPage()", 49],
    ["Aulas animadas", "Veja as contas passo a passo", "animatedLesson()", 50],
    ["Mapa de técnicas", "Evolução nas 56 técnicas", "techMap()", 51],
    ["Simulador financeiro", "Casa, viagem e evento", "budgetPage()", 52],
    ["Contas em blocos", "Veja as quatro operações", "blockPage()", 54],
    ["Plano de hoje", "Progresso diário e próximo exercício", "home()", 55],
  ];
  area("Explorar treinos", catalog(items), "home");
}
function special(mode, qs, extra = {}) {
  session = {
    mode,
    qs,
    date: day(),
    offset: 0,
    pos: 0,
    score: 0,
    activeMs: 0,
    results: [],
    ...extra,
  };
  show();
}
function records() {
  const r = db.best || {};
  area(
    "Recordes pessoais",
    `<section class="panel"><h2>Sequência de acertos</h2><strong class="bigscore">${r.chain || 0}</strong><p>Atual · ${r.current || 0} respostas seguidas</p>
 <h2>Melhor dia</h2><p>${Math.max(0, ...Object.values(db.days).map((d) => d.hits || 0))} acertos em um dia</p>
 <h2>Contra o relógio</h2>${levels.map((l, i) => `<div class="entry"><b>${l}</b><p>${[30, 60, 120].map((n) => n + " s · " + (r[i + "-" + n] ?? "—")).join("　")}</p></div>`).join("")}
 <button class="cta" onclick="racePage()">Tentar recorde →</button><p>Contamos acertos consecutivos desde a versão 4.0. Revisões ficam fora da sequência.</p></section>`,
  );
}
function racePage() {
  area(
    "Contra o relógio",
    `<section class="panel"><h2>Quantas contas você resolve?</h2><p>Cada acerto soma um ponto. A próxima conta aparece imediatamente. Só o tempo ativo conta. Ao pausar, a conta fica oculta.</p>
 <label class="line">Nível <select id="racelevel">${levels.map((v, i) => `<option value="${i}" ${difficulty(0) === i ? "selected" : ""}>${v}</option>`).join("")}</select></label>
 <div class="choices">${[30, 60, 120].map((n) => `<button class="cta" onclick="race(${n},+$('racelevel').value)">${n} s</button>`).join("")}</div></section>`,
  );
}
function race(n, l) {
  special(-6, [{ i: 0 }], { limit: n * 1000, level: l });
}
function finishRace() {
  const s = session;
  if (s.ended) return;
  s.ended = true;
  finishClock();
  db.best ??= {};
  const key = s.level + "-" + s.limit / 1000,
    previous = db.best[key] || 0;
  db.best[key] = Math.max(previous, s.score);
  save();
  area(
    "Tempo esgotado",
    `<div class="panel center"><span class="tag change">${s.score > previous ? "Novo recorde" : "Resultado"} · ${s.limit / 1000} s</span><h2>${s.score} de ${s.results.length} acertos</h2><p>${levels[s.level]} · melhor marca de ${db.best[key]} acertos</p><button class="cta" onclick="racePage()">Tentar de novo</button>
 ${db.errors.length ? '<p><button class="ghost" onclick="start(-2)">Revisar erros</button></p>' : ""}</div>`,
  );
}
function mentalPage() {
  area(
    "Ábaco mental",
    `<section class="panel"><h2>Visualize as peças</h2><p>Imagine o soroban. Cada haste mostra um dígito. A peça de cima junto à barra vale 5 e cada peça de baixo junto à barra vale 1.</p>
 ${beads(27)}<p>Aqui temos 27. Guarde a primeira imagem, some cada nova imagem à anterior e digite o total quando as peças sumirem.</p>
 <label class="line">Tempo por imagem<select id="pace"><option value="3000">3 s</option><option value="2000">2 s</option><option value="1000">1 s</option></select></label>
 <p>${levels[difficulty(1)]} · ${difficulty(1) + 2} imagens por rodada</p>
 <button class="cta" onclick="special(-4,Array.from({length:5},()=>({i:1})),{pace:+$('pace').value})">Praticar →</button></section>`,
  );
}
function beads(number) {
  return `<span class="mental" role="img" aria-label="${number}">${String(
    number,
  )
    .padStart(2, "0")
    .split("")
    .map(
      (d) =>
        `<span class="stick">${[0, 1, 2, 3, 4]
          .map((n) => {
            const on = n ? n <= d % 5 : d >= 5;
            return `<i class="stone ${on ? "lit" : ""}" style="top:${n ? 58 + (n - 1) * 19 + (on ? 0 : 22) : on ? 28 : 2}px"></i>`;
          })
          .join("")}</span>`,
    )
    .join("")}</span>`;
}
function mentalQuestion(l, pace) {
  const frames = Array.from({ length: l + 2 }, () => rand(1, [9, 39, 99][l]));
  const ans = String(frames.reduce((a, b) => a + b));
  return {
    i: 1,
    frames,
    pace,
    ans,
    duration: pace * frames.length,
    text: "Qual é a soma?",
    why: frames.join(" + ") + " = " + ans,
    level: l,
    topic: "Anzan",
  };
}
function frameAt(q, ms) {
  const n = Math.min(q.frames.length - 1, Math.floor(ms / q.pace));
  const prompt = $("prompt");
  if (prompt.dataset.frame !== String(n)) {
    prompt.dataset.frame = n;
    prompt.innerHTML =
      (q.flash
        ? `<span class="flashnumber">${q.frames[n]}</span>`
        : beads(q.frames[n])) +
      `<small class="tag">${n + 1} / ${q.frames.length}</small>`;
  }
}
function reviewPage() {
  const cards = due(),
    next = (db.deck || []).map((x) => x.due).sort()[0];
  area(
    "Revisão espaçada",
    `<section class="panel"><h2>${cards.length} para hoje</h2><p>Corrija seus erros e volte depois de 1, 3, 7 e 14 dias. Se errar novamente, a questão volta para a lista de erros.</p>
 ${cards.length ? '<button class="cta" onclick="special(-8,due().slice(0,10))">Revisar agora →</button>' : next ? "Próxima revisão em " + next.split("-").reverse().join("/") : "Nenhuma questão agendada."}
 <p>${db.deck?.length || 0} em acompanhamento · ${db.mastered || 0} concluídas</p>
 ${db.errors.length ? `<button class="ghost" onclick="start(-2)">Corrigir erros (${db.errors.length})</button>` : ""}</section>`,
  );
}
function trackResult(s, q, ok, seconds) {
  if (s.mode === -24) return;
  const review = s.mode === -2 || s.mode === -8;
  if (review) {
    db.deck ??= [];
    db.deck = db.deck.filter((x) => x !== q);
    const step = s.mode === -8 ? q.step + 1 : 0;
    if (ok) {
      if (step < intervals.length)
        db.deck.push({ ...q, step, due: day(-intervals[step]) });
      else db.mastered = (db.mastered || 0) + 1;
    }
    return;
  }
  const r = (db.best ??= {});
  r.current = ok ? (r.current || 0) + 1 : 0;
  r.chain = Math.max(r.chain || 0, r.current);
  s.results ??= [];
  if (s.mode === -14) s.count++;
  else s.results.push({ i: q.i, ok, seconds });
  if (
    s.mode === -19 &&
    s.date === db.adaptive?.date &&
    db.adaptive.done === s.offset + s.pos
  ) {
    db.adaptive.done++;
    db.adaptive.hits += Number(ok);
  }
  if (s.mode === -5 && s.pos === s.qs.length - 1) {
    db.assessment = {
      date: day(),
      rows: names.map((_, i) => {
        const rows = s.results.filter((x) => x.i === i);
        return {
          hits: rows.filter((x) => x.ok).length,
          seconds: rows.reduce((a, b) => a + b.seconds, 0) / rows.length,
        };
      }),
    };
  }
  if (s.mode === -7 && s.pos === s.qs.length - 1 && s.score + Number(ok) >= 4) {
    db.path ??= [];
    if (s.stage === db.path.length && db.path[db.path.length - 1] !== day()) {
      db.path.push(day());
      s.unlocked = true;
    }
  }
}
function diagnosis() {
  const a = db.assessment;
  const priority = a
    ? a.rows
        .map((row, i) => ({ ...row, i }))
        .sort(
          (x, y) =>
            x.hits - y.hits ||
            priorities().indexOf(x.i) - priorities().indexOf(y.i),
        )[0]
    : null;
  area(
    "Diagnóstico",
    `<section class="panel"><h2>15 questões · 5 habilidades</h2><p>Uma amostra de cada nível por habilidade. A sugestão prioriza menos acertos e usa o histórico para desempatar. Este teste não altera seus níveis adaptativos.</p>
 ${
   a
     ? `<b>${a.date.split("-").reverse().join("/")}</b>${a.rows.map((x, i) => `<div class="line skilltime"><span>${names[i]}</span><b>${x.hits}/3 · ${x.seconds.toFixed(1)} s</b></div>`).join("")}
 <p>${priority.hits === 3 ? "Você acertou tudo. Mantenha a prática." : "Priorize " + names[priority.i] + ". " + ["Decomponha as contas.", "Revise os complementos de dez.", "Agrupe os dígitos em pares.", "Compare as diferenças entre termos.", "Use as explicações antes de calcular."][priority.i]}</p><button class="ghost" onclick="start(${priority.i})">Treinar ${names[priority.i]}</button><br>`
     : ""
 }
 <button class="cta" onclick="special(-5,Array.from({length:15},(_,j)=>({i:j%5})))">${a ? "Refazer" : "Começar"} diagnóstico</button></section>`,
  );
}
function trail(unit = Math.min(8, Math.floor((db.path?.length || 0) / 10))) {
  const count = db.path?.length || 0,
    doneToday = count && db.path[count - 1] === day();
  const next = Math.min(count, 89),
    skill = next % 5;
  area(
    "Trilha de 90 dias",
    `<div class="panel"><div class="line"><button class="ghost" aria-label="Unidade anterior" onclick="trail(${unit - 1})" ${unit ? "" : "disabled"}>‹</button><b>Unidade ${unit + 1} de 9</b><button class="ghost" aria-label="Próxima unidade" onclick="trail(${unit + 1})" ${unit === 8 ? "disabled" : ""}>›</button></div>
 <h2>${stages[unit]}</h2><p class="change">${levels[Math.floor(unit / 3)]} · ${coaching[unit]}</p><p>${count} de 90 etapas · 4 acertos em 5 para avançar. Uma nova etapa por dia, sem perder o progresso se faltar.</p>
 <div class="path">${Array.from({ length: 10 }, (_, i) => {
   const j = unit * 10 + i;
   return `<button class="${j < count ? "won" : j === count ? "current" : ""}" ${j > count || (j === count && doneToday) ? "disabled" : ""} onclick="lesson(${j})" aria-label="Dia ${j + 1}, ${names[j % 5]}">${j < count ? "✓ " : ""}${j + 1}</button>`;
 }).join("")}</div>
 <p>${count === 90 ? "Trilha concluída! Repita qualquer etapa para praticar." : doneToday ? "Etapa de hoje concluída. Volte amanhã ou repita um dia anterior." : "Dia " + (next + 1) + " · " + (next % 10 === 9 ? "Desafio misto" : names[skill])}</p>
 ${count < 90 && !doneToday ? `<button class="cta" onclick="lesson(${next})">Começar dia ${next + 1} →</button>` : ""}</div>`,
  );
}
function lesson(stage) {
  const i = stage % 5,
    cycle = Math.floor(stage / 10);
  if (stage > (db.path?.length || 0) || stage >= 90) return;
  const list =
    stage % 10 === 9 ? [0, 1, 2, 3, 4] : [i, i, (i + cycle + 1) % 5, i, i];
  special(
    -7,
    list.map((i) => ({ i })),
    { stage },
  );
}
function specialQuestion(s, i) {
  if (s.mode === -26) return snapshotQuestion(s);
  if (s.mode === -22) return shortcutQuestion(s);
  if (s.mode === -21 || s.mode === -23) return studyQuestion(s);
  if (s.mode === -20)
    return { ...question(0, s.op ?? s.pos % 4, s.level), level: s.level };
  if (s.mode <= -13) return mobileQuestion(s, i);
  const level =
    s.mode === -5
      ? Math.floor(s.pos / 5)
      : s.mode === -7
        ? Math.floor(s.stage / 30)
        : s.level;
  if (s.mode === -9) return flashQuestion(s);
  if (s.mode === -10) return tableQuestion(s);
  if (s.mode === -12) return finance(s.pos, s.level);
  if (s.mode === -4) return mentalQuestion(difficulty(1), s.pace);
  const k =
    s.mode === -5
      ? Math.floor(s.pos / 5)
      : s.pos + (s.stage || 0) + Math.floor((s.stage || 0) / 5);
  return {
    ...(i === 1 ? sorobanQuestion(level, k % 4) : question(i, k, level)),
    level,
  };
}
