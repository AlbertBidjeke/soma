// Append to keep IDs in existing backups stable.
const bridges = [
  [7, "5 + 2", "Faça a metade de dez vezes o número. Some o dobro."],
  [
    7,
    "10 − 3",
    "Multiplique por 10. Retire o triplo, que é o dobro mais uma vez o número.",
  ],
  [8, "Três dobros", "Dobre o número, dobre o resultado e dobre mais uma vez."],
  [8, "10 − 2", "Multiplique por 10 e retire o dobro."],
];
function factorExample(n, index) {
  const [base] = bridges[index];
  const paths = [
    [
      [5, n * 5],
      [2, n * 2],
      [7, n * 7],
    ],
    [
      [10, n * 10],
      [3, n * 3],
      [7, n * 7],
    ],
    [
      [2, n * 2],
      [4, n * 4],
      [8, n * 8],
    ],
    [
      [10, n * 10],
      [2, n * 2],
      [8, n * 8],
    ],
  ];
  const values = paths[index];
  const [a, b, c] = values.map((p) => p[1]);
  const steps = [
    [
      `Metade de ${10 * n} é ${a}. Esse é o valor de ${n} × 5.`,
      `O dobro de ${n} é ${b}.`,
      `Junte as partes. ${a} + ${b} = ${c}.`,
    ],
    [
      `Comece com ${n} × 10 = ${a}.`,
      `O triplo é ${n * 2} + ${n} = ${b}.`,
      `Retire o triplo. ${a} − ${b} = ${c}.`,
    ],
    [
      `Primeiro dobro. ${n} + ${n} = ${a}.`,
      `Segundo dobro. ${a} + ${a} = ${b}.`,
      `Terceiro dobro. ${b} + ${b} = ${c}.`,
    ],
    [
      `Faça ${n} × 10 = ${a}.`,
      `O dobro é ${n} + ${n} = ${b}.`,
      `Retire o dobro. ${a} − ${b} = ${c}.`,
    ],
  ][index];
  return {
    text: `${n} × ${base}`,
    ans: String(c),
    steps,
    bridge: { index, values },
  };
}
bridges.forEach(([base, title, tip], index) =>
  topics[2][4].push([
    `Vezes ${base} · ${title}`,
    tip,
    ({ pick, level }) =>
      factorExample(
        pick(base === 7 ? 8 : 7, [2, 13, 40][level], [12, 39, 99][level]),
        index,
      ),
  ]),
);
function bridgeView({ values, index }, step = 2) {
  const signs = index === 2 ? ["→", "→"] : [index === 0 ? "+" : "−", "="];
  return `<div class="factorPath">${values.map(([groups, value], i) => `${i ? `<strong>${signs[i - 1]}</strong>` : ""}<div class="${i === step ? "current" : ""}"><small>×${groups}</small><b>${i <= step ? value : "?"}</b></div>`).join("")}</div>`;
}
function focusLink() {
  return `<button class="mix priority" onclick="factorPage()"><span>×7<br>×8</span><div>Tabuadas do 7 e do 8<small>4 atalhos · 10 contas adaptativas</small></div>→</button>`;
}
function factorPage() {
  const hard = tablePairs(0)
    .filter(
      (p) =>
        [p.a, p.b].some((x) => x === 7 || x === 8) &&
        p.f &&
        (p.f.streak < 3 || p.f.ms > 5000),
    )
    .sort((a, b) => b.weight - a.weight);
  studyScreen(
    "Tabuadas do 7 e do 8",
    `<section class="panel focusTable"><h2>Qual você quer treinar?</h2>
 <div class="filters" id="pairChoice">${["×7", "×8", "Misturar"].map((s, i) => `<button aria-pressed="${i === 2}" onclick="selectPair(this,${[7, 8, 0][i]})">${s}</button>`).join("")}</div>
 <button class="cta" onclick="startFactors(+$('pairChoice').dataset.base||0)">Treinar 10 contas →</button><p>Você verá mais vezes as contas que errou ou que levaram mais de 5 segundos.</p>
 ${
   hard.length
     ? `<small>Contas para reforçar · acertos</small><div class="factSummary">${hard
         .slice(0, 3)
         .map(
           (p) =>
             `<b>${p.a} × ${p.b}<small>${p.f.hits}/${p.f.total}</small></b>`,
         )
         .join("")}</div>`
     : ""
 }</section>
 <h2>Quatro caminhos para 56</h2>
 ${bridges.map(([base, title], i) => `<button class="mix" onclick="openBridge(${i + 5})"><span>×${base}</span><div>${title}<small>${["40 + 16 = 56", "80 − 24 = 56", "14 → 28 → 56", "70 − 14 = 56"][i]}</small></div>›</button>`).join("")}`,
  );
}
function selectPair(b, base) {
  b.parentElement.dataset.base = base;
  for (const x of b.parentElement.children)
    x.setAttribute("aria-pressed", x === b);
}
function startFactors(base) {
  series(-10, 0, { base, focusPair: true }, 10);
}
function factorCorrection(q) {
  if (q.picks || q.i !== 0) return null;
  if (q.method != null)
    return factorExample(Number(q.text.split(" ")[0]), q.method);
  const m = q.text.match(/^(\d+) × (\d+)$/);
  if (!m) return null;
  const [a, b] = m.slice(1).map(Number);
  const base = q.fact && [7, 8].includes(a) ? a : [7, 8].includes(b) ? b : a;
  if (![7, 8].includes(base)) return null;
  const index =
    q.tech && /^2-[5-8]$/.test(q.tech)
      ? Number(q.tech.slice(2)) - 5
      : base === 7
        ? 0
        : 2;
  return factorExample(base === b ? a : b, index);
}
function openBridge(part) {
  studyLesson(2, part);
  $("walk").scrollIntoView({ block: "center" });
}
function factorResult(s) {
  const scores = [7, 8]
    .map((n) => {
      const rows = s.results.filter((r, j) =>
        s.qs[j].text.startsWith(n + " ×"),
      );
      if (!rows.length) return "";
      return `<div class="line"><b>Tabuada do ${n}</b><span>${rows.filter((r) => r.ok).length}/${rows.length} acertos</span></div>`;
    })
    .join("");
  const mistakes = s.qs.filter((q, j) => !s.results[j].ok);
  const first = mistakes[0];
  return `<section class="note">${scores}
 ${
   first
     ? `<p>Revise primeiro · ${first.text} = ${first.ans}</p>${bridgeView(factorCorrection(first).bridge)}
 <button class="ghost" onclick="special(-2,session.qs.filter((q,j)=>!session.results[j].ok))">Refazer erros · ${mistakes.length}</button>`
     : ""
 }
 <button class="ghost" onclick="pacePage('pair')">Tempo e precisão →</button>
 <button class="ghost" onclick="factorPage()">Treinar 7 e 8</button></section>`;
}
