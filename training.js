const levels = ["Básico", "Intermediário", "Avançado"];
function difficulty(i) {
  return db.auto ? db.skills[i].level : db.level;
}
function learn(q, ok) {
  if (
    !db.auto ||
    session.mode === -2 ||
    (session.mode <= -5 && ![-14, -19].includes(session.mode))
  )
    return "";
  const skill = db.skills[q.i];
  skill.batch.push(Number(ok));
  if (skill.batch.length < 5) return "";
  const hits = skill.batch.reduce((a, b) => a + b, 0);
  skill.batch = [];
  const delta = hits >= 4 ? 1 : hits <= 2 ? -1 : 0;
  skill.level = Math.max(0, Math.min(2, skill.level + delta));
  return `<p class="change">${hits}/5 em ${names[q.i]} · ${skill.level === q.level ? "Nível mantido" : "Novo nível"} · ${levels[skill.level]}</p>`;
}
function level() {
  return `<select aria-label="Dificuldade" onchange="db.auto=this.value==='auto';if(!db.auto)db.level=Number(this.value);save();home()"><option value="auto" ${db.auto ? "selected" : ""}>Adaptativo</option>${levels.map((x, i) => `<option value="${i}" ${!db.auto && i === db.level ? "selected" : ""}>${x}</option>`).join("")}</select>`;
}
function priorities() {
  return db.stats
    .map(([a, b], i) => ({ i, rate: b ? a / b : -1 }))
    .sort((a, b) => a.rate - b.rate)
    .map((x) => x.i);
}
function dailyPanel(n) {
  const focus = priorities()[0];
  return `<aside><button class="line fixedPlan" onclick="start(-1)"><span>Treino fixo<small>2 questões por habilidade</small></span><b>${n}/10</b> ›</button>
 <div class="line extras"><button class="focus" onclick="start(${db.errors.length ? -2 : focus})">${db.errors.length ? "Revisar erros (" + db.errors.length + ")" : "Praticar " + names[focus]}</button>
 <button class="ghost" onclick="builder()">＋ Montar treino</button></div></aside>`;
}
function builder() {
  const plan = db.plan || {
    list: priorities().slice(0, 2),
    count: 10,
    op: -1,
    kind: -1,
  };
  page(`<div class="wrap">${rememberCatalog() ? '<button class="ghost" onclick="reopenCatalog()">← Treinos</button>' : '<button class="ghost" onclick="home()">← Início</button>'}<div class="panel"><span class="tag change">Treino personalizado</span><h2>Monte sua sessão</h2>
 <p>${db.plan ? "Seu último treino ficou salvo." : "Pré-selecionamos duas habilidades novas ou com menor precisão."} Escolha uma ou mais.</p>
 <form id="plan" onsubmit="runPlan();return false">
 ${names
   .map(
     (
       name,
       i,
     ) => `<div class="choice"><label><input name="skill" type="checkbox" value="${i}" ${plan.list.includes(i) ? "checked" : ""}>${icon(i)}${name}</label>
 ${i < 2 ? `<select aria-label="Foco em ${name}" id="pick${i}">${(i ? ["Misto", "Representação", "Adição", "Subtração", "Cadeia"] : ["Misto", "Adição", "Subtração", "Multiplicação", "Divisão", "Vezes 25"]).map((x, j) => `<option value="${j - 1}" ${j - 1 === (i ? plan.kind : plan.op) ? "selected" : ""}>${x}</option>`).join("")}</select>` : ""}</div>`,
   )
   .join("")}
 <label class="line entry">Exercícios<select id="count">${[5, 10, 15, 20].map((v) => `<option ${v === plan.count ? "selected" : ""}>${v}</option>`).join("")}</select></label>
 <p>${db.auto ? "O nível se ajusta por habilidade." : "Nível fixo · " + levels[db.level]}</p><span id="validation" class="warn" role="alert"></span>
 <button class="cta">Começar sessão →</button></form></div></div>`);
}
function runPlan() {
  const list = new FormData($("plan")).getAll("skill").map(Number);
  if (!list.length) {
    $("validation").textContent = "Escolha pelo menos uma habilidade. ";
    return;
  }
  db.plan = {
    list,
    count: +$("count").value,
    op: +$("pick0").value,
    kind: +$("pick1").value,
  };
  save();
  start(-3);
}
function start(mode) {
  const date = day(),
    daily = db.days[date]?.daily || 0;
  const offset = mode === -1 && daily < 10 ? daily : 0;
  const list =
    mode === -3 ? db.plan.list : mode === -1 ? [0, 1, 2, 3, 4] : [mode];
  const count = mode === -3 ? db.plan.count : mode === -1 ? 10 - offset : 5;
  const qs =
    mode === -2
      ? db.errors.slice(0, 10)
      : Array.from({ length: count }, (_, j) => ({
          i: list[(j + offset) % list.length],
        }));
  session = {
    mode,
    fromCatalog: rememberCatalog(),
    date,
    offset,
    qs,
    pos: 0,
    score: 0,
    activeMs: 0,
  };
  show();
}
function generate(i) {
  const l = difficulty(i),
    plan = session.mode === -3 ? db.plan : null;
  const k = db.stats[i][1];
  const q =
    i === 1
      ? sorobanQuestion(l, plan?.kind >= 0 ? plan.kind : k % 4)
      : question(i, i === 0 && plan?.op >= 0 ? plan.op : k, l);
  return { ...q, level: l };
}

// Each skill retains at most ten unassisted attempts, excluding error reviews.
function personalTip() {
  const tips = [
    "Arredonde um dos números e depois compense a diferença.",
    "Pratique os complementos de 10. Para somar 8, some 10 e retire 2.",
    "Separe os dígitos em pares e reconstrua a sequência.",
    "Anote o que muda de um passo para o próximo.",
    "Antes de calcular, explique com suas palavras o que precisa descobrir.",
  ];
  const ranked = (db.recent || [])
    .map((log, i) => ({
      i,
      total: log.length,
      hits: log.reduce((sum, value) => sum + value, 0),
    }))
    .filter((x) => x.total >= 3)
    .sort((a, b) => a.hits / a.total - b.hits / b.total);
  const low = ranked[0];
  const i = low ? low.i : priorities()[0];
  const advice = low
    ? `Você acertou ${low.hits} de ${low.total} em ${names[i]} nos treinos recentes. ${low.hits === low.total ? "Tente manter a precisão em mais cinco exercícios." : tips[i]}`
    : `Faça uma série de ${names[i]} para começar. ${tips[i]}`;
  return `<button class="personal" onclick="start(${i})"><span class="tag">Sugestão para você</span><span>${advice}</span><b>Praticar →</b></button>`;
}
