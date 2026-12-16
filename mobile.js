const mobileModes = [
  ["Cálculo por áudio", "Ouça a conta em português", "listenPage()"],
  ["Modo infinito", "Treine até decidir parar", "endlessPage()"],
  ["Compras de mercado", "Carrinho, ofertas e troco", "miniPage(-15)"],
  ["Velocidade por operação", "Compare o tempo por acerto", "speedPage()"],
  ["Níveis e patentes", "Seu caminho até Mestre", "rankPage()"],
  ["Memória espacial", "Recrie um padrão de posições", "miniPage(-16)"],
  [
    "Estimativa numérica",
    "Aproxime sem fazer a conta inteira",
    "miniPage(-17)",
  ],
  ["Concentração", "Encontre o alvo entre distrações", "miniPage(-18)"],
  ["Plano adaptativo", "Uma seleção para o seu dia", "adaptivePage()"],
];
const miniInfo = {
  "-15": [
    4,
    "Imagine que está no supermercado. Calcule o total, descubra o troco e compare ofertas. Responda em reais inteiros.",
  ],
  "-16": [
    2,
    "Memorize os quadrados iluminados. Quando eles sumirem, toque nas mesmas posições em qualquer ordem. Toque de novo para desmarcar.",
  ],
  "-17": [
    4,
    "Arredonde cada parcela separadamente antes de somar. Na metade exata, arredonde para cima.",
  ],
  "-18": [
    3,
    "Conte apenas os pares iguais ao alvo, mesmo que a cor mude. Ignore pares invertidos e números parecidos.",
  ],
};
function miniPage(mode) {
  const [i, instruction] = miniInfo[mode];
  area(
    specials[mode],
    `<section class="panel"><span class="tag change">5 rodadas · ${names[i]}</span><p>${instruction}</p>
 <label class="choice">Nível<select id="miniLevel">${levels.map((l, j) => `<option value="${j}" ${j === difficulty(i) ? "selected" : ""}>${l}</option>`).join("")}</select></label>
 <button class="cta" onclick="series(${mode},${i},{level:+$('miniLevel').value})">Começar →</button></section>`,
  );
}
function endlessPage() {
  area(
    "Modo infinito",
    `<section class="panel infinite"><p>Escolha um treino. Cada resposta fica salva. Toque em Encerrar para ver o resumo.</p>
 <div class="options">${["Todas as habilidades", ...names].map((n, i) => `<button onclick="beginEndless(${i - 1})">${i ? icon(i - 1) : mark("infinity")}<div>${n}<small>${i ? levels[difficulty(i - 1)] : "Uma questão de cada vez"}</small></div>→</button>`).join("")}</div></section>`,
  );
}
function beginEndless(skill) {
  special(-14, [{ i: Math.max(0, skill) }], { skill, count: 0 });
}
function endEndless() {
  const s = session;
  finishClock();
  s.ended = true;
  area(
    "Resumo do treino",
    `<section class="panel center"><span class="tag change">Modo infinito · +${s.score * 10} XP</span><h2>${s.score} de ${s.count} acertos</h2><p>${duration(s.activeMs)} de treino ativo</p>${s.count ? `<strong class="bigscore">${Math.round((100 * s.score) / s.count)}%</strong><p>Precisão nesta sessão</p>` : ""}<button class="cta" onclick="beginEndless(${s.skill})">Treinar novamente →</button><button class="ghost" onclick="home()">Voltar ao início</button></section>`,
    "endlessPage",
  );
}
function mobileQuestion(s, i) {
  const l = s.level;
  switch (s.mode) {
    case -13:
      return voiceQuestion(s.pos, difficulty(0));
    case -14:
    case -19:
      return generate(i);
    case -15:
      return market(s.pos, l);
    case -16:
      return pattern(l);
    case -17:
      return estimate(l);
    case -18:
      return attention(l);
  }
}
function practical(level, text, ans, steps, topic) {
  return {
    i: 4,
    level,
    text,
    ans: String(ans),
    steps,
    topic,
    why: steps.join(" "),
  };
}
function market(j, l) {
  const p = rand(3, 7 + 5 * l),
    n = rand(2, 3 + 2 * l),
    b = rand(7, 16 + 7 * l),
    total = p * n + b,
    cash = Math.ceil((total + 1) / 10) * 10;
  const cart = `${n} caixas de leite a R$ ${p} cada e um café de R$ ${b}.`;
  const steps = [
    `O leite custa ${n} × ${p} = R$ ${n * p}.`,
    `Com o café, são R$ ${total}.`,
  ];
  const make = (text, a, why) => ({
    ...practical(l, text, a, why, "Mercado"),
    receipt: [
      [
        [n + " × Leite", "R$ " + p + " cada"],
        ["Café", "R$ " + b],
      ],
      [
        [n + " × Leite", "R$ " + p + " cada"],
        ["Café", "R$ " + b],
        ["Pagamento", "R$ " + cash],
      ],
      [
        [n + " × Sabonete", "R$ " + p + " cada"],
        ["Pacote com " + n, "R$ " + n * (p - 1)],
      ],
      [
        ["Bandeja", 2 * n + " frutas"],
        ["Preço", "R$ " + p * n * 2],
      ],
      [
        ["Carrinho", "R$ " + total],
        ["Cupom", "− R$ " + p],
        ["Entrega", "+ R$ " + b],
      ],
    ][j % 5],
  });
  switch (j % 5) {
    case 0:
      return make(`${cart} Qual é o total em reais?`, total, steps);
    case 1:
      return make(
        `${cart} Você paga R$ ${cash}. Qual é o troco?`,
        cash - total,
        [...steps, `Troco de ${cash} − ${total} = R$ ${cash - total}.`],
      );
    case 2:
      return make(
        `${n} sabonetes avulsos custam R$ ${p} cada. O pacote com ${n} sai por R$ ${n * (p - 1)}. Quanto você economiza com o pacote?`,
        n,
        [
          `Avulsos custam ${n} × ${p} = R$ ${n * p}.`,
          `A diferença é ${n * p} − ${n * (p - 1)} = R$ ${n}.`,
        ],
      );
    case 3:
      return make(
        `Uma bandeja com ${n * 2} frutas sai por R$ ${p * n * 2}. Quanto custa cada fruta?`,
        p,
        [
          `Divida o valor pelo número de frutas.`,
          `${p * n * 2} ÷ ${n * 2} = R$ ${p}.`,
        ],
      );
    default:
      return make(
        `O carrinho soma R$ ${total}. Você usa um cupom de R$ ${p} e paga R$ ${b} de entrega. Qual é o total?`,
        total - p + b,
        [
          `Com o cupom, ${total} − ${p} = R$ ${total - p}.`,
          `Some a entrega de R$ ${b} para chegar a R$ ${total - p + b}.`,
        ],
      );
  }
}
function estimate(l) {
  const step = [10, 100, 1000][l];
  const parts = Array.from({ length: l === 2 ? 3 : 2 }, () =>
    rand(step, step * 9 - 1),
  );
  const rounded = parts.map((x) => Math.round(x / step) * step);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  return practical(
    l,
    `${parts.join(" + ")}. Arredonde cada parcela para o múltiplo de ${step} mais próximo e some.`,
    sum(rounded),
    [
      parts.map((x, i) => `${x} → ${rounded[i]}`).join(" · ") + ".",
      `${rounded.join(" + ")} = ${sum(rounded)}.`,
      `O total exato é ${sum(parts)}.`,
    ],
    "Estimativa",
  );
}
function shuffled(a) {
  for (let j = a.length - 1; j > 0; j--) {
    const i = rand(0, j);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function attention(level) {
  const a = rand(1, 8),
    b = (a + rand(1, 8)) % 10,
    t = 10 * a + b;
  const other = [b * 10 + a, 10 * a + ((b + 1) % 10), 10 * (a + 1) + b].map(
    (x) => String(x).padStart(2, "0"),
  );
  const count = rand(2, 5 + level),
    cols = 4 + level;
  const search = shuffled(
    Array.from({ length: cols ** 2 }, (_, j) =>
      j < count ? String(t) : other[rand(0, 2)],
    ),
  );
  const steps = Array.from(
    { length: cols },
    (_, j) =>
      `Linha ${j + 1} · ${search.slice(j * cols, (j + 1) * cols).filter((x) => x === String(t)).length}`,
  );
  return {
    i: 3,
    level,
    topic: "Atenção seletiva",
    text: `Quantas vezes aparece ${t}?`,
    search,
    ans: String(count),
    why: steps.join(" · "),
    steps,
  };
}
function searchBoard(q) {
  return `<div class="tiles search" style="--cols:${Math.sqrt(q.search.length)}">${q.search.map((n, j) => `<span style="color:${colors[(j * 3 + Math.floor(j / 3)) % 5]}">${n}</span>`).join("")}</div>`;
}
const cellKey = (n) => String(n).padStart(2, "0");
function pattern(level) {
  const size = 3 + level;
  const cells = shuffled(Array.from({ length: size ** 2 }, (_, j) => j))
    .slice(0, 3 + level)
    .sort((a, b) => a - b);
  return {
    i: 2,
    level,
    size,
    duration: 3000 + level * 500,
    topic: "Memória espacial",
    text: `Marque ${cells.length} posições`,
    ans: cells.map(cellKey).join(""),
    why: "Procure linhas, cantos e diagonais para agrupar as posições.",
    steps: cells.map(
      (n) => `Linha ${1 + Math.floor(n / size)} · coluna ${1 + (n % size)}.`,
    ),
  };
}
function tiles(q, show = false) {
  return `<div class="tiles" style="--cols:${q.size}">${Array.from(
    { length: q.size ** 2 },
    (_, n) => {
      const lit = show && q.ans.match(/../g).includes(cellKey(n));
      const label = `Linha ${Math.floor(n / q.size) + 1}, coluna ${(n % q.size) + 1}`;
      return show
        ? `<span class="${lit ? "lit" : ""}" aria-label="${label}${lit ? ", aceso" : ""}">${lit ? "●" : ""}</span>`
        : `<button type="button" aria-label="${label}" aria-pressed="false" onclick="pickCell(this,${n})"></button>`;
    },
  ).join("")}</div>`;
}
function pickCell(el, n) {
  const values = new Set($("num").value.match(/../g) || []),
    k = cellKey(n);
  if (values.has(k)) values.delete(k);
  else if (values.size < session.qs[session.pos].ans.length / 2) values.add(k);
  el.setAttribute("aria-pressed", values.has(k));
  $("num").value = [...values].sort().join("");
  $("picked").textContent = values.size;
  document.querySelector("#answer .cta").disabled =
    $("num").value.length !== session.qs[session.pos].ans.length;
}
function spatialAnswer(q) {
  return `<input type="hidden" id="num">${tiles(q)}<small><span id="picked">0</span> de ${q.ans.length / 2} selecionadas</small><br>`;
}
function spatialResult(q, v) {
  const correct = q.ans.match(/../g),
    hits = (v?.match(/../g) || []).filter((x) => correct.includes(x)).length;
  return `<p>${hits} de ${correct.length} posições certas · padrão correto</p>${tiles(q, true)}`;
}
