function logOperation(q, seconds) {
  const match = q.text.match(/^\d+ ([+−×÷]) \d+$/);
  if (!match) return;
  db.operations ??= levels.map(() => signs.map(() => []));
  const row = db.operations[q.level][signs.indexOf(match[1])];
  row.push(seconds);
  if (row.length > 20) row.shift();
}
function speedPage(l = difficulty(0)) {
  const rows = (db.operations?.[l] || signs.map(() => [])).map((a, j) => ({
    j,
    n: a.length,
    mean: a.length ? a.reduce((sum, x) => sum + x, 0) / a.length : 0,
  }));
  const longest = Math.max(0.01, ...rows.map((x) => x.mean)),
    slow =
      rows.filter((x) => x.n >= 3).length >= 2 &&
      rows.find(
        (x) =>
          x.mean === longest &&
          x.n >= 3 &&
          rows.some((other) => other.n >= 3 && other.mean < x.mean),
      );
  const ops = ["Adição", "Subtração", "Multiplicação", "Divisão"];
  area(
    "Velocidade por operação",
    `<section class="panel"><label class="choice">Nível<select onchange="speedPage(+this.value)">${levels.map((v, i) => `<option value="${i}" ${l === i ? "selected" : ""}>${v}</option>`).join("")}</select></label>
 <p>Tempo ativo médio por acerto. Barras menores indicam mais rapidez.</p>
 ${rows.map(({ j, n, mean }) => `<div class="entry"><div class="line"><b>${signs[j]}　${ops[j]}</b><strong>${n ? mean.toFixed(1).replace(".", ",") + " s" : "—"}</strong></div><div class="bar"><div style="width:${(100 * mean) / longest}%;background:${colors[j]}"></div></div><small>${n} ${n === 1 ? "acerto" : "acertos"}</small></div>`).join("")}
 <p>Últimos 20 acertos por operação e nível desde a versão 4.2. Exclui revisões, áudio, tabuada e flash.</p>
 ${slow ? `<p>Você levou mais tempo em ${ops[slow.j].toLowerCase()}. Treine essa operação no seu ritmo.</p><button class="cta" onclick="series(-20,0,{level:${l},op:${slow.j}})">Praticar ${ops[slow.j]} →</button>` : `<button class="cta" onclick="series(-20,0,{level:${l}})">Treinar as quatro operações →</button>`}</section>`,
  );
}
const ranks = ["Iniciante", "Aprendiz", "Praticante", "Especialista", "Mestre"];
function rankPage() {
  const xp = totals()[0] * 10,
    lvl = Math.floor(xp / 100) + 1,
    r = Math.min(4, Math.floor((lvl - 1) / 5));
  area(
    "Níveis e patentes",
    `<section class="panel"><span class="tag change">★ ${xp} XP · Nível ${lvl}</span><h2 class="bigscore">${ranks[r]}</h2>
 <div class="bar"><div style="width:${xp % 100}%"></div></div><p>Faltam ${100 - (xp % 100)} XP para o nível ${lvl + 1}.</p>
 ${ranks.map((name, i) => `<div class="line skilltime"><b style="color:${colors[i]}">${i <= r ? "✓ " : ""}${name}</b><small>Nv. ${i * 5 + 1} · ${500 * i} XP</small></div>`).join("")}
 <p>Cada acerto vale 10 XP, inclusive os anteriores. Sua patente indica prática acumulada. A dificuldade continua a depender da precisão por habilidade.</p>
 <button class="cta" onclick="adaptivePage()">Ver plano de hoje →</button></section>`,
  );
}
// Keep today's distribution fixed once started so a resumed session is predictable.
function todayPlan() {
  if (db.adaptive?.date === day()) return db.adaptive;
  const rows = db.stats
    .map(([hits, total], i) => {
      const a = db.recent?.[i] || [];
      const n = a.length || total,
        h = a.length ? a.reduce((sum, x) => sum + x, 0) : hits;
      return { i, n, h, priority: (n - h + 1) / (n + 2) };
    })
    .sort((a, b) => b.priority - a.priority || a.n - b.n);
  const [first, second, ...others] = rows.map((x) => x.i);
  const list = rows.every((x) => !x.n)
    ? [0, 1, 2, 3, 4, 0, 1, 2, 3, 4]
    : [
        first,
        second,
        others[0],
        first,
        others[1],
        second,
        first,
        others[2],
        second,
        first,
      ];
  return { date: day(), list, done: 0, hits: 0 };
}
function planLink() {
  const plan = todayPlan();
  return `<button class="todayPlan" onclick="adaptivePage()"><span>Plano adaptativo <small>${plan.done === 10 ? "Concluído" : !totals()[1] ? "Primeira avaliação" : "Foco em " + names[plan.list[0]]}</small></span><b>${plan.done}/10　›</b></button>`;
}
function adaptivePage() {
  const p = todayPlan(),
    first = p.list[0];
  area(
    "Plano adaptativo",
    `<section class="panel"><div class="line"><span class="tag change">Hoje · ${p.done}/10</span><b>${p.hits} acertos</b></div>
 <div class="bar"><div style="width:${10 * p.done}%"></div></div>
 <h2>${p.done === 10 ? "Plano concluído!" : p.list[0] === p.list[3] ? "Foco em " + names[first] : "Conheça as cinco habilidades"}</h2>
 <p>${p.list[0] === p.list[3] ? "Mais questões nas áreas com maior proporção de erros ou pouca prática. Usamos até 10 respostas recentes por habilidade e o histórico quando faltam dados." : "Duas questões por habilidade para formar sua primeira referência."}</p>
 ${[...new Set(p.list)].map((i) => `<div class="line skilltime"><span><em style="background:${colors[i]}"></em>${names[i]}</span><b>${p.list.slice(0, p.done).filter((k) => k === i).length}/${p.list.filter((k) => k === i).length}</b></div>`).join("")}
 <p>O plano é separado do treino diário fixo. A seleção fica salva ao começar e muda no dia seguinte.</p>
 ${p.done < 10 ? `<button class="cta" onclick="startAdaptive()">${p.done ? "Continuar" : "Começar"} plano →</button>` : '<button class="cta" onclick="progress()">Ver progresso →</button>'}</section>`,
    "home",
  );
}
function startAdaptive() {
  const p = (db.adaptive = todayPlan());
  if (p.done === 10) return adaptivePage();
  save();
  special(
    -19,
    p.list.slice(p.done).map((i) => ({ i })),
    { offset: p.done },
  );
}
