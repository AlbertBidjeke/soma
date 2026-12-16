// Indexes are permanent, because a study record refers to its topic and part.
function aroundBase(base, above = false) {
  return ({ pick, level, make }) => {
    const range = (base === 100 ? 8 : 15) + level * (base === 100 ? 6 : 20);
    const a = pick(base === 100 ? 3 : 7, 2, range),
      b = pick(base === 100 ? 6 : 12, 2, range);
    const x = above ? base + a : base - a,
      y = above ? base + b : base - b,
      left = above ? x + b : x - b;
    return {
      ...make(`${x} × ${y}`, x * y, [
        `${above ? "Os excessos" : "As diferenças"} em relação a ${base} são ${a} e ${b}.`,
        `Cruze os valores. ${x} ${above ? "+" : "−"} ${b} = ${left}. Multiplique por ${base}.`,
        `Some o produto das diferenças. ${left * base} + ${a * b} = ${x * y}.`,
      ]),
      pivot: { x, y, base },
    };
  };
}
topics.push([
  "Matemática védica",
  mark("infinity"),
  "Produtos perto de 100",
  0,
  [
    [
      "Abaixo de 100",
      "Subtraia de um fator o que falta ao outro para chegar a 100. Multiplique por 100 e some o produto das duas diferenças.",
      aroundBase(100),
    ],
    [
      "Acima de 100",
      "Some a um fator o excesso do outro acima de 100. Multiplique por 100 e acrescente o produto dos excessos.",
      aroundBase(100, true),
    ],
    [
      "Unidades somam 10",
      "Se as dezenas forem iguais e as unidades somarem 10, multiplique a dezena pela próxima. Multiplique esse valor por 100 e some o produto das unidades.",
      ({ pick, level, make }) => {
        const d = pick(4, 1, 5 + 2 * level),
          a = pick(3, 1, 9),
          b = 10 - a,
          x = d * 10 + a,
          y = d * 10 + b;
        return make(`${x} × ${y}`, x * y, [
          `A dezena é ${d} nos dois fatores e ${a} + ${b} = 10.`,
          `${d} × ${d + 1} = ${d * (d + 1)}. Isso vale ${d * (d + 1) * 100}.`,
          `Some ${a} × ${b}. ${d * (d + 1) * 100} + ${a * b} = ${x * y}.`,
        ]);
      },
    ],
  ],
]);
topics.push([
  "Quadrados e cubos",
  "n³",
  "Memória de potências",
  4,
  [
    [
      "Quadrados",
      "Tente lembrar o resultado antes de multiplicar. Se você sabe o quadrado anterior, some o próximo número ímpar.",
      ({ pick, level, make }) => {
        const x = pick(12, 3 + level * 8, 12 + level * 9);
        return make(`${x}²`, x * x, [
          `Comece com ${x - 1}² = ${(x - 1) ** 2}.`,
          `O salto é o dobro de ${x - 1} mais 1, ou seja, ${2 * x - 1}.`,
          `${(x - 1) ** 2} + ${2 * x - 1} = ${x * x}.`,
        ]);
      },
    ],
    [
      "Cubos",
      "Use o quadrado como ponto de partida. Multiplique-o mais uma vez pela base para obter o cubo.",
      ({ pick, level, make }) => {
        const x = pick(7, 2 + level * 5, 10 + level * 5);
        return make(`${x}³`, x ** 3, [
          `${x}³ significa ${x} × ${x} × ${x}.`,
          `${x}² = ${x * x}.`,
          `${x * x} × ${x} = ${x ** 3}.`,
        ]);
      },
    ],
    [
      "Caminho inverso",
      "Reconheça a base pelo resultado. Para um cubo, compare com cubos conhecidos e confira o último algarismo.",
      ({ pick, level, make }) => {
        const x = pick(6, 3 + 4 * level, 10 + level * 5);
        return make(`?³ = ${x ** 3}`, x, [
          `${x - 1}³ = ${(x - 1) ** 3}. Procure uma base maior.`,
          `Tente ${x}. Seu quadrado é ${x * x}.`,
          `${x * x} × ${x} = ${x ** 3}. A base é ${x}.`,
        ]);
      },
    ],
  ],
]);
function rootExample(kind) {
  return ({ pick, level, make }) => {
    const n = pick(8, 5 + level * 6, 11 + level * 12),
      r = pick(10, 1, 2 * n),
      v = n * n + r;
    const bounds = `${n}² = ${n * n} e ${n + 1}² = ${(n + 1) ** 2}.`;
    const range = `√${v} fica entre ${n} e ${n + 1}.`;
    const digit = Math.floor(Math.sqrt(v * 100)) - 10 * n;
    const decimal = (k) => (k / 10).toFixed(1).replace(".", ",");
    const low = n * 10 + digit;
    let q;
    if (kind === 0)
      q = make(`Parte inteira de √${v}`, n, [
        bounds,
        range,
        `Ignore a parte decimal. Fica ${n}.`,
      ]);
    if (kind === 1)
      q = make(`Inteiro mais próximo de √${v}`, n + Number(r > n), [
        bounds,
        `O ponto de corte é ${n},5. Seu quadrado vale ${n * n + n},25.`,
        `${v} fica ${r > n ? "acima" : "abaixo"} do corte. Arredonde a raiz para ${n + Number(r > n)}.`,
      ]);
    if (kind === 2)
      q = make(`Primeiro algarismo após a vírgula de √${v}`, digit, [
        range,
        `Tente perto de ${n} + ${r} ÷ ${2 * n}. Confira comparando os quadrados dos décimos vizinhos.`,
        `${decimal(low)}² = ${((low * low) / 100).toFixed(2).replace(".", ",")} e ${decimal(low + 1)}² = ${((low + 1) ** 2 / 100).toFixed(2).replace(".", ",")}. O primeiro decimal é ${digit}.`,
      ]);
    return { ...q, root: { n, v } };
  };
}
topics.push([
  "Raízes quadradas",
  "√",
  "Estime entre quadrados",
  4,
  [
    [
      "Parte inteira",
      "Encontre o maior quadrado que não ultrapassa o número. Sua base é a parte inteira da raiz.",
      rootExample(0),
    ],
    [
      "Arredondar",
      "Entre dois inteiros, use o ponto médio. Para calcular o quadrado de um número terminado em ,5, multiplique a parte inteira pela seguinte e some 0,25.",
      rootExample(1),
    ],
    [
      "Primeiro decimal",
      "Parta do inteiro inferior. Divida o que sobrou do quadrado pelo dobro desse inteiro e some a ele. É uma aproximação. Confira os décimos vizinhos antes de responder com um único algarismo, sem arredondar.",
      rootExample(2),
    ],
  ],
]);
topics.push([
  "Três dígitos",
  "×",
  "Centenas sem calculadora",
  0,
  [
    [
      "Vezes 101",
      "Faça 100 grupos e acrescente um grupo. Mantenha o alinhamento das unidades e das centenas.",
      ({ pick, level, make }) => {
        const a = pick(234, 101, 399 + 300 * level);
        return make(`${a} × 101`, a * 101, [
          "Separe 101 em 100 + 1.",
          `${a} × 100 = ${100 * a}.`,
          `${100 * a} + ${a} = ${101 * a}.`,
        ]);
      },
    ],
    [
      "Perto de 1.000",
      "Para dois números pouco abaixo de 1.000, subtraia de um deles a diferença do outro até 1.000. Multiplique por 1.000 e some o produto das diferenças.",
      aroundBase(1000),
    ],
    [
      "Por partes",
      "Divida o segundo fator em centenas, dezenas e unidades. Some os produtos parciais sem perder os zeros.",
      ({ pick, level, make }) => {
        const a = pick(123, 101, 249 + level * 375),
          h = pick(2, 1, 3 + level * 3),
          t = pick(1, 1, 3 + level * 3),
          u = pick(4, 1, 5 + level * 2),
          b = 100 * h + 10 * t + u;
        return make(`${a} × ${b}`, a * b, [
          `${a} × ${100 * h} = ${a * 100 * h}.`,
          `Some ${a} × ${t * 10} = ${a * t * 10}. Parcial de ${a * (b - u)}.`,
          `Some as unidades. ${a * (b - u)} + ${a * u} = ${a * b}.`,
        ]);
      },
    ],
  ],
]);
function workedVisual(example, step) {
  if (example.root) {
    const { n, v } = example.root,
      percent = 100 * (Math.sqrt(v) - n);
    return `<div class="rootGuide"><div class="line"><span>${n}</span><small>${n},5</small><span>${n + 1}</span></div><div class="rootRail"><span style="left:${percent}%"></span></div><small>Posição aproximada de √${v}</small></div>`;
  }
  if (example.pivot) {
    const { x, y, base } = example.pivot;
    return `<div class="baseGuide"><small>Base ${base.toLocaleString("pt-BR")}</small>${[x, y].map((n) => `<div><b>${n}</b><span>${n < base ? "−" : "+"}${Math.abs(n - base)}</span></div>`).join("")}</div>`;
  }
  return "";
}
