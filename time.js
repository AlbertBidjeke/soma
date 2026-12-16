// Active practice is separate from answer counts, including across midnight.
let clock = null;
function duration(ms) {
  const sec = Math.floor(ms / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    (sec >= 3600 ? Math.floor(sec / 3600) + ":" : "") +
    pad(Math.floor(sec / 60) % 60) +
    ":" +
    pad(sec % 60)
  );
}
function dailyTime(date) {
  return (db.practice?.[date] || []).reduce((a, b) => a + b, 0);
}
function addPractice(date, skill, ms) {
  if (ms <= 0) return;
  db.practice ??= {};
  const values = (db.practice[date] ??= names.map(() => 0));
  values[skill] += ms;
}
function clockBar() {
  return `<div class="clockbar" id="clockbar" hidden>
    <span><small>Questão</small> <b id="lap"></b></span>
    <span><small>Sessão</small> <b id="elapsed"></b></span>
    <button type="button" class="ghost" onclick="pauseClock()"><svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true"><rect width="3" height="12" rx="1"/><rect x="7" width="3" height="12" rx="1"/></svg> Pausar</button></div>
    <div id="paused" class="panel center" hidden><h2>Treino pausado</h2><p>Seu tempo está parado.</p>
    <button type="button" class="cta" onclick="resumeClock()">Retomar →</button></div>`;
}
function beginClock(skill, owner, memoryMs = 0) {
  clock = { skill, owner, ms: 0, checkpoint: 0, paused: true, memoryMs };
  if (!owner) $("lap").parentElement.hidden = true;
  resumeClock();
}
function resumeClock() {
  if (!clock || !clock.paused) return;
  if (document.hidden) {
    $("exercise").hidden = true;
    $("paused").hidden = false;
    return;
  }
  const replay = clock.replay;
  clock.paused = false;
  $("paused").hidden = true;
  $("clockbar").hidden = false;
  $("exercise").hidden = false;
  clock.last = performance.now();
  clock.interval = setInterval(tick, 250);
  tick();
  if (replay) playCurrent();
  if (
    $("num") &&
    !$("answer").hidden &&
    !document.querySelector(".tiles.search, .practical")
  )
    $("num").focus();
}
function tick() {
  if (!clock || clock.paused) return;
  const c = clock,
    now = performance.now(),
    delta = Math.min(
      Math.max(0, now - c.last),
      c.owner?.limit ? c.owner.limit - c.owner.activeMs : Infinity,
    );
  c.last = now;
  // Some WebViews suspend timers before delivering visibilitychange.
  if (delta > 5000) {
    pauseClock(false);
    return;
  }
  const wall = new Date();
  const afterMidnight = Math.min(
    delta,
    wall.getHours() * 3600000 +
      wall.getMinutes() * 60000 +
      wall.getSeconds() * 1000 +
      wall.getMilliseconds(),
  );
  if (delta > afterMidnight)
    addPractice(day(1), c.skill, delta - afterMidnight);
  addPractice(day(), c.skill, afterMidnight);
  c.ms += delta;
  if (c.owner) c.owner.activeMs += delta;
  $("lap").textContent = duration(c.ms);
  $("elapsed").textContent = duration(c.owner ? c.owner.activeMs : c.ms);
  if (c.owner?.limit) {
    const left = c.owner.limit - c.owner.activeMs;
    $("elapsed").textContent = duration(Math.ceil(left / 1000) * 1000);
    if (left <= 0 && !c.owner.ended) {
      finishRace();
      return;
    }
  }
  if (drillTick(c)) return;
  if (c.memoryMs && session.qs[session.pos].frames)
    frameAt(session.qs[session.pos], c.ms);
  if (c.memoryMs && c.ms >= c.memoryMs) {
    c.memoryMs = 0;
    $("prompt").textContent = session.qs[session.pos].text;
    $("answer").hidden = false;
    if (!document.hidden) $("num").focus();
  }
  if (c.ms - c.checkpoint >= 5000) {
    save();
    c.checkpoint = c.ms;
  }
}
function pauseClock(flush = true) {
  if (!clock || clock.paused) return;
  if (flush) tick();
  if (!clock) return;
  clearInterval(clock.interval);
  clock.replay = !!$("voiceStatus");
  stopVoice();
  clock.paused = true;
  $("clockbar").hidden = true;
  $("exercise").hidden = true;
  $("paused").hidden = false;
  save();
}
function finishClock() {
  stopVoice();
  if (!clock) return 0;
  tick();
  if (!clock) return 0;
  const elapsed = clock.ms;
  clearInterval(clock.interval);
  clock = null;
  $("clockbar").hidden = true;
  save();
  return elapsed;
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseClock();
});
window.addEventListener("pagehide", () => pauseClock());
document.addEventListener("freeze", () => pauseClock());

function timeGoal() {
  const amount = dailyTime(day()),
    goal = (db.minutes || 15) * 60000;
  return `<button class="timegoal" onclick="progress()" aria-label="Tempo de hoje e meta diária">
  <span class="dial" style="--fill:${Math.min(amount / goal, 1) * 360}deg"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 13V9m-2-7h4m4 5 2-2"/></svg></span>
  <span><small>${amount >= goal ? "Meta atingida" : "Tempo de hoje"}</small><strong>${duration(amount)}</strong></span><span>Meta · ${goal / 60000} min ›</span></button>`;
}
function timeReport() {
  const dates = Array.from({ length: 7 }, (_, j) => day(6 - j));
  const values = dates.map(dailyTime),
    sum = values.reduce((a, b) => a + b, 0);
  const maximum = Math.max(...values, 1);
  const skills = names.map((_, i) =>
    dates.reduce((total, d) => total + (db.practice?.[d]?.[i] || 0), 0),
  );
  const least = skills.indexOf(Math.min(...skills));
  const remaining = Math.max(0, (db.minutes || 15) * 60000 - values[6]);
  return `<section class="panel timereport"><div class="line"><span class="tag">Tempo ativo</span>
  <label>Meta <select aria-label="Meta diária" onchange="db.minutes=+this.value;save();progress()">
  ${[5, 10, 15, 20, 30, 45, 60].map((v) => `<option value="${v}" ${v === (db.minutes || 15) ? "selected" : ""}>${v} min</option>`).join("")}</select></label></div>
  <div class="totals"><span><small>Hoje</small><b>${duration(values[6])}</b></span><span><small>Últimos 7 dias</small><b>${duration(sum)}</b></span></div>
  <div class="timeweek">${values.map((ms, i) => `<div><small>${i === 6 ? "Hoje" : dates[i].slice(-2) + "/" + dates[i].slice(5, 7)}</small><div class="pillar"><div style="height:${(100 * ms) / maximum}%"></div></div><b>${duration(ms)}</b></div>`).join("")}</div>
  <h3>Tempo por habilidade · 7 dias</h3>
  ${skills.map((ms, i) => `<div class="line skilltime"><span><em style="background:${colors[i]}"></em>${names[i]}</span><b>${duration(ms)}</b></div>`).join("")}
  <p>${!remaining ? "Meta de hoje concluída. Que tal uma pausa?" : sum ? "Faltam " + duration(remaining) + " para a meta. Você dedicou menos tempo a " + names[least] + " nesta semana." : "Comece com uma série curta. O tempo aparece aqui assim que você começa a praticar."}</p>
  ${remaining && sum ? `<button class="ghost" onclick="start(${least})">Praticar ${names[least]} →</button>` : ""}
  <details><summary>Como medimos o tempo?</summary>Contamos o tempo com a questão ou o soroban livre em primeiro plano, incluindo a memorização. Pausas, menus e a leitura da correção ficam de fora. Se deixar a tela aberta sem treinar, toque em Pausar. A medição começa na versão 3.2.</details></section>`;
}
