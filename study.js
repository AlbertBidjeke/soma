// Explanations and practice use the same calculation, with fresh operands on each attempt.
marks.book =
  "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 .5M6 13l2 .5M18 9l-2 .5M18 13l-2 .5";
const topics = [
  [
    "Soma",
    "+",
    "Complete a dezena",
    0,
    [
      [
        "Compensação",
        "Para somar 9, some 10 e retire 1. O mesmo truque vale para 19, 29 e outros números perto de uma dezena.",
      ],
      [
        "Decomposição",
        "Separe o segundo número em dezenas e unidades. Some uma parte por vez, começando pelas dezenas.",
      ],
    ],
  ],
  [
    "Subtração",
    "−",
    "Arredonde e devolva",
    0,
    [
      [
        "Compensação",
        "Para tirar 19, tire 20 e devolva 1. Quando você tira a mais, precisa somar a diferença de volta.",
      ],
      [
        "Distância",
        "Pense na distância entre os números. Vá do menor até uma dezena cheia e depois até o maior. Some os dois saltos.",
      ],
    ],
  ],
  [
    "Multiplicação",
    "×",
    "Use o 10 como atalho",
    0,
    [
      [
        "Vezes 9",
        "Nove grupos são dez grupos menos um. Multiplique por 10 e retire uma cópia do número original.",
      ],
      [
        "Vezes 5",
        "Cinco é a metade de dez. Multiplique por 10 e divida o resultado por 2.",
      ],
      [
        "Vezes 25",
        "Quatro grupos de 25 formam 100. Quando o número for múltiplo de 4, divida por 4 e multiplique por 100.",
      ],
    ],
  ],
  [
    "Divisão",
    "÷",
    "Separe em partes exatas",
    0,
    [
      [
        "Por partes",
        "Separe o número em duas parcelas que dividem exatamente pelo mesmo divisor. Divida as duas e some os resultados.",
      ],
      [
        "Dividir por 5",
        "Multiplique o número por 2 e divida por 10. O resultado é o mesmo porque você dobrou tanto o dividendo quanto o divisor.",
      ],
      [
        "Dividir por 4",
        "Tire a metade duas vezes. É o mesmo que dividir por 2 e depois dividir por 2 outra vez.",
      ],
    ],
  ],
  [
    "Ábaco",
    "",
    "Leia e mova as peças",
    1,
    [
      [
        "Formar números",
        "Só contam as peças junto à barra. A de cima vale 5 e cada uma de baixo vale 1. A coluna U indica unidades e a D indica dezenas.",
      ],
      [
        "Somar 8",
        "Como 8 = 10 − 2, acrescente uma dezena e retire duas unidades. Neste exemplo há unidades suficientes para fazer a troca.",
      ],
    ],
  ],
  [
    "Frações",
    "½",
    "Encontre a parte de um total",
    4,
    [
      [
        "Uma parte",
        "O número de baixo indica quantas partes iguais formam o todo. Divida o total por ele para descobrir o valor de uma parte.",
      ],
      [
        "Várias partes",
        "Primeiro descubra quanto vale uma parte. Depois multiplique pelo número de cima, que diz quantas partes você quer.",
      ],
    ],
  ],
  [
    "Porcentagem",
    "%",
    "Comece pelos 10%",
    4,
    [
      [
        "De 10% a 30%",
        "10% é a décima parte. Divida o valor por 10 e use o resultado para calcular 20% ou 30%.",
      ],
      [
        "Encontrar 25%",
        "25 em cada 100 equivale a um quarto. Para achar 25%, calcule a metade e depois a metade novamente.",
      ],
    ],
  ],
];
function teachingExample(id, part, level = 0, sample = false) {
  const pick = (fixed, low, high) => (sample ? fixed : rand(low, high));
  const x = pick(48, 12, 49 + 100 * level);
  const a = pick(27, 12, 39 + 40 * level);
  const ten = pick(2, 1, 3 + level * 2) * 10;
  const short = pick(1, 1, 1 + level);
  const make = (text, ans, steps, frames) => ({
    text,
    ans: String(ans),
    steps,
    frames,
  });
  const extra = topics[id][4][part][2];
  if (extra) return extra({ pick, level, make });
  switch (id) {
    case 0: {
      if (part) {
        const m = pick(6, 2, 9);
        return make(`${x} + ${ten + m}`, x + ten + m, [
          `Separe ${ten + m} em ${ten} + ${m}.`,
          `${x} + ${ten} = ${x + ten}`,
          `${x + ten} + ${m} = ${x + ten + m}`,
        ]);
      }
      return make(`${x} + ${ten - short}`, x + ten - short, [
        `Para chegar a ${ten}, acrescente ${short}.`,
        `Some ${ten}. ${x} + ${ten} = ${x + ten}`,
        `Retire o excesso. ${x + ten} − ${short} = ${x + ten - short}`,
      ]);
    }
    case 1: {
      const y = pick(53, ten + 3, ten + 49 + level * 100);
      if (part) {
        const start = ten - pick(4, 2, 8);
        return make(`${y} − ${start}`, y - start, [
          `De ${start} até ${ten}, avance ${ten - start}.`,
          `De ${ten} até ${y}, avance ${y - ten}.`,
          `A distância é ${ten - start} + ${y - ten} = ${y - start}.`,
        ]);
      }
      return make(`${y} − ${ten - short}`, y - ten + short, [
        `Troque ${ten - short} por ${ten}.`,
        `${y} − ${ten} = ${y - ten}`,
        `Devolva ${short}. ${y - ten} + ${short} = ${y - ten + short}`,
      ]);
    }
    case 2:
      if (part === 2) {
        const n = pick(9, 3, 9 + level * 10) * 4;
        return make(`${n} × 25`, n * 25, [
          "25 equivale a 100 ÷ 4.",
          `${n} ÷ 4 = ${n / 4}`,
          `${n / 4} × 100 = ${n * 25}`,
        ]);
      }
      return part
        ? make(`${a} × 5`, a * 5, [
            `Escreva 5 como 10 ÷ 2.`,
            `${a} × 10 = ${a * 10}`,
            `${a * 10} ÷ 2 = ${a * 5}`,
          ])
        : make(`${a} × 9`, a * 9, [
            `Troque 9 por 10 − 1.`,
            `${a} × 10 = ${a * 10}`,
            `Retire um grupo de ${a}. ${a * 10} − ${a} = ${a * 9}`,
          ]);
    case 3: {
      if (part === 2)
        return make(`${4 * a} ÷ 4`, a, [
          "4 = 2 × 2. Divida por 2 duas vezes.",
          `${a * 4} ÷ 2 = ${a * 2}`,
          `${a * 2} ÷ 2 = ${a}`,
        ]);
      const d = pick(4, 2, 6 + level),
        m = pick(3, 2, 8),
        big = pick(2, 1, 2 + level * 3) * 10;
      if (part)
        return make(`${a * 5} ÷ 5`, a, [
          `Dobre os dois números. 5 × 2 = 10.`,
          `${a * 5} × 2 = ${a * 10}`,
          `${a * 10} ÷ 10 = ${a}`,
        ]);
      return make(`${(big + m) * d} ÷ ${d}`, big + m, [
        `Separe ${(big + m) * d} em ${big * d} + ${m * d}.`,
        `${big * d} ÷ ${d} = ${big} e ${m * d} ÷ ${d} = ${m}.`,
        `Some os resultados. ${big} + ${m} = ${big + m}`,
      ]);
    }
    case 4: {
      const lower = (k) =>
        k === 1 ? "uma peça inferior" : k + " peças inferiores";
      const tens = pick(2, 1, 8),
        higher = level ? pick(1, 1, level === 1 ? 9 : 99) * 100 : 0,
        units = pick(7, part ? 7 : 6, 9),
        n = higher + tens * 10 + units;
      if (part)
        return make(
          `${n} + 8`,
          n + 8,
          [
            `Comece com ${n} no ábaco.`,
            `Some uma dezena. ${n} + 10 = ${n + 10}`,
            `Afaste duas peças inferiores em U. ${n + 10} − 2 = ${n + 8}`,
          ],
          [n, n + 10, n + 8],
        );
      return make(
        `Represente ${n}`,
        n,
        [
          `${higher ? "Forme " + higher + " primeiro. " : ""}Na coluna D, marque ${tens >= 5 ? "a superior" + (tens > 5 ? " e " + lower(tens - 5) : "") : lower(tens)}. Agora há ${higher + tens * 10}.`,
          `Na coluna U, encoste a peça superior para somar 5.`,
          `Encoste ${units - 5} ${units === 6 ? "peça inferior" : "peças inferiores"} em U. ${higher + tens * 10} + 5 + ${units - 5} = ${n}`,
        ],
        [higher + tens * 10, higher + tens * 10 + 5, n],
      );
    }
    case 5: {
      const d = pick(4, 3, 5 + level * 2),
        k = part ? pick(3, 2, d - 1) : 1,
        c = pick(6, 3, 10 + level * 7);
      return make(`${k}/${d} de ${c * d}`, k * c, [
        `Divida ${c * d} em ${d} partes iguais.`,
        `Cada parte vale ${c * d} ÷ ${d} = ${c}.`,
        part
          ? `Pegue ${k} partes. ${k} × ${c} = ${k * c}`
          : `Você quer só uma parte. A resposta é ${c}.`,
      ]);
    }
    case 6: {
      if (part)
        return make(`25% de ${a * 4}`, a, [
          `25% é a metade de 50%.`,
          `Metade de ${a * 4} é ${2 * a}.`,
          `Metade de ${a * 2} é ${a}.`,
        ]);
      const m = pick(3, 2, 3),
        v = pick(8, 3, 15 + level * 20);
      return make(`${m * 10}% de ${v * 10}`, m * v, [
        `Primeiro encontre 10%.`,
        `${v * 10} ÷ 10 = ${v}`,
        `${m * 10}% corresponde a ${m} × ${v} = ${m * v}.`,
      ]);
    }
  }
}
function studyQuestion(owner) {
  const mixed = owner.mixed,
    s = mixed ? owner.qs[owner.pos] : owner,
    t = topics[s.lesson];
  const displayed =
    owner.displayed || teachingExample(s.lesson, s.part, 0, true).text;
  let example;
  for (let j = 0; j < 40; j++) {
    example = teachingExample(s.lesson, s.part, s.level);
    if (
      example.text !== displayed &&
      !owner.qs.some((q) => q.text === example.text)
    )
      break;
  }
  return {
    i: t[3],
    tech: studyKey(s.lesson, s.part),
    text: example.text,
    ans: example.ans,
    level: s.level,
    steps: example.steps,
    why: example.steps.map((x) => (/[.!?]$/.test(x) ? x : x + ".")).join(" "),
    topic: mixed ? "Prática mista" : t[4][s.part][0],
    ...(t[3] === 1 ? { rods: 4 } : {}),
  };
}
const studyKey = (id, part) => id + "-" + part;
function skillsPracticed() {
  return topics
    .flatMap((t, id) =>
      t[4].map((_, part) => ({
        id,
        part,
        record: db.studied?.[studyKey(id, part)],
      })),
    )
    .filter((x) => x.record);
}
function studyPage() {
  const used = skillsPracticed();
  const dueNow = used
    .filter((x) => x.record.due <= day())
    .sort((x, y) => x.record.due.localeCompare(y.record.due));
  const next = dueNow[0];
  page(
    `<div class="wrap library"><div class="line"><h1>Estudar</h1><span class="tag change">${used.length}/${topics.reduce((n, t) => n + t[4].length, 0)} técnicas</span></div>
 ${focusLink()}${coachCard()}${practiceStrip()}${libraryTools()}
 ${next ? `<button class="due" onclick="studyLesson(${next.id},${next.part})">${dueNow.length} para revisar · ${topics[next.id][4][next.part][0]} →</button>` : ""}
 <label class="finder">${mark("search")}<input type="search" placeholder="Buscar técnica ou assunto" aria-label="Buscar técnica ou assunto" oninput="findTechnique(this.value)" id="studyFind" autocomplete="off"></label>
 <div id="studyResults" class="options" hidden></div>
 <div id="libraryList"><div class="filters libraryTabs">${["Tudo", "Operações", "Avançado", "Novas"].map((title, i) => `<button aria-pressed="${!i}" onclick="filterSubjects(${i})">${title}</button>`).join("")}</div><div class="subjects">${[
   8, 9, 12, 10, 11, 0, 1, 2, 3, 4, 7, 5, 6,
 ]
   .map((id) => {
     const [title, symbol, desc, , parts] = topics[id];
     const done = used.filter((x) => x.id === id).length;
     const first = parts.findIndex((_, j) => !db.studied?.[studyKey(id, j)]);
     return `<button data-topic="${id}" style="--tint:${colors[[0, 1, 2, 3, 1, 4, 2, 3, 4, 0, 1, 2, 3][id]]}" onclick="studyLesson(${id},${Math.max(0, first)})"><span class="mathGlyph">${symbol || icon(1)}</span><div><b>${title}</b><small>${desc}</small></div><span class="subjectCount">${done === parts.length ? "✓" : done + "/" + parts.length}</span>›</button>`;
   })
   .join("")}</div>
 <button class="mix" onclick="mixStudy()">${mark("target")}<div>Misturar técnicas<small>5 exercícios · escolha o atalho</small></div>→</button>
 </div><button class="mix" onclick="teacherPage()">${mark("teacher")}<div>Professor virtual<small>Veja a explicação dos seus erros</small></div>→</button><button class="mix" onclick="animatedLesson()">${mark("book")}<div>Aula animada<small>Acompanhe o cálculo passo a passo</small></div>→</button><details><summary>Como estudar para ganhar rapidez?</summary>
 <p>Faça uma tentativa antes de revelar os passos. Depois pratique sem consultar o exemplo. Quando acertar com consistência, compare o tempo dos acertos no mesmo nível.</p>
 <p>O Soma sugere revisões após 1, 3 e 7 dias. Os intervalos e o critério de 4 acertos em 5 são escolhas do app.</p>
 <p>Fontes de estudo</p><ul>
 <li>Institute of Education Sciences, EUA. Organizing Instruction and Study to Improve Student Learning (2007). Exemplos resolvidos, testes de memória e espaçamento.</li>
 <li>Education Endowment Foundation, Reino Unido. Improving Mathematics in Key Stages 2 and 3. Uso de representações visuais para compreender operações.</li>
 <li>Rohrer e Taylor (2007). The shuffling of mathematics problems improves learning. Prática espaçada e misturada.</li></ul></details></div>`,
    "estudar",
  );
}
function studyLesson(id, part = 0) {
  const [name, , , i, parts] = topics[id],
    [, tip] = parts[part];
  const previous = db.studied?.[studyKey(id, part)];
  page(
    `<div class="wrap lesson"><div class="line"><button class="ghost" onclick="studyPage()">← Estudar</button>${lessonStar(studyKey(id, part))}</div>
 <h1>${name}</h1>
 ${id === 4 ? '<button class="ghost" onclick="beadLab()">Ábaco animado →</button>' : id === 2 ? '<button class="ghost" onclick="factorPage()">Treinar ×7 e ×8 →</button>' : ""}
 ${studyTabs(id, part)}
 <p>${tip}</p>
 ${id === 10 ? '<button class="ghost" onclick="powersPage()">Abrir cartões de memória</button>' : id === 7 ? '<button class="ghost" onclick="logicPage()">Escada de lógica →</button>' : ""}
 <div id="walk" class="panel center"></div>
 <div class="drill"><h2>Agora é sua vez</h2><p>Resolva 5 questões sem consultar a dica. Priorize os acertos. O relógio mede seu tempo sem limitar a resposta.</p>
 ${previous ? `<p>Última série · ${previous.score}/5 · ${levels[previous.level]}<br>${previous.due <= day() ? "Hora de revisar" : "Revisão em " + previous.due.split("-").reverse().join("/")}</p>` : ""}
 <label class="line">Nível<select id="practiceLevel">${levels.map((v, j) => `<option value="${j}" ${j === (previous?.level ?? difficulty(i)) ? "selected" : ""}>${v}</option>`).join("")}</select></label>
 <button class="cta" onclick="practiceTechnique(${id},${part},+$('practiceLevel').value)">Praticar agora →</button></div>
 </div>`,
    "estudar",
  );
  showExample(id, part, 0, teachingExample(id, part, 0, true));
}
function anotherExample(id, part) {
  if (id === -1) return showExample(id, part, 0, blockExample(part));
  const prior = $("walk").example.text;
  let next;
  for (let n = 0; n < 24; n++) {
    next = teachingExample(id, part, +$("practiceLevel").value);
    if (next.text !== prior) break;
  }
  showExample(id, part, 0, next);
  $("walk").scrollIntoView({ block: "nearest" });
}
function showExample(id, part, step, example = $("walk").example) {
  stopLesson();
  $("walk").example = example;
  const { text, steps, frames, lines, partial } = example;
  $("walk").innerHTML =
    `<div class="line"><span class="tag change">Exemplo</span><small>${step + 1} de ${steps.length}</small></div>
 ${stepControls(id, part, step, steps.length)}
 <h2 class="${text.length > 22 ? "longExample" : ""}">${text}</h2>
 ${example.bridge ? bridgeView(example.bridge, step) : example.blocks ? blockDiagram(example.blocks, step) : workedVisual(example, step)}${lines ? lineDiagram(lines, step) : ""}
 ${partial ? `<div class="partial"><small>Resultado da direita para a esquerda</small><strong>${step < partial.length - 1 ? "…" : ""}${partial[step]}</strong></div>` : ""}
 ${frames ? boardMarkup() : ""}
 <div class="stepText" aria-live="polite"><div>${stepCaption(String(steps[step]))}</div></div>
 <button class="moreExample" onclick="anotherExample(${id},${part})">↻ Outro exemplo</button>`;
  if (frames) {
    const size = String(Math.max(...frames)).length;
    resetBoard(size);
    digits = String(frames[step]).padStart(size, "0").split("").map(Number);
    board();
  }
}
function practiceTechnique(id, part, level) {
  series(-21, topics[id][3], {
    lesson: id,
    part,
    level,
    displayed: $("walk")?.example?.text,
  });
}
function mixStudy() {
  const known = skillsPracticed();
  const set =
    known.length >= 2
      ? known
      : [
          { id: 0, part: 0 },
          { id: 1, part: 0 },
          { id: 2, part: 0 },
          { id: 3, part: 0 },
          { id: 6, part: 0 },
        ];
  const pool = shuffled(set);
  special(
    -21,
    Array.from({ length: 5 }, (_, j) => {
      const { id, part } = pool[j % pool.length],
        i = topics[id][3];
      return { i, lesson: id, part, level: difficulty(i) };
    }),
    { mixed: true },
  );
}
function studyAverage(s) {
  const hits = s.results.filter((x) => x.ok);
  return hits.length
    ? hits.reduce((a, x) => a + x.seconds, 0) / hits.length
    : null;
}
function finishStudy(s) {
  if (s.mixed) return;
  const key = studyKey(s.lesson, s.part);
  db.studied ??= {};
  const last = (s.previous = db.studied[key]);
  const same = last?.level === s.level;
  const interval =
    s.score < 4 || !same || last.score < 4
      ? 0
      : Math.min(2, last.interval + Number(last.due <= day()));
  db.studied[key] = {
    level: s.level,
    score: s.score,
    avg: studyAverage(s),
    interval,
    due:
      s.score >= 4 && same && last.score >= 4 && last.due > day()
        ? last.due
        : day(-[1, 3, 7][interval]),
  };
}
function studyResult(s) {
  const avg = studyAverage(s),
    prior = s.previous;
  const time = (v) => v.toFixed(1).replace(".", ",") + " s";
  const comparison =
    prior && prior.level === s.level && prior.avg != null && avg != null
      ? `<p>Última série neste nível · ${prior.score}/5 · ${time(prior.avg)} por acerto</p>`
      : "";
  const review = s.mixed
    ? ""
    : `<p>Revisão sugerida em ${db.studied[studyKey(s.lesson, s.part)].due.split("-").reverse().join("/")}.</p>`;
  return `<div class="note">${avg == null ? "" : `<b>${time(avg)} por acerto</b>`}${comparison}<p>${s.score < 4 ? "Reveja os passos e pratique sem pressa." : "Mantenha a precisão ao tentar reduzir o tempo."}</p>${review}<div class="choices"><button class="ghost" onclick="studyPage()">Estudar</button>${s.mixed ? "" : `<button class="ghost" onclick="studyLesson(${s.lesson},${s.part})">Rever técnica</button>`}</div></div>`;
}
function findTechnique(value) {
  const clean = (text) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/×/g, "x");
  const terms = clean(value).trim().split(/\s+/);
  const active = !!terms[0];
  $("libraryList").hidden = active;
  $("studyResults").hidden = !active;
  if (!active) return;
  const matches = topics
    .flatMap(([name, , , i, parts], id) =>
      parts.map(([title, tip], part) => {
        const aliases = [
          "adicao",
          "subtrair",
          "vezes",
          "dividir",
          "soroban",
          "fracao",
          "percentual",
          "raciocinio",
          "40",
          "41 vedica",
          "42 memoria potencias",
          "44 raiz",
          "45 multiplicacao tres digitos",
        ][id];
        const key = clean(
          `${name} ${aliases} ${title} ${tip} ${id === 2 && part >= 5 ? "tabuada multiplicar por x" + bridges[part - 5][0] : ""}`,
        );
        if (!terms.every((t) => key.includes(t))) return "";
        return `<button onclick="studyLesson(${id},${part})"><div>${title}<small>${name}</small></div>›</button>`;
      }),
    )
    .filter(Boolean);
  for (const [name, desc, fn, num] of newActivities.filter((x) =>
    [42, 43, 46, 47].includes(x[3]),
  )) {
    if (terms.every((t) => clean(name + " " + num + " " + desc).includes(t)))
      matches.push(
        `<button onclick="${fn}"><div>${name}<small>${desc}</small></div>›</button>`,
      );
  }
  $("studyResults").innerHTML =
    matches.join("") ||
    "<p>Nenhuma técnica encontrada. Tente “dobro” ou “25”.</p>";
}
function studyTabs(id, part) {
  const parts = topics[id][4];
  return `<div class="filters techniques">${parts.map(([label], j) => `<button aria-pressed="${j === part}" onclick="studyLesson(${id},${j})">${db.studied?.[studyKey(id, j)] ? "✓ " : ""}${label}</button>`).join("")}</div>`;
}

function filterSubjects(group) {
  const lists = [
    null,
    [0, 1, 2, 3, 4, 5, 6],
    [7, 8, 9, 10, 11, 12],
    [9, 10, 11, 12],
  ];
  document
    .querySelectorAll(".libraryTabs button")
    .forEach((el, j) => el.setAttribute("aria-pressed", j === group));
  for (const b of document.querySelectorAll(".subjects button")) {
    b.hidden = group !== 0 && !lists[group].includes(+b.dataset.topic);
  }
}
