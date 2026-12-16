// The player is shared by the library examples and the four block models.
let stepTimer;
function stopLesson() {
  clearTimeout(stepTimer);
  const player = $("playSteps");
  if (player) player.textContent = "Animar";
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopLesson();
});
function stepControls(id, part, step, count) {
  return `<div class="stepTrack" aria-hidden="true">${Array.from({ length: count }, (_, k) => `<i class="${k <= step ? "filled" : ""}"></i>`).join("")}</div>
  <div class="stepNav">
  <button class="ghost" aria-label="Passo anterior" ${step === 0 ? "disabled" : ""} onclick="showExample(${id},${part},${step - 1})">←</button>
  <button class="ghost" id="playSteps" onclick="playSteps(${id},${part},${step})">Animar</button>
  <button class="ghost revealStep" onclick="showExample(${id},${part},${(step + 1) % count})">${step === count - 1 ? "Repetir" : "Próximo"} →</button></div>`;
}
function playSteps(id, part, step) {
  const btn = $("playSteps"),
    example = $("walk").example;
  if (btn.textContent === "Pausar") return stopLesson();
  if (step === example.steps.length - 1) {
    showExample(id, part, 0);
    return playSteps(id, part, 0);
  }
  if ($("walk").getBoundingClientRect().bottom > innerHeight - 72)
    $("walk").scrollIntoView({ block: "center" });
  btn.textContent = "Pausar";
  stepTimer = setTimeout(
    () => {
      if ($("walk")?.example !== example) return;
      showExample(id, part, step + 1);
      if (step + 2 < example.steps.length) playSteps(id, part, step + 1);
    },
    Math.max(2700, example.steps[step].length * 70),
  );
}
// Draw attention to the successive values, keeping the explanation readable.
function stepCaption(text) {
  let index = 0;
  return text.replace(
    /\d+(?:[.,]\d+)?[%²³]?/g,
    (n) => `<span style="--cue:${Math.min(index++, 6) * 180}ms">${n}</span>`,
  );
}
function animatedLesson() {
  studyLesson(0);
  $("walk").scrollIntoView({ block: "center" });
  $("playSteps").click();
}
const operationsLab = ["Soma", "Subtração", "Multiplicação", "Divisão"];
function blockPage(op = 0) {
  studyScreen(
    "Contas em blocos",
    `<div class="filters pair">${operationsLab.map((label, i) => `<button aria-pressed="${op === i}" onclick="blockPage(${i})">${label}</button>`).join("")}</div>
  <div class="panel center" id="walk"></div><button class="mix" onclick="studyLesson(${op})">${mark("book")}<div>${operationsLab[op]}<small>Ver técnicas e praticar</small></div>→</button>`,
  );
  showExample(-1, op, 0, blockExample(op));
}
function blockExample(op) {
  const a = rand(5, 9),
    b = rand(12 - a, 9),
    n = a + b,
    k = 10 - a;
  const rows = rand(2, 5),
    cols = rand(3, 7),
    product = rows * cols;
  const cases = [
    [
      `${a} + ${b}`,
      n,
      [
        `Junte ${a} blocos verdes e ${b} azuis.`,
        `Complete 10 levando ${k} dos ${b} azuis para a primeira linha.`,
        `Sobram ${n - 10} azuis. 10 + ${n - 10} = ${n}.`,
      ],
    ],
    [
      `${n} − ${b}`,
      a,
      [
        `Separe ${n} em uma dezena e ${n - 10} unidades.`,
        `Retire as ${n - 10} unidades. Ainda faltam ${k} para tirar ${b}.`,
        `Retire mais ${k}. Restam 10 − ${k} = ${a}.`,
      ],
    ],
    [
      `${rows} × ${cols}`,
      product,
      [
        `Comece com uma linha de ${cols} blocos.`,
        `Faça ${rows} linhas iguais. Some ${Array(rows).fill(cols).join(" + ")}.`,
        `São ${rows} grupos de ${cols}. O total é ${product}.`,
      ],
    ],
    [
      `${product} ÷ ${rows}`,
      cols,
      [
        `Divida ${product} blocos entre ${rows} grupos iguais.`,
        `Distribua um por vez em cada linha até acabar.`,
        `Cada linha ficou com ${cols} blocos. Confira com ${cols} × ${rows} = ${product}.`,
      ],
    ],
  ];
  const [text, ans, steps] = cases[op];
  return { text, ans: String(ans), steps, blocks: { op, a, n, rows, cols } };
}
function blockDiagram({ op, a, n, rows, cols }, step) {
  const width = op === 2 ? Math.max(cols, 6) : 10;
  const count = op < 2 ? n : rows * cols,
    h = op < 2 ? 64 : rows * 24 + 12;
  function location(i, s) {
    if (op === 0 && !s && i >= a) return [i - a, 1];
    if (op === 3 && s) return [Math.floor(i / rows), i % rows];
    const perRow = op === 2 ? cols : 10;
    return [i % perRow, Math.floor(i / perRow)];
  }
  const shapes = Array.from({ length: count }, (_, i) => {
    let [x, y] = location(i, step),
      [u, v] = location(i, Math.max(0, step - 1));
    const gone = op === 1 && (step === 1 ? i >= 10 : step === 2 && i >= a);
    const group =
      op === 0 ? Number(i >= a) : op === 1 ? 0 : op === 3 && !step ? 0 : y;
    const color = ["#bbed72", "#70d5ff", "#ffab79", "#b8a4ff", "#ff89b8"][
      group
    ];
    const outline = gone || (!step && op === 2 && i >= cols);
    return `<g transform="translate(${x * 24 + 3 + (op === 2 || (op === 3 && step) ? (width - cols) * 12 : 0)} ${y * 24 + 7})"><g class="unit" style="--dx:${24 * (u - x) - (op === 3 && step === 1 ? (width - cols) * 12 : 0)}px;--dy:${24 * (v - y)}px;--delay:${i * 22}ms"><rect width="19" height="19" rx="4" fill="${outline ? "transparent" : color}" stroke="${outline ? "#686f7d" : color}"/>${gone ? '<path stroke="#ffad7a" stroke-width="2" d="M4 4l11 11M4 15L15 4"/>' : ""}</g></g>`;
  }).join("");
  return `<svg class="blocks" viewBox="0 0 ${width * 24} ${h}" aria-hidden="true">${shapes}</svg>${step === 2 ? `<strong class="blockTotal">${$("walk").example.text} = ${$("walk").example.ans}</strong>` : ""}`;
}
