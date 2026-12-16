// Append only. The existing topic and technique indices are also the review keys in saved backups.
const moreLessons = [
  [
    [
      "Completar dezena",
      "Complete a próxima dezena do primeiro número com uma parte do segundo. Depois some só o que sobrou.",
      ({ pick, level, make }) => {
        const d = pick(2, 1, 7),
          x = pick(5, 2, 8 + 10 * level) * 10 - d,
          y = pick(7, d + 1, d + 8 + 10 * level);
        return make(`${x} + ${y}`, x + y, [
          `Para chegar a ${x + d}, acrescente ${d}.`,
          `Separe ${y} em ${d} + ${y - d}.`,
          `${x} + ${d} + ${y - d} = ${x + d} + ${y - d} = ${x + y}.`,
        ]);
      },
    ],
    [
      "Quase o dobro",
      "Se os números forem próximos, dobre o menor e acrescente a diferença.",
      ({ pick, level, make }) => {
        const x = pick(36, 11, 45 + 80 * level),
          d = pick(2, 1, 3 + 2 * level);
        return make(`${x} + ${x + d}`, 2 * x + d, [
          `${x + d} é ${x} mais ${d}.`,
          `O dobro de ${x} é ${2 * x}.`,
          `Some a diferença. ${2 * x} + ${d} = ${2 * x + d}.`,
        ]);
      },
    ],
  ],
  [
    [
      "Mesma distância",
      "Some a mesma quantidade aos dois números para arredondar o segundo. A distância entre os dois continua igual.",
      ({ pick, level, make }) => {
        const t = pick(4, 2, 8 + 9 * level) * 10,
          d = pick(2, 1, 5),
          x = pick(73, t + 3, t + 57 + 70 * level);
        return make(`${x} − ${t - d}`, x - t + d, [
          `Some ${d} a ${t - d} para obter ${t}.`,
          `Faça o mesmo com ${x}. ${x} + ${d} = ${x + d}.`,
          `Agora basta tirar ${t}. ${x + d} − ${t} = ${x - t + d}.`,
        ]);
      },
    ],
    [
      "A partir de 100",
      "Para subtrair de 100, tire cada algarismo de 9, exceto o último, que você tira de 10. O truque vale para outras potências de 10 quando a unidade é diferente de zero.",
      ({ pick, level, make }) => {
        const top = 10 ** (level + 2),
          y = pick(3, top / 100, top / 10 - 1) * 10 + pick(8, 1, 9);
        const n = Number(String(y).slice(0, -1)),
          u = y % 10;
        return make(`${top} − ${y}`, top - y, [
          `Separe ${top} em ${top - 10} + 10.`,
          `Nas dezenas, ${top / 10 - 1} − ${n} = ${top / 10 - 1 - n}. Nas unidades, 10 − ${u} = ${10 - u}.`,
          `Junte os valores. ${top - 10 - n * 10} + ${10 - u} = ${top - y}.`,
        ]);
      },
    ],
  ],
  [
    [
      "Vezes 99",
      "Multiplique por 100 e retire uma cópia do número original.",
      ({ pick, level, make }) => {
        const a = pick(26, 11, 34 + 60 * level);
        return make(`${a} × 99`, a * 99, [
          "Use 99 = 100 − 1.",
          `${a} × 100 = ${a * 100}.`,
          `Retire um grupo. ${a * 100} − ${a} = ${99 * a}.`,
        ]);
      },
    ],
    [
      "Dobro e metade",
      "Quando um fator é par, divida esse fator por 2 e dobre o outro. O produto se mantém e pode ficar bem mais simples.",
      ({ pick, level, make }) => {
        const a = pick(9, 3, 16 + level * 24) * 2,
          b = pick(1, 1, 3 + level) * 10 + 5;
        return make(`${a} × ${b}`, a * b, [
          `Metade de ${a} é ${a / 2}.`,
          `O dobro de ${b} é ${2 * b}.`,
          `A conta fica ${a / 2} × ${2 * b} = ${a * b}.`,
        ]);
      },
    ],
  ],
  [
    [
      "Dividir por 8",
      "Tire a metade três vezes. Cada etapa divide o valor anterior por 2.",
      ({ pick, level, make }) => {
        const x = pick(17, 5, 22 + 40 * level);
        return make(`${8 * x} ÷ 8`, x, [
          `Metade de ${8 * x} é ${4 * x}.`,
          `Metade de ${4 * x} é ${2 * x}.`,
          `A terceira metade é ${2 * x} ÷ 2 = ${x}.`,
        ]);
      },
    ],
    [
      "Dividir por 25",
      "Transforme o divisor em 100 multiplicando os dois números por 4. Para multiplicar por 4, dobre duas vezes.",
      ({ pick, level, make }) => {
        const x = pick(14, 5, 25 + 40 * level);
        return make(`${x * 25} ÷ 25`, x, [
          "25 × 4 = 100.",
          `Dobre ${25 * x} para obter ${50 * x}. Dobre de novo e chegue a ${100 * x}.`,
          `Agora divida por 100. ${100 * x} ÷ 100 = ${x}.`,
        ]);
      },
    ],
  ],
  [
    [
      "Somar 4",
      "Quando faltam peças inferiores para somar 4, use 5 − 1. Encoste a peça superior e afaste uma inferior na coluna das unidades.",
      ({ pick, level, make }) => {
        const n = pick(3, 1, 8 + level * 40) * 10 + pick(3, 1, 4);
        return make(
          `${n} + 4`,
          n + 4,
          [
            `Forme ${n} no soroban. Observe as unidades.`,
            `Encoste a peça superior em U. ${n} + 5 = ${n + 5}.`,
            `Afaste uma peça inferior em U. ${n + 5} − 1 = ${n + 4}.`,
          ],
          [n, n + 5, n + 4],
        );
      },
    ],
    [
      "Tirar 9",
      "Retire uma dezena e devolva uma unidade. Nos exemplos, a coluna das dezenas tem uma peça inferior ativa e a das unidades tem espaço para mais uma.",
      ({ pick, level, make }) => {
        const n =
          pick(0, 0, level * 9) * 100 + pick(4, 2, 4) * 10 + pick(6, 5, 8);
        return make(
          `${n} − 9`,
          n - 9,
          [
            `Forme ${n}. Separe 9 como 10 − 1.`,
            `Afaste uma peça inferior em D. ${n} − 10 = ${n - 10}.`,
            `Encoste uma inferior em U. ${n - 10} + 1 = ${n - 9}.`,
          ],
          [n, n - 10, n - 9],
        );
      },
    ],
  ],
  [
    [
      "Três quartos",
      "Junte metade e um quarto. Basta tirar a metade duas vezes e somar os dois valores encontrados.",
      ({ pick, level, make }) => {
        const a = pick(18, 4, 26 + 35 * level);
        return make(`3/4 de ${4 * a}`, 3 * a, [
          `Metade de ${4 * a} é ${2 * a}.`,
          `Metade de ${2 * a} é ${a}. Esse é um quarto.`,
          `Dois quartos mais um quarto dão ${2 * a} + ${a} = ${3 * a}.`,
        ]);
      },
    ],
    [
      "Quase o todo",
      "Se faltar apenas uma parte para completar o todo, calcule o valor dessa parte e tire do total.",
      ({ pick, level, make }) => {
        const d = pick(5, 5, 8 + level * 3),
          a = pick(7, 3, 18 + 25 * level);
        return make(`${d - 1}/${d} de ${d * a}`, a * (d - 1), [
          `Falta 1/${d} para completar o todo.`,
          `Uma parte vale ${d * a} ÷ ${d} = ${a}.`,
          `Retire essa parte. ${d * a} − ${a} = ${d * a - a}.`,
        ]);
      },
    ],
  ],
  [
    [
      "Encontrar 15%",
      "Some 10% com 5%. Para encontrar os 5%, tire a metade do valor dos 10%.",
      ({ pick, level, make }) => {
        const a = pick(8, 3, 15 + 25 * level);
        return make(`15% de ${20 * a}`, a * 3, [
          `10% de ${20 * a} são ${a * 2}.`,
          `5% são a metade de ${a * 2}, ou seja, ${a}.`,
          `15% são ${a * 2} + ${a} = ${a * 3}.`,
        ]);
      },
    ],
    [
      "Trocar a ordem",
      "Você pode trocar os números em uma porcentagem. Os dois cálculos multiplicam os mesmos valores e dividem por 100.",
      ({ pick, level, make }) => {
        const a = pick(18, 3, 35 + level * 24) * 2;
        return make(`${a}% de 50`, a / 2, [
          `Troque a ordem. ${a}% de 50 é igual a 50% de ${a}.`,
          "50% é a metade.",
          `${a} ÷ 2 = ${a / 2}.`,
        ]);
      },
    ],
  ],
];
moreLessons.forEach((parts, i) => topics[i][4].push(...parts));
topics.push([
  "Lógica",
  "?",
  "Padrões e operações inversas",
  3,
  [
    [
      "Saltos iguais",
      "Quando a diferença é constante, descubra o salto entre dois termos e confira se ele se repete.",
      ({ pick, level, make }) => {
        const a = pick(11, 3, 17 + 50 * level),
          d = pick(7, 2, 9 + level * 15);
        return make(
          `Saltos iguais. ${a}, ${a + d}, ${a + 2 * d}, ?`,
          a + 3 * d,
          [
            `${a + d} − ${a} = ${d}.`,
            `Confira o salto. ${a + 2 * d} − ${a + d} = ${d}.`,
            `Avance mais ${d}. ${a + 2 * d} + ${d} = ${a + 3 * d}.`,
          ],
        );
      },
    ],
    [
      "Alternância",
      "Procure dois saltos que se repetem em turnos. Localize o último e use o outro para avançar.",
      ({ pick, level, make }) => {
        const x = pick(4, 2, 20 + level * 25),
          a = pick(3, 2, 6 + level * 6),
          b = a + pick(2, 1, 6 + level * 4);
        const series = [x, x + a, x + a + b, x + 2 * a + b, x + 2 * a + 2 * b];
        return make(
          `Dois saltos alternados. ${series.join(", ")}, ?`,
          series[4] + a,
          [
            `Os dois primeiros saltos são +${a} e +${b}.`,
            `A ordem se repete. O último salto foi +${b}.`,
            `É a vez de +${a}. ${series[4]} + ${a} = ${series[4] + a}.`,
          ],
        );
      },
    ],
    [
      "Saltos crescentes",
      "Calcule as diferenças. Se os saltos crescem sempre pela mesma quantidade, some esse aumento ao último salto.",
      ({ pick, level, make }) => {
        const x = pick(2, 1, 12 + 20 * level),
          d = pick(3, 2, 8 + 5 * level),
          k = pick(2, 1, 4 + level * 3),
          last = x + 3 * d + 3 * k;
        return make(
          `Os saltos aumentam por um valor fixo. ${x}, ${x + d}, ${x + 2 * d + k}, ${last}, ?`,
          last + d + 3 * k,
          [
            `Os saltos são ${d}, ${d + k} e ${d + 2 * k}.`,
            `Cada salto aumenta ${k}. O próximo é ${d + 3 * k}.`,
            `Some ao último número. ${last} + ${d + 3 * k} = ${last + d + 3 * k}.`,
          ],
        );
      },
    ],
    [
      "Conta inversa",
      "Desfaça a última operação primeiro. Troque multiplicação por divisão e adição por subtração.",
      ({ pick, level, make }) => {
        const x = pick(12, 3, 20 + level * 40),
          a = pick(5, 2, 12 + level * 10),
          b = pick(3, 2, 5 + level * 2);
        return make(`(? + ${a}) × ${b} = ${(x + a) * b}`, x, [
          `A última operação foi multiplicar por ${b}.`,
          `Desfaça a multiplicação. ${(x + a) * b} ÷ ${b} = ${x + a}.`,
          `Retire ${a}. ${x + a} − ${a} = ${x}.`,
        ]);
      },
    ],
    [
      "Equilíbrio",
      "Os dois lados de uma igualdade devem ter o mesmo valor. Se uma parcela diminui, aumente a outra na mesma quantidade.",
      ({ pick, level, make }) => {
        const a = pick(48, 15, 65 + level * 90),
          b = pick(26, 10, 33 + level * 50),
          d = pick(3, 2, 9 + level * 2);
        return make(`${a} + ${b} = ${a - d} + ?`, b + d, [
          `Compare ${a} com ${a - d}.`,
          `A primeira parcela diminuiu ${d}. A segunda precisa aumentar ${d}.`,
          `${b} + ${d} = ${b + d}. Os dois lados valem ${a + b}.`,
        ]);
      },
    ],
  ],
]);
function neighborRule(factor) {
  return ({ pick, level, make }) => {
    const x = pick(47, 12 * 10 ** level, 98 * 10 ** level),
      mult = factor - 10;
    const digits = String(x).split("").map(Number).reverse();
    const steps = [],
      partial = [];
    let carry = 0,
      result = "";
    for (let j = 0; j < digits.length; j++) {
      const n = digits[j],
        right = digits[j - 1] || 0;
      const sum = mult * n + right + carry;
      const math = `${mult === 2 ? "2 × " : ""}${n} + ${right}${carry ? " + " + carry : ""} = ${sum}`;
      carry = Math.floor(sum / 10);
      result = String(sum % 10) + result;
      partial.push(result);
      steps.push(
        `${math}. Escreva ${sum % 10}${carry ? " e leve " + carry : ""}.`,
      );
    }
    const left = digits[digits.length - 1];
    steps.push(
      `À esquerda, ${left} + ${carry} = ${left + carry}. Junte com ${result} e obtenha ${x * factor}.`,
    );
    partial.push(String(left + carry) + result);
    return { ...make(`${x} × ${factor}`, x * factor, steps), partial };
  };
}
topics.push([
  "Atalhos avançados",
  "x²",
  "Linhas, Trachtenberg e quadrados",
  0,
  [
    [
      "Linhas japonesas",
      "Na multiplicação por linhas, cada grupo representa um algarismo. Conte os cruzamentos por diagonal, começando pelas unidades. Com muitos traços, use os produtos dos grupos.",
      ({ pick, level, make }) => {
        const digit = (v) => pick(v, 1, 3 + level * 2),
          a = digit(1),
          b = digit(2),
          c = digit(2),
          d = digit(3);
        const x = 10 * a + b,
          y = 10 * c + d,
          u = b * d,
          t = a * d + b * c,
          h = a * c;
        return {
          ...make(`${x} × ${y}`, x * y, [
            `Unidades à direita. ${b} × ${d} = ${u}.`,
            `Dezenas no meio. ${a} × ${d} + ${b} × ${c} = ${t}.`,
            `Centenas à esquerda. ${a} × ${c} = ${h}. Some ${100 * h} + ${10 * t} + ${u} = ${x * y}.`,
          ]),
          lines: [a, b, c, d],
        };
      },
    ],
    [
      "Trachtenberg × 11",
      "Da direita para a esquerda, some cada algarismo ao vizinho da direita. Imagine zeros nas pontas. Escreva só a unidade e leve as dezenas para a próxima soma.",
      neighborRule(11),
    ],
    [
      "Trachtenberg × 12",
      "Dobre cada algarismo e some o vizinho da direita, seguindo da direita para a esquerda. Use zeros nas pontas e inclua o que levou do passo anterior.",
      neighborRule(12),
    ],
    [
      "Quadrado final 5",
      "Para elevar ao quadrado um número terminado em 5, multiplique a parte antes do 5 pelo número seguinte e escreva 25 no fim.",
      ({ pick, level, make }) => {
        const a = pick(6, 1, 9 + 10 * level),
          x = 10 * a + 5;
        return make(`${x}²`, x * x, [
          `Separe o 5 final. Sobra ${a}.`,
          `Multiplique pelo próximo número. ${a} × ${a + 1} = ${a * (a + 1)}.`,
          `Escreva 25 depois de ${a * (a + 1)}. ${x}² = ${x * x}.`,
        ]);
      },
    ],
    [
      "Perto de 100",
      "Para calcular o quadrado, aplique de novo a distância até 100 na mesma direção. Multiplique por 100 e some o quadrado da distância.",
      ({ pick, level, make }) => {
        const diff = pick(3, 1, 7 + 5 * level) * (pick(0, 0, 1) ? 1 : -1),
          x = 100 + diff;
        return make(`${x}²`, x * x, [
          `${x} está ${Math.abs(diff)} ${diff < 0 ? "abaixo" : "acima"} de 100.`,
          `${x} ${diff < 0 ? "−" : "+"} ${Math.abs(diff)} = ${x + diff}. Multiplique por 100.`,
          `Acrescente ${Math.abs(diff)}². ${100 * (x + diff)} + ${diff * diff} = ${x * x}.`,
        ]);
      },
    ],
  ],
]);
// Place-value diagonals of the four line bundles. Intersection counts are also given in text.
function lineDiagram([a, b, c, d], step) {
  const active = 2 - step;
  let paths = "",
    dots = "";
  const spread = (n) =>
    Array.from(
      { length: n },
      (_, j) => (j - (n - 1) / 2) * Math.min(9, 32 / (n - 1 || 1)),
    );
  for (const [k, n] of [a, b].entries())
    for (const shift of spread(n)) {
      const x = 100 * k + 20 + shift;
      paths += `<path d="M${x} 8l138 138" stroke="#88cbff"/>`;
    }
  for (const [k, n] of [c, d].entries())
    for (const shift of spread(n)) {
      const x = 100 * k + 20 + shift;
      paths += `<path d="M${x} 146l138 -138" stroke="#ffb684"/>`;
    }
  for (const [i, n] of [a, b].entries())
    for (const [j, m] of [c, d].entries()) {
      for (const s of spread(n))
        for (const t of spread(m)) {
          const x = 89 + 50 * (i + j) + (s + t) / 2,
            y = 77 + 50 * (j - i) + (t - s) / 2;
          dots += `<circle cx="${x}" cy="${y}" r="${i + j === active ? (Math.max(n, m) > 5 ? 1.85 : 3.05) : 1.6}" fill="${i + j === active ? "var(--l)" : "#8b93a3"}" stroke="var(--bg)"/>`;
        }
    }
  return `<svg class="lines" viewBox="0 0 278 174" aria-label="Cruzamentos em destaque nas ${["unidades", "dezenas", "centenas"][step]}" role="img"><g opacity=".7" stroke-width="1.6">${paths}</g>${dots}${["C", "D", "U"].map((v, i) => `<text x="${89 + 50 * i}" y="168" text-anchor="middle" fill="${active === i ? "var(--l)" : "currentColor"}">${v}</text>`).join("")}</svg>`;
}
