// Stable catalog IDs. A saved exercise carries everything needed for offline review.
const drills = [
  ["Cálculo em cadeia", "Guarde o total a cada passo", "infinity"],
  ["Reconhecimento instantâneo", "Escolha em até 3 segundos", "speed"],
  ["Duelo de técnicas", "Dois atalhos para ×7 ou ×8", "times"],
  ["Decimais", "Quatro operações com vírgula", "estimate"],
  ["Multiplicação cruzada", "Produtos de até três dígitos", "times"],
  ["Revisar contas lentas", "Acertos acima de 5 segundos", "speed"],
  ["Números longos", "Memorize de 8 a 12 dígitos", "blocks"],
  ["Cálculo reverso", "Descubra o termo que falta", "target"],
  ["Pirâmides", "Complete a soma dos vizinhos", "blocks"],
  ["Dedução", "Ordene pessoas pelas pistas", "catalog"],
  ["Memória de trabalho", "Guarde, calcule e relembre", "abacus"],
  ["Câmbio mental", "Converta valores com taxas simuladas", "wallet"],
  ["Descontos em série", "Dois descontos na mesma compra", "wallet"],
  ["Preço por unidade", "Compare embalagens", "estimate"],
  ["Rentabilidade", "Juros simples e compostos", "graph"],
  ["Na estrada", "Estime tempo, distância e velocidade", "speed"],
  ["Missão do dia", "Meta pessoal com bônus de XP", "star"],
  ["Sobrevivência", "Três vidas e dificuldade crescente", "trophy"],
  ["Relâmpago", "Um minuto de cálculo", "speed"],
];
const decimalText = (n) => (Number(n) / 100).toFixed(2).replace(".", ",");
function productSteps(a, b) {
  const x = [...String(a)].reverse(),
    y = [...String(b)].reverse(),
    steps = [];
  let carry = 0;
  for (let k = 0; k < x.length + y.length - 1; k++) {
    let parts = [],
      sum = carry;
    x.forEach((digit, j) => {
      if (y[k - j] != null) {
        sum += digit * y[k - j];
        parts.push(digit + " × " + y[k - j]);
      }
    });
    const last = k === x.length + y.length - 2;
    steps.push(
      parts.join(" + ") +
        (carry ? " + " + carry : "") +
        " = " +
        sum +
        ". Escreva " +
        (last ? sum : sum % 10) +
        (!last && sum >= 10 ? " e leve " + Math.floor(sum / 10) : "") +
        ".",
    );
    carry = Math.floor(sum / 10);
  }
  return [...steps, `Produto final · ${a} × ${b} = ${a * b}.`];
}
function crossLesson() {
  studyScreen(
    "Multiplicação cruzada",
    `<section class="panel"><h2>47 × 36</h2><p>Comece à direita. Multiplique as unidades, cruze dezenas com unidades e termine com as dezenas. Some o que levou na etapa anterior.</p><ol class="steps">${productSteps(
      47,
      36,
    )
      .map((t) => `<li>${t}</li>`)
      .join(
        "",
      )}</ol><p>Com três dígitos, percorra as cinco diagonais. A central tem três produtos.</p><button class="cta" onclick="drillPage(69)">Praticar →</button></section>`,
  );
}
function drillQuestion(id, level, j = 0, option = 7) {
  const a = rand(3, 9),
    b = rand(2, 9),
    x = rand(12, 29 + 30 * level),
    topic = drills[id - 65][0];
  const make = (i, text, answer, steps, extra = {}) => ({
    i,
    level,
    topic,
    text,
    ans: String(answer),
    steps,
    why: steps.join(" "),
    ...extra,
  });
  const calc = (op) => ({ ...question(0, op, level), level, topic });
  switch (id) {
    case 65: {
      let total = x,
        sequence = [String(x)],
        steps = [];
      for (let k = 0; k < 3 + level; k++) {
        const n = rand(2, 9),
          sign = k === 1 ? "×" : total > n && k % 2 === 0 ? "−" : "+";
        const move = sign + " " + (sign === "×" ? 2 : n),
          old = total;
        total = sign === "×" ? total * 2 : sign === "−" ? total - n : total + n;
        steps.push(old + " " + move + " = " + total + ".");
        sequence.push(move);
      }
      return make(2, "Qual foi o total?", total, steps, {
        sequence,
        duration: sequence.length * (2000 - level * 250),
      });
    }
    case 66:
      return calc(rand(0, 3));
    case 68: {
      const u = x * (level ? 1 : 10) + 100 * level,
        v = b * (level ? 3 : 10),
        op = j % 4;
      const left = [u, u + v, u, u * b][op],
        right = op < 2 ? decimalText(v) : b,
        result = [u + v, u, u * b, u][op];
      return make(
        4,
        `${decimalText(left)} ${signs[op]} ${right}`,
        result,
        [
          `Em centésimos, ${left} ${signs[op]} ${op < 2 ? v : b} = ${result}.`,
          `Divida por 100 para voltar a ${decimalText(result)}.`,
        ],
        { decimal: true },
      );
    }
    case 69: {
      const m = level ? rand(101, 349) : x,
        n = level === 2 ? rand(101, 249) : rand(12, 49);
      return make(0, m + " × " + n, m * n, productSteps(m, n));
    }
    case 71: {
      const blocks = Array.from({ length: 4 + level }, () =>
        String(rand(0, 99)).padStart(2, "0"),
      );
      return make(
        2,
        "Digite na ordem, sem espaços",
        blocks.join(""),
        ["Pares na ordem · " + blocks.join(" · ")],
        { chunks: true, duration: 8000 + level * 1000 },
      );
    }
    case 72: {
      const op = j % 4,
        result = [x + b, x - b, x * b, x][op],
        left = op === 3 ? x * b : x;
      return make(3, `? ${signs[op]} ${b} = ${result}`, left, [
        `Use a inversa. ${result} ${signs[op ^ 1]} ${b} = ${left}.`,
      ]);
    }
    case 73: {
      const c = rand(1, 9) + level * 10,
        rows = [a + 2 * b + c, a + b, b + c, a, b, c],
        gap = [0, rand(1, 2), rand(3, 5)][level],
        answer = rows[gap];
      rows[gap] = "?";
      return make(
        3,
        "Some os dois vizinhos de baixo",
        answer,
        [
          `Base · ${a}, ${b}, ${c}.`,
          `Meio · ${a + b} e ${b + c}.`,
          `Topo · ${a + 2 * b + c}.`,
        ],
        { pyramid: rows },
      );
    }
    case 74: {
      const names = shuffled(["Ana", "Bia", "Caio", "Davi", "Eva"]).slice(
          0,
          3 + level,
        ),
        who = rand(0, names.length - 1);
      const clues = shuffled(
        names
          .slice(1)
          .map((p, k) =>
            rand(0, 1)
              ? `${p} chegou depois de ${names[k]}.`
              : `${names[k]} chegou antes de ${p}.`,
          ),
      );
      return make(
        3,
        `${clues.join(" ")} Qual a posição de ${names[who]}?`,
        who + 1,
        ["Ordem de chegada · " + names.join(" → ") + "."],
      );
    }
    case 75: {
      const digits = rand(10 ** (level + 1), 10 ** (level + 2) - 1);
      return make(
        2,
        x + " + " + b,
        digits,
        [`${x} + ${b} = ${x + b}. Os dígitos eram ${digits}.`],
        { intermediate: x + b, duration: 3000 },
      );
    }
    case 76: {
      const rate = [500, 550, 525][level],
        amount = (level ? 4 : 1) * a;
      return make(
        4,
        `Câmbio simulado de R$ ${decimalText(rate)} por dólar. Quanto valem US$ ${amount} em reais?`,
        (amount * rate) / 100,
        [
          `Multiplique ${amount} por ${decimalText(rate)}. Você obtém R$ ${(amount * rate) / 100}.`,
        ],
      );
    }
    case 77: {
      const price = 400 * a,
        p = [10, 20, 25][level],
        r = [10, 15, 5][level],
        mid = (price * (100 - p)) / 100,
        final = (mid * (100 - r)) / 100;
      return make(
        4,
        `R$ ${price} com ${p}% de desconto e depois mais ${r}%. Quanto pagar em reais?`,
        final,
        [
          `Primeiro restam R$ ${mid}.`,
          `Tire ${r}% desse novo preço. Sobram R$ ${final}.`,
        ],
      );
    }
    case 78: {
      const u = a + level * 10,
        v = u + (rand(0, 1) ? 1 : -1),
        n = b + 2;
      return make(
        4,
        `${b} unidades por R$ ${b * u} ou ${n} por R$ ${n * v}. Qual é o menor preço unitário em reais?`,
        Math.min(u, v),
        [`${b * u} ÷ ${b} = ${u}.`, `${n * v} ÷ ${n} = ${v}. Escolha o menor.`],
      );
    }
    case 79: {
      const capital = a * 400,
        rate = [10, 20, 5][level],
        first = (capital * rate) / 100,
        second = j % 2 ? ((capital + first) * rate) / 100 : first;
      return make(
        4,
        `R$ ${capital} a ${rate}% ao ano com juros ${j % 2 ? "compostos" : "simples"}. Quanto rende em dois anos, sem contar o capital?`,
        first + second,
        [
          `Primeiro ano · R$ ${first}.`,
          `No segundo, use a base de R$ ${j % 2 ? capital + first : capital}. Some ${first} + ${second} = ${first + second}.`,
        ],
      );
    }
    case 80: {
      const speed = (a + 2) * 10,
        hours = b + level,
        km = speed * hours,
        op = j % 3;
      return make(
        4,
        [
          `Arredonde ${km + rand(1, 4)} km à dezena mais próxima. A ${speed} km/h, quantas horas levará?`,
          `A ${speed} km/h por ${hours} horas, quantos km percorre?`,
          `${km} km em ${hours} horas. Qual a velocidade média em km/h?`,
        ][op],
        [hours, km, speed][op],
        [
          `${speed} km/h × ${hours} h = ${km} km. Divida a distância pelo tempo para achar a velocidade ou pela velocidade para achar o tempo.`,
        ],
      );
    }
    case 81:
      return option === 4
        ? tableQuestion({ focusPair: true, qs: [], pos: j })
        : calc(option);
    case 82:
      return {
        ...question(0, j % 4, Math.min(2, Math.floor(j / 4))),
        level: Math.min(2, Math.floor(j / 4)),
        topic,
      };
  }
}
