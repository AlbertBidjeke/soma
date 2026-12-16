function drillPage(id) {
  const [title, subtitle] = drills[id - 65],
    slow = db.slow || [],
    mission = id === 81 ? missionText() : null;
  const hint =
    {
      65: "Comece pelo primeiro número e aplique cada operação ao total anterior. Digite apenas o resultado final.",
      66: "Toque no resultado antes de zerar o tempo. Cada rodada começa assim que a conta aparece.",
      67: "Faça cinco pares de contas. Siga a técnica indicada a cada vez. Ao fim, compare seus acertos e seu tempo.",
      68: "Use vírgula ou ponto. Digite até duas casas decimais.",
      69: "Comece pelas unidades. Cruze os algarismos a cada casa, somando o que levou.",
      70: slow.length
        ? `${slow.length} na fila. Refaça até dez, começando pelas mais lentas. Acerte em até 5 s para tirar uma conta da fila.`
        : "A fila está vazia. Contas diretas que você acertar em mais de 5 s aparecerão aqui.",
      71: "Imagine um caminho pela sua casa. Associe cada par a uma imagem em um cômodo. Por exemplo, 12 pode virar um relógio e 04, uma cadeira de quatro pernas.",
      75: "Memorize os dígitos. Resolva uma soma e só então digite a sequência original.",
      81: mission,
      82: "Você começa com três vidas. Cada erro custa uma vida. O nível sobe a cada quatro questões até o avançado.",
      83: "Faça o maior número de acertos em 60 segundos. Compare seu resultado com os anteriores no mesmo nível.",
    }[id] || subtitle;
  area(
    title,
    `<section class="panel drillSetup"><span class="tag change">${id === 81 ? "HOJE · " + (db.bonus?.includes(day()) ? "BÔNUS RECEBIDO" : "+30 XP") : id === 82 ? "♥ ♥ ♥" : id === 83 ? "60 S" : id === 70 ? "REVISÃO" : id === 67 ? "10 QUESTÕES" : "6 QUESTÕES"}</span><p>${hint}</p>
 ${id === 67 ? `<label class="line">Tabuada<select id="factor"><option>7</option><option>8</option></select></label>` : ""}
 ${[70, 81, 82].includes(id) ? "" : `<label class="line">Nível<select id="drillLevel">${levels.map((t, i) => `<option value="${i}" ${difficulty(0) === i ? "selected" : ""}>${t}</option>`).join("")}</select></label>`}
 ${id === 70 && !slow.length ? '<button class="cta" onclick="tablesPage()">Treinar tabuada →</button>' : `<button class="cta" onclick="runDrill(${id},Number($('drillLevel')?.value||0),Number($('factor')?.value||7))">Começar →</button>`}</section>`,
  );
}
function runDrill(id, level = 0, option = 7) {
  if (id === 83) return race(60, level);
  let qs;
  if (id === 70) qs = (db.slow || []).slice(0, 10).map((q) => ({ ...q }));
  else if (id === 67) {
    const factors = shuffled(
      Array.from({ length: 10 }, (_, i) => i + 3 + level * 10),
    ).slice(0, 5);
    qs = [...factors, ...factors].map((n, j) => {
      const method = (option === 8 ? 2 : 0) + (j % 2),
        ex = factorExample(n, method);
      return {
        i: 0,
        level,
        method,
        text: ex.text,
        ans: ex.ans,
        steps: ex.steps,
        why: ex.steps.join(" "),
        topic: "Duelo de técnicas",
      };
    });
  } else {
    if (id === 81) {
      option = dailyMission().op;
      level = difficulty(0);
    }
    qs = Array.from({ length: id === 82 ? 1 : 6 }, (_, j) =>
      drillQuestion(id, level, j, option),
    );
  }
  if (!qs.length) return drillPage(id);
  special(-27, qs, { drill: id, lives: 3 });
}
function prepareDrill(q, s) {
  s.expired = false;
  s.recalled = false;
  const prompt = $("prompt"),
    input = $("num");
  if (q.decimal) {
    input.inputMode = "decimal";
    input.pattern = "[0-9]{1,8}([.,][0-9]{1,2})?";
    input.placeholder = "Ex. 12,50";
  }
  if (q.pyramid)
    prompt.insertAdjacentHTML(
      "afterend",
      `<div class="pyramid">${[
        [0, 1],
        [1, 3],
        [3, 6],
      ]
        .map(
          ([a, b]) =>
            `<div>${q.pyramid
              .slice(a, b)
              .map((n) => `<b>${n}</b>`)
              .join("")}</div>`,
        )
        .join("")}</div>`,
    );
  if (q.method != null)
    prompt.insertAdjacentHTML(
      "beforebegin",
      `<p class="change">Use ${bridges[q.method][1]}</p><small>${bridges[q.method][2]}</small>`,
    );
  if (q.sequence || q.chunks || q.intermediate) {
    prompt.classList.remove("task");
    prompt.textContent = q.sequence
      ? "Mantenha o total"
      : q.chunks
        ? "Memorize os pares"
        : "Guarde os dígitos";
    if (q.sequence)
      $("memory").querySelector("p").textContent =
        "Aplique uma operação por vez.";
  }
  if (s.drill === 82) {
    document.querySelector(".wrap > .bar").hidden = true;
  }
  if (s.drill === 82)
    prompt.insertAdjacentHTML(
      "beforebegin",
      `<p class="change" aria-label="${s.lives} vidas">${"♥ ".repeat(s.lives)} · ${s.score} acertos</p>`,
    );
  if (s.drill === 66) {
    input.type = "hidden";
    $("answer").querySelector("button").hidden = true;
    const n = Number(q.ans),
      choices = shuffled([n, n - rand(1, 2), n + rand(1, 2)]);
    $("answer").insertAdjacentHTML(
      "beforeend",
      `<div class="choices instant">${choices.map((v) => `<button class="ghost" type="button" onclick="$('num').value='${v}';check()">${v}</button>`).join("")}</div>`,
    );
  }
}
function drillTick(c) {
  const s = c.owner;
  if (!s || s.lock || s.ended) return false;
  const q = s.qs?.[s.pos];
  if (q?.sequence && c.memoryMs && c.ms < c.memoryMs) {
    const k = Math.floor((c.ms * q.sequence.length) / c.memoryMs);
    $("prompt").textContent =
      q.sequence[k] + "　·　" + (k + 1) + "/" + q.sequence.length;
  }
  if (s.drill === 66 && !s.expired) {
    $("lap").textContent =
      Math.max(0, 3 - c.ms / 1000)
        .toFixed(2)
        .replace(".", ",") + " s";
    if (c.ms >= 3000) {
      s.expired = true;
      $("num").value = "";
      check();
      return true;
    }
  }
  return false;
}
function drillInput(s, q, input) {
  if (q.intermediate && !s.recalled) {
    if (Number(input.value) !== q.intermediate) {
      input.value = "";
      $("feedback").textContent = "Confira a soma e tente outra vez.";
      input.focus();
      return false;
    }
    s.recalled = true;
    input.value = "";
    $("feedback").textContent = "";
    $("prompt").textContent = "Quais eram os dígitos?";
    input.focus();
    return false;
  }
  if (q.decimal) {
    const match = input.value.match(/^(\d{1,8})(?:[.,](\d{1,2}))?$/);
    if (!match) return false;
    input.value = String(
      Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0")),
    );
  }
  return true;
}
function drillResult(s) {
  let result = "";
  if (s.drill === 67) {
    const rows = [0, 1]
      .map((k) => {
        const subset = s.results.filter((_, j) => j % 2 === k);
        return {
          name: bridges[s.qs[k].method][1],
          hits: subset.filter((r) => r.ok).length,
          ms: Math.round(subset.reduce((sum, r) => sum + r.seconds, 0) * 200),
        };
      })
      .sort((a, b) => b.hits - a.hits || a.ms - b.ms);
    result = `<section class="panel"><h2>${rows[0].hits === rows[1].hits && rows[0].ms === rows[1].ms ? "Empate" : "Melhor nesta rodada · " + rows[0].name}</h2>${rows.map((r) => `<div class="line"><b>${r.name}</b><span>${r.hits}/5 · ${decimalText(Math.round(r.ms / 10))} s</span></div>`).join("")}<p>Acertos primeiro. Em caso de empate, vale o menor tempo médio. O app considera que você seguiu a técnica indicada.</p></section>`;
  }
  if (s.reward) result += "<h2>Missão cumprida · +30 XP</h2>";
  if (s.drill === 82)
    result += `<p>Recorde pessoal · ${db.survival || 0} acertos</p>`;
  return (
    result +
    `<button class="ghost" onclick="drillPage(${s.drill})">${drills[s.drill - 65][0]} →</button>`
  );
}
