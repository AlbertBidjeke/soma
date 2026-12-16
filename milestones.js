const slipLabels = [
  "Soma · faltou levar uma dezena",
  "Subtração · confira o empréstimo",
  "Multiplicação · um grupo a mais ou a menos",
  "Operação trocada",
];
const arithmeticPattern = /^(\d{1,6}) ([+−×÷]) (\d{1,6})$/;
function dailyMission() {
  if (db.mission?.date === day()) return db.mission;
  const index = Math.floor(Date.parse(day()) / 86400000);
  const hits = db.bySign || [0, 0, 0, 0],
    weak = hits.indexOf(Math.min(...hits));
  const op = [4, weak, (index + weak + 1) % 4][index % 3];
  db.mission = { date: day(), op };
  save();
  return db.mission;
}
function missionText() {
  const { op } = dailyMission();
  return (
    "Acerte pelo menos 5 de 6 em " +
    (op === 4
      ? "×7 e ×8"
      : ["adição", "subtração", "multiplicação", "divisão"][op]) +
    ". O bônus vale uma vez por dia."
  );
}
function logMilestones(s, q, ok, seconds, v) {
  if (s.drill === 82) {
    if (!ok) s.lives--;
    if (s.lives) s.qs.push(drillQuestion(82, 0, s.pos + 1));
    db.survival = Math.max(db.survival || 0, s.score + Number(ok));
  }
  if (
    s.drill === 81 &&
    s.pos === 5 &&
    s.score + Number(ok) >= 5 &&
    s.date === day() &&
    !db.bonus?.includes(day())
  ) {
    (db.bonus ??= []).push(day());
    s.reward = true;
  }
  const m = q.i === 0 && !q.picks && q.text.match(arithmeticPattern);
  if (!m || s.expired) return;
  const a = +m[1],
    b = +m[3],
    op = signs.indexOf(m[2]),
    diff = Number(v) - Number(q.ans);
  if (ok && s.drill !== 66) {
    db.slow = (db.slow || []).filter((item) => item.text !== q.text);
    if (seconds > 5) {
      db.slow.push({
        i: 0,
        level: q.level ?? 0,
        text: q.text,
        ans: q.ans,
        why: q.why,
        seconds,
        topic: "Revisão de tempo",
      });
      db.slow.sort((a, b) => b.seconds - a.seconds);
      db.slow.length = Math.min(50, db.slow.length);
    }
  }
  if ([-2, -8, -24].includes(s.mode)) return;
  if (ok) {
    (db.bySign ??= [0, 0, 0, 0])[op]++;
    const history = (db.signDays ??= {});
    (history[day()] ??= [0, 0, 0, 0])[op]++;
    for (const key of Object.keys(history))
      if (key < day(6)) delete history[key];
  } else {
    const pattern = [
      op === 0 && (a % 10) + (b % 10) >= 10 && diff === -10,
      op === 1 && a % 10 < b % 10 && diff === 10,
      op === 2 && [a, b].includes(Math.abs(diff)),
      [a + b, a - b, a * b, a / b].some((x, i) => i !== op && x === Number(v)),
    ].indexOf(true);
    if (pattern >= 0) (db.slips ??= [0, 0, 0, 0])[pattern]++;
  }
}
function goalForecast(op, left) {
  if (left <= 0) return "Meta alcançada ✓";
  const week = Array.from(
    { length: 7 },
    (_, i) => db.signDays?.[day(i)]?.[op] || 0,
  );
  if (week.filter(Boolean).length < 3)
    return "Previsão após 3 dias de prática na semana";
  const eta = Math.ceil((left * 7) / week.reduce((x, y) => x + y, 0));
  return "Estimativa · " + day(-eta).split("-").reverse().join("/");
}
function pairForecast() {
  const pairs = tablePairs(0).filter(
    ({ a, b }) => [7, 8].includes(a) || [7, 8].includes(b),
  );
  const learned = pairs.filter(({ f }) => f?.mastery || f?.streak >= 3);
  const recent = learned.filter(
    ({ f }) => f.firstMastery >= day(6) && f.firstMastery <= day(),
  );
  const left = pairs.length - learned.length;
  const prediction = !left
    ? "Meta alcançada ✓"
    : new Set(recent.map(({ f }) => f.firstMastery)).size < 3
      ? "A previsão aparece quando você dominar novos pares em três dias da última semana."
      : "Mantendo o ritmo da semana, você pode concluir em " +
        day(-Math.ceil((left * 7) / recent.length))
          .split("-")
          .reverse()
          .join("/") +
        ".";
  return `<section class="panel"><span class="tag change">TABUADAS DO 7 E DO 8</span><h2>${learned.length} de ${pairs.length} pares dominados</h2><div class="bar"><div style="width:${(100 * learned.length) / pairs.length}%"></div></div><p>Três acertos seguidos no mesmo par contam como domínio. ${prediction}</p><button class="ghost" onclick="startFactors(0)">Treinar ×7 e ×8 →</button></section>`;
}
function milestones() {
  const rows = signs
    .map((sign, i) => {
      const n = db.bySign?.[i] || 0,
        goal = db.goals?.[i] || 1000;
      return `<div class="entry"><div class="line"><b>${sign}　${n} acertos</b><select aria-label="Meta de ${sign}" onchange="(db.goals??=[1000,1000,1000,1000])[${i}]=+this.value;save();milestones()">${[100, 500, 1000, 2000].map((g) => `<option ${g === goal ? "selected" : ""}>${g}</option>`).join("")}</select></div><div class="bar"><div style="width:${Math.min(100, (100 * n) / goal)}%"></div></div><small>${goalForecast(i, goal - n)}</small></div>`;
    })
    .join("");
  const patterns = slipLabels
    .map((t, i) =>
      db.slips?.[i] >= 2 ? `<p>${t} · ${db.slips[i]} vezes</p>` : "",
    )
    .join("");
  area(
    "Metas e ranking",
    `${pairForecast()}<section class="panel"><h2>Desafio dos 1.000</h2><p>Escolha a meta por operação. Contamos acertos em contas diretas desde a versão 5, exceto revisões e favoritos.</p>${rows}<p>Estimativa pelo ritmo dos últimos sete dias. A data indica quando você pode atingir a meta de acertos.</p></section>
 <section class="panel"><h2>Padrões de erro</h2>${patterns || "<p>Depois de dois erros parecidos, você verá aqui as possíveis causas.</p>"}<button class="ghost" onclick="drillPage(70)">Contas lentas · ${db.slow?.length || 0} →</button></section>
 <section class="panel"><h2>Ranking pessoal</h2><p>Suas cinco melhores corridas em cada categoria. Desempate pelo menor número de erros.</p>${
   Object.entries(db.races || {})
     .map(
       ([key, list]) =>
         `<h3>${levels[+key[0]]} · ${key.slice(2)} s</h3>${raceRows(list)}`,
     )
     .join("") || "<p>Conclua uma corrida para entrar no ranking.</p>"
 }<button class="cta" onclick="racePage()">Contra o relógio →</button></section>`,
    "progress",
  );
}
function raceRows(list) {
  return list
    .slice(0, 5)
    .map(
      ([date, hits, total], i) =>
        `<div class="line skilltime"><b>${i + 1}º　${hits}/${total}</b><small>${date.split("-").reverse().join("/")}</small></div>`,
    )
    .join("");
}
function storeRace(s, key, previous) {
  const list = ((db.races ??= {})[key] ??= []);
  const entry = [day(), s.score, s.results.length];
  list.push(entry);
  list.sort((a, b) => b[1] - a[1] || a[2] - b[2]);
  const position = list.indexOf(entry) + 1;
  list.splice(100);
  return `<p>${position}º lugar · Melhor anterior ${previous}</p>${raceRows(list)}`;
}
function validateMilestones(d, check, num, obj, date, arr) {
  const four = (a) =>
    arr(a, 4) && a.every((n) => num(n) && Number.isSafeInteger(n));
  for (const key of ["bySign", "slips", "goals"])
    if (d[key] != null) check(four(d[key]));
  if (d.goals) check(d.goals.every((n) => [100, 500, 1000, 2000].includes(n)));
  if (d.signDays != null)
    check(
      obj(d.signDays) &&
        Object.entries(d.signDays).every(([k, v]) => date(k) && four(v)),
    );
  if (d.slow != null)
    check(
      Array.isArray(d.slow) &&
        d.slow.length <= 50 &&
        d.slow.every(
          (q) => q.i === 0 && arithmeticPattern.test(q.text) && num(q.seconds),
        ),
    );
  if (d.survival != null) check(num(d.survival));
  if (d.bonus != null)
    check(
      Array.isArray(d.bonus) &&
        d.bonus.every(date) &&
        new Set(d.bonus).size === d.bonus.length,
    );
  if (d.mission != null)
    check(date(d.mission.date) && [0, 1, 2, 3, 4].includes(d.mission.op));
  if (d.races != null)
    check(
      obj(d.races) &&
        Object.entries(d.races).every(
          ([k, v]) =>
            /^[012]-(30|60|120)$/.test(k) &&
            Array.isArray(v) &&
            v.length <= 100 &&
            v.every(
              (a) =>
                arr(a, 3) &&
                date(a[0]) &&
                num(a[1]) &&
                num(a[2]) &&
                a[1] <= a[2],
            ),
        ),
    );
}
