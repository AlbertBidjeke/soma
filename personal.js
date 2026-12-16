function monthPage(offset = 0, metric = "accuracy") {
  const now = new Date(),
    date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const n = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const points = Array.from({ length: n }, (_, i) => {
    const key = new Date(
      date.getFullYear(),
      date.getMonth(),
      i + 1,
    ).toLocaleDateString("sv-SE");
    const d = db.days[key] || {};
    return {
      date: key,
      hits: d.hits || 0,
      count: d.attempts || 0,
      time: dailyTime(key),
    };
  });
  const sum = (k) => points.reduce((a, p) => a + p[k], 0),
    count = sum("count"),
    hits = sum("hits");
  const values = points.map((p) =>
    metric === "accuracy"
      ? p.count
        ? (100 * p.hits) / p.count
        : null
      : p.time || null,
  );
  const max = metric === "accuracy" ? 100 : Math.max(1, ...values);
  area(
    "Evolução mensal",
    `<div class="panel"><div class="line"><button class="ghost" onclick="monthPage(${offset - 1},'${metric}')">‹</button><b>${date.toLocaleString("pt-BR", { month: "long", year: "numeric" })}</b><button class="ghost" ${offset === 0 ? "disabled" : ""} onclick="monthPage(${offset + 1},'${metric}')">›</button></div>
 <div class="totals"><span><small>Precisão</small><b>${count ? Math.round((100 * hits) / count) + "%" : "—"}</b></span><span><small>Tempo ativo</small><b>${duration(sum("time"))}</b></span></div>
 <select aria-label="Medida mensal" onchange="monthPage(${offset},this.value)"><option value="accuracy">Precisão diária</option><option value="time" ${metric === "time" ? "selected" : ""}>Tempo por dia</option></select>
 <p>${hits} acertos em ${count} exercícios</p><div class="monthly">${points.map((p, i) => `<button aria-label="Dia ${i + 1}" onclick="showDate('${p.date}',this)" style="--height:${values[i] === null ? 0 : Math.max(2, (100 * values[i]) / max)}%"><span></span>${i + 1}</button>`).join("")}</div>
 <p>Deslize e toque em uma data. Dias sem prática ficam em branco.</p><div id="dayInfo" class="note"></div></div>`,
    "home",
  );
  const active = points.map((p) => (p.count || p.time ? 1 : 0)).lastIndexOf(1);
  const target =
    document.querySelectorAll(".monthly button")[active < 0 ? 0 : active];
  target.click();
  target.parentElement.scrollLeft =
    target.offsetLeft - target.parentElement.offsetWidth / 2;
}
function showDate(date, button) {
  const d = db.days[date] || {};
  for (const b of button.parentElement.children)
    b.classList.toggle("picked", b === button);
  $("dayInfo").textContent =
    date.split("-").reverse().join("/") +
    " · " +
    duration(dailyTime(date)) +
    " · " +
    (d.attempts
      ? (d.hits || 0) +
        "/" +
        d.attempts +
        " acertos (" +
        Math.round((100 * (d.hits || 0)) / d.attempts) +
        "%)"
      : "Sem respostas");
}
function hasNative() {
  return navigator.userAgent.includes("SomaAndroid/2");
}
function backupText() {
  return JSON.stringify({ format: "soma-4", data: db });
}
function backupPage() {
  area(
    "Backup pessoal",
    `<section class="panel"><p>Seus dados ficam neste aparelho. Guarde a cópia em um lugar privado. Lembretes do Android são configurados separadamente em cada celular.</p>
 <button class="cta" onclick="exportData()">Salvar cópia</button>
 ${hasNative() ? '<button class="ghost" onclick="alert(\'soma:import\')">Abrir arquivo</button>' : '<p><input type="file" accept=".json" aria-label="Importar arquivo" onchange="readFile(this)"></p>'}
 <details><summary>Copiar ou colar como texto</summary><textarea id="textcopy" aria-label="Dados do backup" rows="4"></textarea><button class="ghost" onclick="$('textcopy').value=backupText();$('textcopy').select()">Selecionar dados atuais</button> <button class="ghost" onclick="previewBackup($('textcopy').value)">Ler texto</button></details>
 <div id="restore" role="status"></div></section>`,
  );
}
function exportData() {
  if (hasNative()) return alert("soma:export");
  if (navigator.userAgent.includes("SomaAndroid/")) {
    document.querySelector("details").open = true;
    $("textcopy").value = backupText();
    $("textcopy").select();
    $("restore").textContent =
      "Copie o texto selecionado ou instale o APK 4.0 para salvar um arquivo.";
    return;
  }
  const url = URL.createObjectURL(
    new Blob([backupText()], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Soma-" + day() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
async function readFile(input) {
  const file = input.files[0];
  if (!file) return;
  try {
    previewBackup(file.size <= 4000000 ? await file.text() : "");
  } catch {
    previewBackup("");
  }
}
function validBackup(raw) {
  if (typeof raw !== "string" || raw.length > 4000000) throw Error();
  const data = JSON.parse(raw, (k, v) => {
    if (
      ["__proto__", "constructor", "prototype"].includes(k) ||
      /[<>&"']/.test(k) ||
      (typeof v === "string" && /[<>&]/.test(v))
    )
      throw Error();
    return v;
  });
  const d = data.data;
  const check = (ok) => {
    if (!ok) throw Error();
  };
  const num = (x) => typeof x === "number" && Number.isFinite(x) && x >= 0;
  const arr = (a, n) => Array.isArray(a) && a.length === n;
  const lvl = (x) => [0, 1, 2].includes(x);
  const date = (x) => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x);
  const obj = (x) => x && typeof x === "object" && !Array.isArray(x);
  check(
    data.format === "soma-4" &&
      obj(d) &&
      lvl(d.level) &&
      typeof d.auto === "boolean",
  );
  check(
    arr(d.stats, 5) &&
      d.stats.every((a) => arr(a, 2) && a.every(num) && a[0] <= a[1]),
  );
  check(
    arr(d.skills, 5) &&
      d.skills.every(
        (s) => lvl(s.level) && Array.isArray(s.batch) && s.batch.every(num),
      ),
  );
  check(
    obj(d.days) &&
      Object.entries(d.days).every(
        ([k, v]) =>
          date(k) &&
          obj(v) &&
          Object.values(v).every(num) &&
          Number.isInteger(v.daily) &&
          v.daily <= 10,
      ),
  );
  for (const [key, n] of [
    ["activeSpeed", 3],
    ["speed", 3],
    ["recent", 5],
  ])
    if (d[key] != null)
      check(
        arr(d[key], n) && d[key].every((a) => Array.isArray(a) && a.every(num)),
      );
  if (d.studied != null)
    check(
      obj(d.studied) &&
        Object.entries(d.studied).every(([key, v]) => {
          if (!validTechnique(key)) return false;
          const [id, part] = key.split("-").map(Number);
          return (
            !!topics[id]?.[4][part] &&
            obj(v) &&
            date(v.due) &&
            lvl(v.interval) &&
            lvl(v.level) &&
            Number.isInteger(v.score) &&
            v.score >= 0 &&
            v.score <= 5 &&
            (v.avg === null || num(v.avg))
          );
        }),
    );
  if (d.techLog != null)
    check(
      obj(d.techLog) &&
        Object.entries(d.techLog).every(
          ([k, v]) =>
            validTechnique(k) &&
            Array.isArray(v) &&
            v.length <= 10 &&
            v.every((x) => x === 0 || x === 1),
        ),
    );
  if (d.logic != null)
    check(
      Array.isArray(d.logic) &&
        d.logic.length <= logicSteps.length &&
        d.logic.every(
          (n, j) =>
            Number.isInteger(n) &&
            n >= 0 &&
            n <= 5 &&
            (!j || d.logic[j - 1] >= 4),
        ),
    );
  if (d.theme != null) check([0, 1, 2, 3].includes(d.theme));
  for (const key of ["big", "plain"])
    if (d[key] != null) check(typeof d[key] === "boolean");
  if (d.operations != null)
    check(
      arr(d.operations, 3) &&
        d.operations.every(
          (rows) =>
            arr(rows, 4) &&
            rows.every(
              (a) => Array.isArray(a) && a.length <= 20 && a.every(num),
            ),
        ),
    );
  if (d.adaptive != null) {
    const p = d.adaptive;
    check(
      date(p.date) &&
        arr(p.list, 10) &&
        p.list.every((i) => [0, 1, 2, 3, 4].includes(i)) &&
        Number.isInteger(p.done) &&
        p.done >= 0 &&
        p.done <= 10 &&
        Number.isInteger(p.hits) &&
        p.hits >= 0 &&
        p.hits <= p.done,
    );
  }
  if (d.practice != null)
    check(
      obj(d.practice) &&
        Object.entries(d.practice).every(
          ([k, v]) => date(k) && arr(v, 5) && v.every(num),
        ),
    );
  if (d.path != null)
    check(Array.isArray(d.path) && d.path.length <= 90 && d.path.every(date));
  if (d.best != null) check(obj(d.best) && Object.values(d.best).every(num));
  if (d.minutes != null) check([5, 10, 15, 20, 30, 45, 60].includes(d.minutes));
  if (d.mastered != null) check(num(d.mastered));
  if (d.assessment != null)
    check(
      date(d.assessment.date) &&
        arr(d.assessment.rows, 5) &&
        d.assessment.rows.every((a) => num(a.hits) && num(a.seconds)),
    );
  if (d.plan != null)
    check(
      Array.isArray(d.plan.list) &&
        d.plan.list.length &&
        d.plan.list.every((x) => [0, 1, 2, 3, 4].includes(x)) &&
        [5, 10, 15, 20].includes(d.plan.count) &&
        [-1, 0, 1, 2, 3, 4].includes(d.plan.op) &&
        [-1, 0, 1, 2, 3].includes(d.plan.kind),
    );
  check(Array.isArray(d.errors) && Array.isArray(d.deck ?? []));
  if (d.stars != null)
    check(
      Array.isArray(d.stars) &&
        d.stars.every(validTechnique) &&
        new Set(d.stars).size === d.stars.length,
    );
  if (d.quick != null)
    check(
      arr(d.quick, 4) &&
        new Set(d.quick).size === 4 &&
        d.quick.every((n) => Number.isInteger(n) && !!quickList[n]),
    );
  if (d.folders != null)
    check(
      Array.isArray(d.folders) &&
        d.folders.every(folderName) &&
        new Set(d.folders).size === d.folders.length,
    );
  if (d.saved != null)
    check(
      Array.isArray(d.saved) &&
        d.saved.every((q) => q.folder == null || d.folders?.includes(q.folder)),
    );
  if (d.paces != null)
    check(
      obj(d.paces) &&
        Object.entries(d.paces).every(
          ([key, list]) =>
            ["pair", "level0", "level1", "level2"].includes(key) &&
            Array.isArray(list) &&
            list.length <= 64 &&
            list.every(
              (a) =>
                arr(a, 3) && date(a[0]) && num(a[1]) && [0, 1].includes(a[2]),
            ),
        ),
    );
  validateMilestones(d, check, num, obj, date, arr);
  for (const q of [
    ...(d.slow || []),
    ...d.errors,
    ...(d.deck || []),
    ...(d.saved || []),
  ]) {
    if (q.method != null) check([0, 1, 2, 3].includes(q.method));
    if (q.pyramid != null)
      check(arr(q.pyramid, 6) && q.pyramid.every((n) => num(n) || n === "?"));
    if (q.sequence != null)
      check(
        q.i === 2 &&
          Array.isArray(q.sequence) &&
          q.sequence.every((t) => typeof t === "string"),
      );
    if (q.intermediate != null) check(q.i === 2 && num(q.intermediate));
    if (q.decimal != null) check(q.i === 4 && q.decimal === true);
    if (q.cash != null)
      check(
        Number.isInteger(q.cash) &&
          q.cash >= 0 &&
          q.i === 4 &&
          q.money === true,
      );
    check(
      [0, 1, 2, 3, 4].includes(q.i) &&
        typeof q.text === "string" &&
        typeof q.why === "string" &&
        typeof q.ans === "string" &&
        /^\d{1,12}$/.test(q.ans),
    );
    for (const field of ["why", "tip", "topic"])
      if (q[field] != null) check(typeof q[field] === "string");
    if (q.steps != null)
      check(
        Array.isArray(q.steps) &&
          q.steps.length <= 15 &&
          q.steps.every((t) => typeof t === "string"),
      );
    if (q.last != null)
      check(typeof q.last === "string" && /^\d{1,12}$/.test(q.last));
    if (q.tech != null) check(validTechnique(q.tech));
    if (q.picks != null)
      check(
        q.i === 0 &&
          arr(q.picks, 3) &&
          q.picks.every(
            (x) => typeof x === "string" && /^[0-9 ×÷+−]{3,40}$/.test(x),
          ) &&
          ["1", "2", "3"].includes(q.ans) &&
          (!q.last || ["1", "2", "3"].includes(q.last)),
      );
    if (q.receipt != null)
      check(
        q.topic === "Mercado" &&
          q.i === 4 &&
          Array.isArray(q.receipt) &&
          [2, 3].includes(q.receipt.length) &&
          q.receipt.every(
            (pair) =>
              arr(pair, 2) &&
              pair.every((v) => typeof v === "string" && v.length <= 45),
          ),
      );
    if (q.voice != null)
      check(
        q.voice === true &&
          q.i === 0 &&
          /^\d{1,2} [+−×÷] \d{1,2}$/.test(q.text),
      );
    if (q.snapshot != null)
      check(
        q.snapshot === true &&
          q.i === 2 &&
          lvl(q.level) &&
          !q.size &&
          !q.frames &&
          [1000, 2000, 4000].includes(q.duration) &&
          q.ans.length === 4 + 2 * q.level,
      );
    if (q.size != null)
      check(
        q.i === 2 &&
          [3, 4, 5].includes(q.size) &&
          q.ans.length === q.size * 2 &&
          new Set(q.ans.match(/../g)).size === q.size &&
          q.ans.match(/../g).every((x) => +x < q.size * q.size),
      );
    if (q.search != null)
      check(
        q.i === 3 &&
          Array.isArray(q.search) &&
          [16, 25, 36].includes(q.search.length) &&
          q.search.every((n) => typeof n === "string" && /^\d\d$/.test(n)),
      );
    if (q.fact != null)
      check(typeof q.fact === "string" && /^\d{1,2}x\d{1,2}$/.test(q.fact));
    if (q.rods != null) check([4, 6].includes(q.rods));
    if (q.duration != null)
      check(num(q.duration) && q.duration > 0 && q.duration <= 60000);
    if (q.frames != null)
      check(
        Array.isArray(q.frames) &&
          q.frames.every(num) &&
          q.frames.length >= 2 &&
          q.frames.length <= (q.flash ? 10 : 4) &&
          [500, 1000, 2000, 3000].includes(q.pace),
      );
    if (q.i === 2 || q.frames) check(num(q.duration));
    if (q.level != null) check(lvl(q.level));
  }
  for (const q of d.deck || [])
    check(date(q.due) && [0, 1, 2, 3].includes(q.step));
  if (d.alarm != null)
    check(
      Array.isArray(d.alarm.days) &&
        d.alarm.days.every((n) => [0, 1, 2, 3, 4, 5, 6].includes(n)) &&
        lvl(d.alarm.purpose) &&
        /^\d\d:\d\d$/.test(d.alarm.hour),
    );
  if (d.duels != null)
    check(
      arr(d.duels, 3) &&
        d.duels.every((v) => v === null || (num(v.hits) && num(v.ms))),
    );
  if (d.facts != null)
    check(
      obj(d.facts) &&
        Object.values(d.facts).every(
          (f) =>
            (f.firstMastery == null || date(f.firstMastery)) &&
            num(f.hits) &&
            num(f.total) &&
            num(f.ms) &&
            num(f.streak),
        ),
    );
  if (d.trend != null)
    check(
      arr(d.trend, 5) &&
        d.trend.every(
          (a) =>
            Array.isArray(a) &&
            a.length <= 20 &&
            a.every((x) => x === 1 || x === 0),
        ),
    );
  for (const key of ["volume", "moneyHits", "flashHits"])
    if (d[key] != null)
      check(num(d[key]) && (key !== "volume" || d[key] <= 100));
  return d;
}
let pendingBackup;
function previewBackup(raw) {
  if (!$("restore")) return;
  pendingBackup = null;
  try {
    pendingBackup = validBackup(raw);
    $("restore").innerHTML =
      `<p>${pendingBackup.stats.reduce((a, v) => a + v[1], 0)} exercícios. Restaurar substitui os dados atuais. Salve uma cópia antes.</p><button class="ghost" onclick="applyBackup()">Confirmar substituição</button>`;
  } catch {
    $("restore").textContent =
      "Backup inválido. Os dados atuais foram mantidos.";
  }
}
function applyBackup() {
  if (!pendingBackup) return;
  try {
    localStorage.setItem("somaV1", JSON.stringify(pendingBackup));
  } catch {
    $("restore").textContent = "Sem espaço para restaurar.";
    return;
  }
  db = pendingBackup;
  applyVisual();
  pendingBackup = null;
  home();
}
function reminderPage() {
  area(
    "Lembretes",
    `<section class="panel"><h2>Seu horário de treino</h2>
 <p>${hasNative() ? "O Android pode atrasar a notificação para economizar bateria." : "No navegador e no APK anterior, os avisos aparecem só com o Soma aberto. Instale o APK 4.0 para receber notificações com o app fechado."}</p>
 <form id="reminders" onsubmit="setReminder();return false">
 <input type="time" id="hour" required value="18:00">
 <div class="days">${["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((s, i) => `<label>${s}<input type="checkbox" checked value="${i}"></label>`).join("")}</div>
 <select id="purpose" aria-label="Objetivo"><option>Treino diário</option><option>Revisar erros</option><option>Ábaco mental</option></select><br>
 <button class="cta">Ativar</button> <button type="button" class="ghost" onclick="setReminder(true)">Desativar</button>
 <p id="remStatus" role="status"></p></form></section>`,
  );
  const r = db.alarm;
  if (r) {
    $("hour").value = r.hour;
    $("purpose").selectedIndex = r.purpose;
    document
      .querySelectorAll(".days input")
      .forEach((box, i) => (box.checked = r.days.includes(i)));
    $("remStatus").textContent =
      "Preferência salva para " +
      r.hour +
      ". Reative após restaurar um backup.";
  }
}
function setReminder(off = false) {
  const days = [...document.querySelectorAll(".days input:checked")].map(
    (el) => +el.value,
  );
  if (!off && !days.length) {
    $("remStatus").textContent = "Escolha pelo menos um dia.";
    return;
  }
  const hour = $("hour").value,
    purpose = $("purpose").selectedIndex;
  db.alarm = off ? null : { days, hour, purpose };
  save();
  $("remStatus").textContent = off
    ? "Lembrete desativado."
    : "Preferência salva para " + hour;
  if (hasNative())
    alert(
      off
        ? "soma:off"
        : "soma:alarm:" + hour + ":" + days.join("") + ":" + purpose,
    );
}
function notifyOpen() {
  const r = db.alarm,
    d = new Date();
  if (
    !hasNative() &&
    r &&
    r.days.includes(d.getDay()) &&
    d.toTimeString().slice(0, 5) === r.hour &&
    db.notified !== day() &&
    !document.hidden &&
    !clock
  ) {
    db.notified = day();
    save();
    const el = document.createElement("button");
    el.className = "notice";
    el.textContent =
      [
        "Hora do treino diário",
        "Hora de revisar seus erros",
        "Hora do ábaco mental",
      ][r.purpose] + " · OK";
    el.onclick = () => el.remove();
    document.body.append(el);
  }
}
setInterval(notifyOpen, 15000);
