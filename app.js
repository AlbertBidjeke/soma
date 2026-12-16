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
  timer,
  session;
try {
  db = JSON.parse(localStorage.getItem("somaV1")) || db;
} catch {}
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
  clearTimeout(timer);
  main.innerHTML = html;
  for (let id of ["inicio", "prog"])
    $(id).classList.toggle("active", id === tab);
  document.querySelector(".xp").textContent = "★ " + totals()[0] * 10 + " XP";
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
function level() {
  return (
    '<select aria-label="Dificuldade" onchange="db.level=+this.value;save()">' +
    ["Básico", "Intermediário", "Avançado"]
      .map(
        (x, i) =>
          "<option " +
          (i === db.level ? "selected" : "") +
          ' value="' +
          i +
          '">' +
          x +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
function home() {
  let n = db.days[day()]?.daily || 0;
  page(
    `<div class="hero">${$("runner").innerHTML}<div class="tag">✦ &nbsp; ${n === 10 ? "Meta concluída" : n ? n + " de 10 concluídos" : "Seu desafio de hoje"}</div><h1>Treino diário</h1><p>10 exercícios para treinar 5 habilidades.</p><button class="cta" onclick="start(-1)">${n === 10 ? "Treinar mais" : n ? "Continuar" : "Começar treino"} <span>→</span></button></div>${stats()}<div class="section line"><h2>Treino livre</h2>${level()}</div><div class="grid">${names.map((x, i) => `<button class="card" style="--accent:${colors[i]}" onclick="start(${i})"><span class="arrow">→</span>${icon(i)}<strong>${x}</strong><small>${labels[i]}</small></button>`).join("")}</div><p style="margin-top:22px"><small>O nível escolhido vale para os dois treinos. Cada acerto soma 10 XP.</small></p>`,
    "inicio",
  );
}
function weekly() {
  const samples = db.speed?.[db.level] || [];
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
<div class="note"><b>Cálculo mental · ${["Básico", "Intermediário", "Avançado"][db.level]}</b><p>Tempo médio dos últimos ${samples.length} acertos no nível atual</p><h2>${avg}</h2></div>
<button class="cta" onclick="start(${weakest.i})">${weakest.rate < 0 ? "Experimentar" : "Reforçar"} ${names[weakest.i]} →</button></div>`;
}
function progress() {
  page(
    `<div class="wrap"><h1>Seu progresso</h1>${stats()}${weekly()}<div class="panel"><h2>Acertos por habilidade</h2>${names
      .map((x, i) => {
        let [a, b] = db.stats[i];
        return `<div class="entry"><div class="line"><b>${x}</b><small>${a} de ${b} acertos</small></div><div class="bar"><div style="background:${colors[i]};width:${b ? (a / b) * 100 : 0}%"></div></div></div>`;
      })
      .join(
        "",
      )}<div class="note">Revisão • ${db.errors.length} pendentes<p>${db.errors.length ? "Refaça até 10 questões por vez. Cada acerto remove uma questão da lista." : "Quando você errar, a questão aparecerá aqui para tentar de novo."}</p>${db.errors.length ? '<button class="cta" onclick="start(-2)">Revisar erros →</button>' : ""}</div></div><p>Uma resposta por dia mantém a sequência. Os dados ficam neste navegador.</p></div>`,
    "prog",
  );
}
function start(mode) {
  let date = day(),
    offset = mode === -1 ? db.days[date]?.daily || 0 : 0;
  if (offset === 10) offset = 0;
  let qs =
    mode === -2
      ? db.errors.slice(0, 10)
      : Array.from({ length: mode === -1 ? 10 - offset : 5 }, (_, j) => {
          let z = j + offset,
            i = mode < 0 ? z % 5 : mode;
          return question(
            i,
            mode < 0
              ? Math.floor(z / 5) +
                  new Date().getDate() +
                  (db.days[date]?.round || 0) * 2
              : j,
            db.level,
          );
        });
  session = { mode, date, offset, qs, pos: 0, score: 0 };
  show();
}
let digits;
function board() {
  let v = digits.join("");
  $("board").innerHTML = digits
    .map(
      (d, j) =>
        `<div class="rod">${[0, 1, 2, 3, 4]
          .map((n) => {
            let active = n ? n <= d % 5 : d >= 5;
            return `<button type="button" aria-pressed="${active}" aria-label="${["Milhar", "Centena", "Dezena", "Unidade"][j]} peça ${n || "superior"}" class="bead ${active ? "on" : ""}" style="top:${n ? 72 + (n - 1) * 27 + (active ? 0 : 37) : active ? 35 : 2}px" onclick="move(${j},${n})"></button>`;
          })
          .join("")}</div>`,
    )
    .join("");
  $("value").textContent = "Valor atual • " + Number(v);
}
function move(j, n) {
  let d = digits[j];
  digits[j] = n
    ? d - (d % 5) + (n <= d % 5 ? n - 1 : n)
    : d >= 5
      ? d - 5
      : d + 5;
  board();
}
function show() {
  let s = session,
    q = s.qs[s.pos],
    i = q.i;
  s.lock = false;
  s.started = performance.now();
  digits = [0, 0, 0, 0];
  page(`<div class="wrap"><div class="line"><button class="ghost" onclick="home()">← Início</button><b>${s.mode === -2 ? "Revisão" : s.mode === -1 ? "Treino diário" : "Treino livre"}</b><small>${s.pos + s.offset + 1} / ${s.qs.length + s.offset}</small></div><div class="bar"><div style="width:${(100 * (s.offset + s.pos)) / (s.offset + s.qs.length)}%"></div></div><div class="panel center"><span class="tag" style="color:${colors[i]}">${names[i]} ${q.topic ? "• " + q.topic : ""}</span>
<h2 class="${q.text.length < 28 ? "task" : ""}" id="prompt">${i === 2 ? "Memorize os dígitos" : q.text}</h2>
${i === 2 ? '<div id="memory"><p>A sequência ficará visível por ' + (q.duration / 1000).toLocaleString("pt-BR") + ' segundos.</p><button class="cta" onclick="reveal()">Mostrar sequência</button></div>' : ""}
<form id="answer" ${i === 2 ? "hidden" : ""} onsubmit="check();return false">
${i === 1 ? `<p>Toque nas peças para aproximá-las da barra central.</p><div class="board" id="board"></div><div id="value"></div><details><summary>Como usar o soroban</summary>Da direita para a esquerda, as colunas indicam unidade, dezena, centena e milhar. Só contam as peças junto à barra. A superior vale 5 e cada inferior vale 1. Para formar 7, toque na superior e na segunda inferior.</details>` : '<input required id="num" inputmode="numeric" autocomplete="off" maxlength="12" pattern="[0-9]+" placeholder="Sua resposta" aria-label="Sua resposta"><br>'}
${q.tip ? "<details><summary>Ver explicação</summary>" + q.tip + "</details>" : ""}<button class="cta">Conferir →</button></form><div id="feedback" aria-live="polite"></div></div></div>`);
  if (i === 1) board();
  else if (i !== 2) $("num").focus();
}
function reveal() {
  let q = session.qs[session.pos];
  $("memory").hidden = true;
  $("prompt").textContent = q.ans.split("").join(" ");
  timer = setTimeout(() => {
    session.started = performance.now();
    $("prompt").textContent = q.text;
    $("answer").hidden = false;
    $("num").focus();
  }, q.duration);
}
function check() {
  let s = session;
  if (s.lock) return;
  s.lock = true;
  let q = s.qs[s.pos],
    v = q.i === 1 ? String(Number(digits.join(""))) : $("num").value,
    ok = v === q.ans;
  let d = (db.days[day()] ??= { daily: 0, round: 0 });
  if (s.mode === -1 && s.date === day()) {
    if (d.daily < 10) d.daily++;
    if (s.pos === s.qs.length - 1) d.round++;
  }
  const seconds = (performance.now() - s.started) / 1000;
  d.attempts = (d.attempts || 0) + 1;
  d.hits = (d.hits || 0) + Number(ok);
  if (q.i === 0 && ok && s.mode !== -2) {
    db.speed ??= [[], [], []];
    let samples = db.speed[db.level];
    samples.push(seconds);
    if (samples.length > 20) samples.shift();
  }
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
  save();
  $("answer").hidden = true;
  document.querySelector(".xp").textContent = "★ " + totals()[0] * 10 + " XP";
  $("feedback").innerHTML =
    `<div class="note"><b style="color:${ok ? "var(--l)" : "#ffba8c"}">${ok ? "Acertou! +10 XP" : "Sua resposta foi " + v + ". Tente de novo na revisão."}</b><p>Resposta correta <b>${q.ans}</b> · ${seconds.toFixed(1).replace(".", ",")} s</p>${q.why}</div><button id="next" class="cta" onclick="advance()">${s.pos + 1 === s.qs.length ? "Ver resultado" : "Próximo"} →</button>`;
  $("next").focus();
}
function advance() {
  let s = session;
  if (++s.pos < s.qs.length) return show();
  page(
    `<div class="wrap panel center"><span class="tag" style="color:var(--l)">+${10 * s.score} XP</span><h2>Sessão concluída!</h2><p>Você acertou ${s.score} de ${s.qs.length} nesta sessão.</p><button class="cta" onclick="home()">Voltar ao início</button> <button class="ghost" onclick="progress()">Ver progresso</button></div>`,
  );
}
home();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {
    $("msg").textContent = "O modo offline está indisponível.";
  });
}
