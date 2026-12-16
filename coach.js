// Recent attempts are local. A corrected answer in review does not erase the original signal.
function validTechnique(key) {
  if (typeof key !== "string" || !/^(0|[1-9]\d?)-\d$/.test(key)) return false;
  const [id, part] = key.split("-").map(Number);
  return !!topics[id]?.[4][part];
}
function skillName(key) {
  const [id, part] = key.split("-").map(Number);
  return topics[id][0] + " · " + topics[id][4][part][0];
}
function recordTechnique(s, q, ok) {
  if (!q.tech || [-2, -8, -24].includes(s.mode)) return;
  db.techLog ??= {};
  const row = (db.techLog[q.tech] ??= []);
  row.push(Number(ok));
  if (row.length > 10) row.shift();
  if (s.mode === -23 && s.pos === 4) {
    db.logic ??= [];
    db.logic[s.logicStage] = Math.max(db.logic[s.logicStage] || 0, s.score);
  }
}
function suggestions() {
  const results = [];
  for (const [id, t] of topics.entries())
    for (const [part] of t[4].entries()) {
      const key = studyKey(id, part),
        past = db.studied?.[key],
        row = db.techLog?.[key] || [];
      const total = row.length || (past ? 5 : 0);
      const hits = row.length
        ? row.reduce((a, b) => a + b, 0)
        : past?.score || 0;
      const due = past && past.due <= day();
      const skill = t[3],
        general = db.recent?.[skill] || [];
      const entry = { key, id, part, hits, total };
      if (total >= 3 && hits / total < 0.8) {
        results.push({
          ...entry,
          priority: 6 - hits / total,
          tag: "Reforçar",
          why: `Você acertou ${hits} de ${total} tentativas. Refaça os passos antes de buscar mais velocidade.`,
        });
      } else if (due) {
        results.push({
          ...entry,
          priority: 4,
          tag: "Revisar hoje",
          why: `Revisão marcada para ${past.due.split("-").reverse().join("/")}. Tente resolver de memória antes de abrir o exemplo.`,
        });
      } else if (total && hits < total && total < 3) {
        results.push({
          ...entry,
          priority: 3,
          tag: "Explorar o erro",
          why: `Você acertou ${hits} de ${total} nesta técnica. Faça uma série para conferir se a dificuldade persiste.`,
        });
      } else if (total === 0) {
        const attempts = general.length,
          errors = general.filter((n) => !n).length;
        results.push({
          ...entry,
          priority: 1 + (attempts >= 4 ? errors / attempts : 0),
          tag: "Próxima técnica",
          why:
            attempts >= 4 && errors
              ? `Você errou ${errors} de ${attempts} em ${names[skill]}. Experimente esta técnica da mesma área.`
              : "Experimente esta técnica em uma série de cinco. Os próximos exercícios vão orientar a recomendação.",
        });
      } else {
        results.push({
          ...entry,
          priority: 0.5,
          tag: "Ganhar ritmo",
          why: `Você acertou ${hits} de ${total}. Repita no mesmo nível e compare o tempo dos acertos sem perder precisão.`,
        });
      }
    }
  return results.sort((a, b) => b.priority - a.priority || b.total - a.total);
}
function coachCard() {
  const top = suggestions()[0];
  return `<button class="coachCard" onclick="coachPage()"><span>${mark("teacher")}</span><div><small>Professor · ${top.tag}</small><b>${skillName(top.key)}</b></div>›</button>`;
}
function coachPage() {
  const picks = suggestions(),
    top = picks[0];
  const other = picks.filter((x) => x.id !== top.id);
  const second = other[0],
    third = other.find((x) => x.id !== second.id);
  studyScreen(
    "Professor adaptativo",
    `<section class="recommend"><span class="tag">${top.tag}</span><h2>${skillName(top.key)}</h2>
 ${top.total ? `<div class="bar"><div style="width:${(100 * top.hits) / top.total}%"></div></div>` : ""}
 <p>${top.why}</p><button class="cta" onclick="studyLesson(${top.id},${top.part})">Ver explicação →</button>
 <button class="ghost" onclick="practiceTechnique(${top.id},${top.part},${db.studied?.[top.key]?.level ?? difficulty(topics[top.id][3])})">Praticar agora</button></section>
 <h2>Outras sugestões</h2><div class="options">${[second, third].map((x) => `<button onclick="studyLesson(${x.id},${x.part})"><div>${skillName(x.key)}<small>${x.tag}${x.total ? " · " + x.hits + "/" + x.total + " acertos" : ""}</small></div>›</button>`).join("")}</div>
 <details><summary>Por que esta sugestão?</summary>Usamos até dez tentativas por técnica, sem revisões de erros. Quando faltam tentativas, usamos a série anterior ou a precisão da habilidade para sugerir algo novo. Priorizamos menos de 80% de acertos após três tentativas, depois revisões agendadas e erros recentes. A análise funciona no aparelho.</details>`,
  );
}
function practiceStrip() {
  return `<div class="practiceStrip">${[
    ["target", "Escolher atalho", "shortcutsPage"],
    ["catalog", "Cartões", "powersPage"],
    ["chart", "Escada lógica", "logicPage"],
  ]
    .map(
      ([ico, label, fn], i) =>
        `<button onclick="${fn}()" style="--tint:${colors[[2, 0, 1][i]]}">${mark(ico)}${label}</button>`,
    )
    .join("")}</div>`;
}
