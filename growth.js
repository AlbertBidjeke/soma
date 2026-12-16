const additions = [
  [
    "Calendário de atividade",
    "Seu ritmo nas últimas 12 semanas",
    "calendarPage()",
  ],
  ["Conquistas e medalhas", "Metas pessoais e marcos", "medalsPage()"],
  ["Professor virtual", "Entenda e refaça seus erros", "teacherPage()"],
  ["Flash Anzan", "Some números que aparecem em sequência", "flashPage()"],
  ["Tabuada inteligente", "Reforce as contas mais difíceis", "tablesPage()"],
  ["Índice de evolução", "Compare suas duas últimas séries", "indexPage()"],
  ["Supere sua marca", "Dispute com sua sessão anterior", "duelPage()"],
  ["Matemática financeira", "Compras, juros e investimentos", "moneyPage()"],
  ["Som e vibração", "Personalize os sinais de resposta", "effectsPage()"],
];
function calendarPage(offset = 0, minutes = false) {
  const end = offset * 84,
    dates = Array.from({ length: 84 }, (_, i) => day(end + 83 - i));
  const state = (d) => intensity(d, minutes);
  const first = new Date(dates[0] + "T12:00:00").getDay();
  area(
    "Seu calendário",
    `<section class="panel"><div class="line">
 <button class="ghost" onclick="calendarPage(${offset + 1},${minutes})" aria-label="Período anterior">‹</button>
 <b>${dates[0].split("-").reverse().join("/")} – ${dates[83].split("-").reverse().join("/")}</b>
 <button class="ghost" onclick="calendarPage(${offset - 1},${minutes})" aria-label="Próximo período" ${!offset ? "disabled" : ""}>›</button></div>
 <h2>${dates.filter((d) => state(d)).length} dias ativos</h2>
 ${heatControls(offset, minutes, dates)}<div class="heat"><div>${Array.from({ length: 7 }, (_, i) => `<small>${"DSTQQSS"[(i + first) % 7]}</small>`).join("")}</div>
 ${Array.from(
   { length: 12 },
   (_, w) =>
     `<div>${dates
       .slice(w * 7, w * 7 + 7)
       .map(
         (d) =>
           `<button aria-label="${d}" class="heat${state(d)}" onclick="pickDay('${d}',this)"></button>`,
       )
       .join("")}</div>`,
 ).join("")}</div>
 <small>Colunas de 7 dias. Toque em um dia para ver os detalhes.</small><div class="heatKey">${["0", ">0", "5+", "10+", "20+"].map((label, i) => `<b><i class="heat${i}"></i>${label}</b>`).join("")}</div><small>${minutes ? "Minutos de prática ativa." : "Respostas. A prática livre também marca o dia."}</small><div id="detailDay" class="note"></div></section>`,
  );
  document.querySelector(".heat div:last-child button:last-child").click();
}
function pickDay(d, b) {
  document.querySelector(".heat .selected")?.classList.remove("selected");
  b.classList.add("selected");
  const v = db.days[d];
  $("detailDay").textContent =
    d.split("-").reverse().join("/") +
    " · " +
    duration(dailyTime(d)) +
    " · " +
    (v?.hits || 0) +
    " de " +
    (v?.attempts || 0) +
    " acertos";
}
function badges() {
  const [correct, total] = totals();
  return [
    ["Primeiro passo", total, 1, "resposta"],
    ["Mão firme", db.best?.chain || 0, 10, "acertos seguidos"],
    [
      "Constância",
      Object.values(db.days).filter((v) => v.attempts).length,
      7,
      "dias com respostas",
    ],
    ["Centenário", correct, 100, "acertos"],
    [
      "Versátil",
      db.stats.filter(([a]) => a >= 5).length,
      5,
      "habilidades com 5 acertos",
    ],
    ["Memória longa", db.mastered || 0, 1, "ciclo de revisão concluído"],
    ["Relâmpago", db.flashHits || 0, 10, "somas Flash corretas"],
    [
      "Tabuada na ponta da língua",
      Object.values(db.facts || {}).filter((v) => v.mastery || v.streak >= 3)
        .length,
      10,
      "pares com 3 acertos seguidos",
    ],
    ["Investidor", db.moneyHits || 0, 10, "problemas financeiros resolvidos"],
    ["Explorador", db.path?.length || 0, 90, "dias da trilha"],
  ];
}
function medalsPage() {
  const list = badges();
  area(
    "Conquistas",
    `<h2>${list.filter(([, v, n]) => v >= n).length} de ${list.length} medalhas</h2><div class="awards">${list.map(([title, v, n, goal]) => `<div class="award ${v >= n ? "earned" : ""}"><svg viewBox="0 0 50 60" width="42" fill="currentColor"><path d="M4 3h15l17 32H21ZM46 3H31L14 35h15Z" opacity=".65"/><circle cx="25" cy="37" r="20"/><path fill="#20232b" d="m25 23 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z"/></svg><b>${title}</b><small>${Math.min(v, n)}/${n} · ${goal}</small></div>`).join("")}</div>`,
  );
}
function addGrowth(q, ok, s, seconds) {
  const before = badges().map(([, v, n]) => v >= n);
  if ([-2, -8, -24].includes(s.mode)) return before;
  if (q.flash && ok) db.flashHits = (db.flashHits || 0) + 1;
  if (q.money && ok) db.moneyHits = (db.moneyHits || 0) + 1;
  if (q.fact) {
    db.facts ??= {};
    let f = (db.facts[q.fact] ??= { hits: 0, total: 0, streak: 0, ms: 0 });
    f.total++;
    f.hits += Number(ok);
    f.streak = ok ? f.streak + 1 : 0;
    if (f.streak >= 3) f.mastery = true;
    f.ms = Math.round(1000 * seconds);
  }
  db.trend ??= names.map(() => []);
  const log = db.trend[q.i];
  log.push(Number(ok));
  if (log.length > 20) log.shift();
  return before;
}
function announce(before) {
  if (!before) return;
  const earned = badges().filter(([, v, n], i) => v >= n && !before[i]);
  if (!earned.length) return;
  const el = document.createElement("button");
  el.className = "notice achievement";
  el.setAttribute("role", "status");
  el.textContent = "★ " + earned.map((m) => m[0]).join(" · ");
  el.onclick = () => el.remove();
  document.body.append(el);
  setTimeout(() => el.remove(), 2300);
}
function indexPage() {
  const rows = names.map((name, i) => {
    const a = db.trend?.[i] || [],
      rate = (values) =>
        Math.round((100 * values.reduce((x, y) => x + y, 0)) / values.length);
    return {
      name,
      count: a.length,
      recent: a.length >= 10 ? rate(a.slice(-10)) : null,
      prior: a.length === 20 ? rate(a.slice(0, 10)) : null,
    };
  });
  const average = (field) =>
    rows.every((r) => r[field] != null)
      ? Math.round(rows.reduce((sum, r) => sum + r[field], 0) / rows.length)
      : null;
  const score = average("recent"),
    prev = average("prior");
  const delta = (a, b) =>
    a === null || b === null ? "—" : (a > b ? "+" : "") + (a - b) + " pts";
  const least = rows
    .slice()
    .sort(
      (a, b) =>
        Math.min(10, a.count) - Math.min(10, b.count) || a.recent - b.recent,
    )[0];
  area(
    "Índice de evolução",
    `<section class="panel">
 <span class="tag change">Precisão equilibrada</span><h2>${score === null ? "Coletando respostas" : score + " / 100"}</h2><p>${score === null ? "Complete 10 respostas por habilidade." : prev === null ? "Com 20 por habilidade, aparecerá a comparação." : "Mudança · " + delta(score, prev)}</p>
 ${rows.map((r, i) => `<div class="entry"><b>${r.name}</b><div class="bar"><div style="width:${r.recent ?? 0}%;background:${colors[i]}"></div></div><small>${r.recent === null ? r.count + "/10 respostas" : r.recent + "% · variação " + delta(r.recent, r.prior)}</small></div>`).join("")}
 <p>Média das cinco precisões, com pesos iguais. Comparamos as 10 respostas mais recentes de cada área às 10 anteriores, desde a versão 4.1. Revisões ficam fora. O nível das questões pode variar.</p>
 <button class="ghost" onclick="start(${names.indexOf(least.name)})">Praticar ${least.name}</button></section>`,
  );
}
let audioCtx;
function cue(ok) {
  if (db.buzz) {
    if (navigator.userAgent.includes("SomaHaptics"))
      alert(ok ? "soma:tap" : "soma:miss");
    else navigator.vibrate?.(ok ? 30 : [35, 60, 35]);
  }
  if (!db.audio) return;
  try {
    audioCtx ??= new AudioContext();
    audioCtx.resume().catch(() => {});
    const t = audioCtx.currentTime,
      o = audioCtx.createOscillator(),
      g = audioCtx.createGain();
    o.frequency.value = ok ? 660 : 260;
    o.frequency.setValueAtTime(ok ? 880 : 196, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime((db.volume || 30) / 500, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(t);
    o.stop(t + 0.25);
  } catch {}
}
function effectsPage() {
  const supported =
    navigator.userAgent.includes("SomaHaptics") ||
    (!navigator.userAgent.includes("SomaAndroid") && !!navigator.vibrate);
  area(
    "Som e vibração",
    `<section class="panel">
 <label class="choice">Sons de resposta<input type="checkbox" ${db.audio ? "checked" : ""} onchange="db.audio=this.checked;save();cue(true)"></label>
 <label class="choice">Volume<input type="range" style="width:55%" min="5" max="100" value="${db.volume || 30}" onchange="db.volume=+this.value;save();cue(true)"></label>
 <label class="choice">Vibração<input type="checkbox" ${db.buzz ? "checked" : ""} ${supported ? "" : "disabled"} onchange="db.buzz=this.checked;save();cue(true)"></label>
 <p>${supported ? "Os sinais seguem os ajustes do aparelho." : "Para usar a vibração, instale o APK 4.1 em um celular compatível."}</p><div class="choices"><button class="ghost" onclick="cue(true)">Testar acerto</button><button class="ghost" onclick="cue(false)">Testar erro</button></div></section>`,
  );
}
