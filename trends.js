// Compare like types and levels. Each point covers five consecutive answers.
function paceGroup(q) {
  if (q.tech && /^2-[5-8]$/.test(q.tech) && q.level === 0 && !q.picks)
    return "pair";
  if (q.fact && /(^|x)[78](x|$)/.test(q.fact)) return "pair";
  if (
    q.i !== 0 ||
    q.voice ||
    q.picks ||
    q.frames ||
    q.fact ||
    !Number.isInteger(q.level)
  )
    return;
  return ["+", "−", "×", "÷"].includes(q.text.split(" ")[1])
    ? "level" + q.level
    : null;
}
function logPace(q, s, ok, seconds) {
  if ([-2, -8, -24].includes(s.mode)) return;
  const group = paceGroup(q);
  if (!group) return;
  db.paces ??= {};
  const list = (db.paces[group] ??= []);
  list.push([day(), Math.round(seconds * 1000), +ok]);
  if (list.length > 60 && list.length % 5 === 0) list.splice(0, 5);
}
function batches(group) {
  const a = db.paces?.[group] || [],
    rows = [];
  for (let i = 0; i + 5 <= a.length; i += 5) {
    const part = a.slice(i, i + 5);
    rows.push({
      date: part[4][0],
      pct: 20 * part.reduce((s, p) => s + p[2], 0),
      ms: part.reduce((s, p) => s + p[1], 0) / 5,
    });
  }
  return rows;
}
function pacePage(group) {
  const groups = ["pair", "level0", "level1", "level2"];
  group ??=
    groups.find((k) => batches(k).length) ||
    groups.find((k) => db.paces?.[k]?.length) ||
    "pair";
  const rows = batches(group),
    next = (db.paces?.[group]?.length || 0) % 5;
  const high = Math.max(1000, ...rows.map((r) => r.ms));
  const action =
    group === "pair"
      ? "startFactors(0)"
      : `series(-20,0,{level:${group.slice(-1)}})`;
  const plot = `<div class="pacePlot">${rows.map(({ ms, pct }, i) => `<button onclick="showBatch('${group}',${i},this)" aria-label="Grupo ${i + 1} · ${pct}%"><span><i style="height:${(ms / high) * 100}%"></i><b style="bottom:${pct}%"></b></span>${i + 1}</button>`).join("")}</div>
 <div class="paceLabels"><span>▮ Tempo médio</span><span>● Acertos</span></div>
 <div id="batchRead" class="note" aria-live="polite"></div>`;
  area(
    "Tempo e precisão",
    `<section class="panel"><label class="choice">Treino<select onchange="pacePage(this.value)">${groups.map((g, j) => `<option value="${g}" ${group === g ? "selected" : ""}>${j ? "Contas · " + levels[j - 1] : "Tabuada · 7 e 8"}</option>`).join("")}</select></label>
 ${rows.length ? plot : "<h2>Seu primeiro ponto</h2><p>Responda a cinco contas para ver seu ritmo.</p>"}
 <p>Próximo grupo · ${next}/5 respostas</p><button class="cta" onclick="${action}">Treinar agora →</button>
 <p>Cada grupo reúne cinco respostas, incluindo erros. Quanto menor a barra, mais rápido você respondeu. Quanto mais alto o ponto, mais acertos.</p>
 <small>Últimos 12 grupos desde a versão 4.8. Revisões e favoritos ficam de fora.</small></section>`,
  );
  if (rows.length)
    showBatch(
      group,
      rows.length - 1,
      document.querySelector(".pacePlot button:last-child"),
    );
}
function showBatch(group, i, b) {
  const rows = batches(group),
    row = rows[i],
    prev = rows[i - 1];
  const sec = (x) => (x / 1000).toFixed(1).replace(".", ",");
  for (const btn of b.parentElement.children)
    btn.setAttribute("aria-pressed", btn === b);
  $("batchRead").innerHTML =
    `<small>Grupo ${i + 1} · ${row.date.split("-").reverse().join("/")}</small><h2>${sec(row.ms)} s · ${row.pct}%</h2>${prev ? `<small>Anterior · ${sec(prev.ms)} s e ${prev.pct}%</small>` : ""}`;
}
function intensity(d, minutes) {
  const n = minutes ? dailyTime(d) / 60000 : db.days[d]?.attempts || 0;
  return n >= 20
    ? 4
    : n >= 10
      ? 3
      : n >= 5
        ? 2
        : n > 0 || (!minutes && dailyTime(d))
          ? 1
          : 0;
}
function heatControls(offset, minutes, dates) {
  const time = dates.reduce((s, d) => s + dailyTime(d), 0);
  const count = dates.reduce((s, d) => s + (db.days[d]?.attempts || 0), 0);
  return `<p>${duration(time)} de prática · ${count} respostas</p>
 <div class="filters pair">${["Respostas", "Minutos"].map((t, j) => `<button aria-pressed="${!!j === minutes}" onclick="calendarPage(${offset},${!!j})">${t}</button>`).join("")}</div>`;
}
