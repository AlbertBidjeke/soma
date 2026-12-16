function series(mode, i, extra = {}, count = 5) {
  special(
    mode,
    Array.from({ length: count }, () => ({ i })),
    extra,
  );
}
function flashPage() {
  area(
    "Flash Anzan",
    `<section class="panel"><h2>Some de cabeça</h2><p>Um número por vez. Guarde o total parcial e digite a soma no fim. O contador indica quando o mesmo número aparece duas vezes.</p>
 <label class="choice">Parcelas<select id="terms"><option>3</option><option>5</option><option>8</option><option>10</option></select></label>
 <label class="choice">Dígitos<select id="widthNum"><option>1</option><option>2</option><option>3</option></select></label>
 <label class="choice">Por número<select id="flashPace"><option value="2000">2 s</option><option value="1000">1 s</option><option value="500">0,5 s</option></select></label>
 <button class="cta" onclick="series(-9,0,{terms:+$('terms').value,pace:+$('flashPace').value,level:+$('widthNum').value-1})">Começar 5 rodadas →</button></section>`,
  );
}
function flashQuestion(s) {
  const frames = Array.from({ length: s.terms }, () =>
    rand(10 ** s.level, 10 ** (s.level + 1) - 1),
  );
  const ans = String(frames.reduce((a, b) => a + b, 0));
  return {
    i: 0,
    flash: true,
    frames,
    ans,
    level: s.level,
    pace: s.pace,
    duration: s.terms * s.pace,
    text: "Qual é a soma?",
    topic: "Flash Anzan",
    why: frames.join(" + ") + " = " + ans,
  };
}
function tablePairs(base) {
  const list = [];
  for (let a = 1; a <= 12; a++)
    for (let b = a; b <= 12; b++) {
      if (base && base !== a && base !== b) continue;
      const key = a + "x" + b,
        f = db.facts?.[key];
      const weight = !f
        ? 2
        : f.streak === 0
          ? 9
          : Math.max(0.1, 3 / (1 + f.streak) + (f.ms > 5000 ? 4 : 0));
      list.push({ a: base || a, b: base === b ? a : b, key, weight, f });
    }
  return list;
}
function tablesPage(base = 0) {
  const pairs = tablePairs(base),
    hard = pairs.filter((p) => p.f).sort((x, y) => y.weight - x.weight);
  area(
    "Tabuada inteligente",
    `<section class="panel"><label class="line">Treinar<select onchange="tablesPage(+this.value)"><option value="0">Todas</option>${Array.from({ length: 12 }, (_, i) => `<option ${base === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select></label>
 ${focusLink()}<p>Treine de 1 a 12. Damos mais chances aos pares errados e aos que levaram mais de cinco segundos. A ordem dos fatores não muda o histórico.</p>
 <h2>${pairs.filter((p) => p.f?.streak >= 3).length} de ${pairs.length} pares firmes</h2>
 <small>Três acertos seguidos no mesmo par.</small>
 ${hard
   .slice(0, 5)
   .map(
     (p) =>
       `<div class="line skilltime"><b>${p.a} × ${p.b}</b><small>${p.f.hits}/${p.f.total} · ${(p.f.ms / 1000).toFixed(1)} s</small></div>`,
   )
   .join("")}
 <button class="cta" onclick="series(-10,0,{base:${base}},10)">Treinar 10 contas →</button></section>`,
  );
}
function tableQuestion(s) {
  const last = s.qs.slice(Math.max(0, s.pos - 2), s.pos).map((x) => x.fact);
  const base = s.focusPair && !s.base ? (s.pos % 2 ? 8 : 7) : s.base;
  const pairs = tablePairs(base).filter((p) => !last.includes(p.key));
  let r = Math.random() * pairs.reduce((a, p) => a + p.weight, 0);
  const { a, b, key } = pairs.find((p) => (r -= p.weight) <= 0) || pairs[0];
  if ([7, 8].includes(a) || [7, 8].includes(b)) {
    const factor = [7, 8].includes(a) ? a : b;
    const ex = factorExample(factor === a ? b : a, factor === 7 ? 0 : 2);
    return {
      i: 0,
      fact: key,
      level: 0,
      text: `${a} × ${b}`,
      ans: ex.ans,
      topic: "Tabuada",
      steps: ex.steps,
      why: ex.steps.join(" "),
    };
  }
  const pivot = b === 1 ? 1 : b <= 5 ? 2 : b < 10 ? 5 : 10;
  return {
    i: 0,
    fact: key,
    level: 0,
    text: a + " × " + b,
    ans: String(a * b),
    topic: "Tabuada",
    why: `${a} × ${pivot} = ${a * pivot}. Some mais ${b - pivot} grupos de ${a} para obter ${a * b}.`,
  };
}
function duelPage() {
  area(
    "Supere sua marca",
    `<section class="panel"><h2>5 contas por tentativa</h2><p>Compare com sua última série no mesmo nível. Primeiro vale a precisão. Com acertos iguais, vence o menor tempo ativo. Cada tentativa tem as mesmas cinco operações, com números novos.</p>
 ${levels
   .map((level, i) => {
     const last = db.duels?.[i];
     return `<button class="duel" onclick="series(-11,0,{level:${i}})"><div>${level}<small>${last ? last.hits + "/5 · " + (last.ms / 1000).toFixed(1) + " s" : "Defina sua primeira marca"}</small></div>→</button>`;
   })
   .join("")}</section>`,
  );
}
function duelResult(s) {
  const log = (db.duels ??= [null, null, null]),
    old = log[s.level];
  const ms = Math.round(s.activeMs);
  const won =
    old && (s.score > old.hits || (s.score === old.hits && ms < old.ms));
  log[s.level] = { ms, hits: s.score };
  save();
  return `<div class="note"><b class="change">${!old ? "Primeira marca salva" : won ? "Você superou sua marca!" : s.score === old.hits && ms === old.ms ? "Empate" : "Tente outra vez"}</b><p>${old ? "Anterior · " + old.hits + "/5 em " + (old.ms / 1000).toFixed(1) + " s<br>" : ""}Agora · ${s.score}/5 em ${(ms / 1000).toFixed(1)} s</p><button class="ghost" onclick="duelPage()">Novo desafio</button></div>`;
}
function moneyPage() {
  area(
    "Matemática financeira",
    `<section class="panel"><h2>Seu dinheiro no dia a dia</h2><p>Resolva uma compra com desconto, compare parcelas, calcule juros simples e compostos e planeje uma reserva.</p><p>Use valores inteiros em reais, sem digitar o símbolo da moeda. Os exemplos de investimento usam taxas hipotéticas, sem taxas administrativas nem impostos.</p><button class="cta" onclick="series(-12,4,{level:difficulty(4)})">Praticar 5 situações →</button></section>`,
  );
}
function finance(k, level) {
  const x = rand(2, 9) * (1 + level),
    p = 100 * x,
    r = rand(1, 4) * 5,
    m = rand(2, 6);
  const make = (topic, text, value, steps) => ({
    i: 4,
    level,
    money: true,
    topic,
    text,
    ans: String(value),
    steps,
    why: steps.join(" "),
    tip: steps[0],
  });
  switch (k) {
    case 0:
      return make(
        "Desconto",
        `Um produto de R$ ${p} tem ${r}% de desconto. Quanto você paga?`,
        p - x * r,
        [
          `Encontre ${r}% do preço original.`,
          `${p} × ${r} ÷ 100 = ${x * r}.`,
          `Subtraia o desconto. ${p} − ${x * r} = ${p - x * r}.`,
        ],
      );
    case 1:
      return make(
        "Parcelamento",
        `Uma bicicleta custa R$ ${m * p} à vista ou ${m} parcelas de R$ ${p + r}. Quanto a mais custa parcelar?`,
        m * r,
        [
          "Multiplique a parcela pelo número de meses.",
          `${p + r} × ${m} = ${m * (p + r)}.`,
          `Desconte o preço à vista. ${m * (p + r)} − ${m * p} = ${m * r}.`,
        ],
      );
    case 2:
      return make(
        "Juros simples",
        `Um empréstimo de R$ ${p} cobra juros simples de 2% ao mês. Quanto você paga só de juros em ${m} meses?`,
        2 * x * m,
        [
          "Calcule sempre sobre o valor inicial.",
          `Juros por mês = ${p} × 0,02 = ${2 * x}.`,
          `Em ${m} meses são ${m} × ${2 * x} = ${2 * x * m}.`,
        ],
      );
    case 3:
      return make(
        "Juros compostos",
        `Você investe R$ ${p} a 10% ao ano, com juros compostos. Qual será o saldo após dois anos?`,
        121 * x,
        [
          "Multiplique o saldo de cada ano por 1,10.",
          `Após um ano, ${p} × 1,10 = ${110 * x}.`,
          `Após dois, ${110 * x} × 1,10 = ${121 * x}.`,
        ],
      );
    default:
      return make(
        "Reserva",
        `Você já tem R$ ${p}. Para chegar a R$ ${p + m * r} em ${m} meses sem juros, quanto deve guardar por mês?`,
        r,
        [
          "Descubra quanto falta.",
          `${p + m * r} − ${p} = ${m * r}.`,
          `Divida pelos meses. ${m * r} ÷ ${m} = ${r}.`,
        ],
      );
  }
}
function reasoning(q) {
  if (q.snapshot)
    return [
      "Leia a primeira linha. " + q.ans.slice(0, q.ans.length / 2),
      "Agora a segunda. " + q.ans.slice(q.ans.length / 2),
      "Junte as linhas sem trocar os dígitos. " + q.ans,
    ];
  if (q.steps) return q.steps;
  if (q.frames) {
    let total = 0;
    return q.frames.map((x) => {
      const before = total;
      total += x;
      return `${before} + ${x} = ${total}.`;
    });
  }
  const nums = q.text.match(/\d+/g)?.map(Number) || [];
  const [a, b] = nums;
  if (q.i === 0 && nums.length === 2) {
    if (q.text.includes("×")) {
      const pivot = b > 10 ? 10 : Math.ceil(b / 2);
      return [
        `Separe ${b} em ${pivot} + ${b - pivot}.`,
        `${a} × ${pivot} = ${a * pivot} e ${a} × ${b - pivot} = ${a * (b - pivot)}.`,
        `Some os produtos. ${a * pivot} + ${a * (b - pivot)} = ${a * b}.`,
      ];
    }
    if (q.text.includes("÷")) {
      const tens = 10 * Math.floor(Number(q.ans) / 10);
      return [
        `Busque quantos grupos de ${b} cabem em ${a}.`,
        `${tens} grupos dão ${tens * b}. Sobram ${a - tens * b}, mais ${Number(q.ans) - tens} grupos.`,
        q.why,
      ];
    }
    return [
      "Arredonde o segundo número para facilitar a conta.",
      q.why,
      `Confira pela operação inversa. ${q.ans} ${q.text.includes("+") ? "−" : "+"} ${b} = ${a}.`,
    ];
  }
  if (q.i === 1)
    return [
      `Primeiro resolva a conta ou identifique o número. O alvo é ${q.ans}.`,
      q.why,
      ...q.ans
        .split("")
        .map(
          (x, j) =>
            `Na casa de valor ${10 ** (q.ans.length - j - 1)}, use ${x >= 5 ? "a peça superior e " : ""}${x % 5} inferiores.`,
        ),
    ];
  if (q.i === 2) {
    const at = q.ans.split("").findIndex((v, j) => v !== q.last?.[j]);
    return [
      at >= 0
        ? `A primeira diferença está na posição ${at + 1}.`
        : "Confira se há dígitos extras no fim.",
      q.why,
      "Leia cada bloco em voz baixa e depois junte os blocos na mesma ordem.",
    ];
  }
  return [
    q.tip ||
      (q.text.includes("…")
        ? "Compare números consecutivos e procure o padrão dos saltos."
        : "Identifique a quantidade pedida e separe os dados úteis."),
    ...q.why.split(/(?<=\.)\s+/),
    `O resultado é ${q.ans}.`,
  ];
}
function correction(q) {
  if (q.picks || !q.last || q.i === 2) return "";
  const guess = Number(q.last),
    target = Number(q.ans);
  const [a, b] = q.text.match(/\d+/g)?.map(Number) || [];
  if (q.topic === "Desconto" && guess === a - target)
    return "Você calculou o desconto. Falta subtrair esse valor do preço inicial.";
  if (q.topic === "Juros simples" && guess === a + target)
    return "Sua resposta inclui o capital inicial. A pergunta pede apenas os juros.";
  if (q.topic === "Juros compostos" && guess === (a * 12) / 10)
    return "Esse resultado corresponde a juros simples. No segundo ano, use o saldo atualizado.";
  if (q.frames && q.frames.includes(target - guess))
    return (
      "A diferença bate com uma das parcelas. Confira se deixou de somar " +
      (target - guess) +
      "."
    );
  if (q.i === 0 && q.text.includes("×") && Math.abs(target - guess) === a)
    return (
      "A diferença equivale a um grupo de " +
      a +
      ". Confira se contou exatamente " +
      b +
      " grupos."
    );
  if (q.i === 1 && !q.frames) {
    const wrong = String(guess).padStart(q.rods || 4, "0"),
      correct = q.ans.padStart(q.rods || 4, "0");
    const j = [...correct].findIndex((v, i) => v !== wrong[i]);
    if (j >= 0 && wrong.length === correct.length)
      return (
        "Confira a coluna de valor " +
        10 ** (correct.length - j - 1) +
        ". Você marcou " +
        wrong[j] +
        " e precisava de " +
        correct[j] +
        "."
      );
  }
  return guess === target
    ? "Confira os zeros no começo da resposta."
    : "Sua resposta ficou " +
        Math.abs(target - guess) +
        (guess > target ? " acima" : " abaixo") +
        " do resultado.";
}
function lessonHelp(q) {
  const advice = correction(q);
  return `${advice ? '<p class="change">' + advice + "</p>" : ""}<ol class="steps">${reasoning(
    q,
  )
    .map((t) => `<li>${t}</li>`)
    .join("")}</ol>`;
}
function teacherPage(j = 0) {
  const q = db.errors[j];
  if (!q) {
    const weak = priorities()[0];
    return area(
      "Professor virtual",
      `<section class="panel"><h2>Nenhum erro pendente</h2><p>Ao errar, você poderá rever o raciocínio em etapas e tentar de novo. Comece por ${names[weak]}.</p><button class="cta" onclick="start(${weak})">Praticar →</button></section>`,
    );
  }
  area(
    "Professor virtual",
    `<section class="panel"><div class="line"><button class="ghost" onclick="teacherPage(${j - 1})" ${j === 0 ? "disabled" : ""}>‹</button><b>Erro ${j + 1} de ${db.errors.length}</b><button class="ghost" onclick="teacherPage(${j + 1})" ${j + 1 >= db.errors.length ? "disabled" : ""}>›</button></div>
 <h2>${q.text}</h2>${q.search ? searchBoard(q) : ""}${q.size ? spatialResult(q, q.last) : `<p>${q.last ? "Você respondeu " + displayAnswer(q, q.last) + " · " : ""}Resposta correta · ${displayAnswer(q, q.ans)}</p>`}${lessonHelp(q)}<button class="cta" onclick="special(-2,[db.errors[${j}]])">Tentar de novo →</button><p>Explicações locais, sem enviar suas respostas à internet.</p></section>`,
  );
}
