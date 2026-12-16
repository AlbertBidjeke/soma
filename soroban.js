const places = [
  "Centena de milhar",
  "Dezena de milhar",
  "Milhar",
  "Centena",
  "Dezena",
  "Unidade",
];
let digits, historySteps;
function sorobanQuestion(l, kind) {
  const rods = l === 2 ? 6 : 4;
  const x = rand([12, 120, 10000][l], [79, 850, 650000][l]),
    y = rand(2, [9, 99, 9500][l]),
    z = rand(1, y);
  const answer = [x, x + y, x - y, x + y - z][kind];
  const text = [
    "Represente " + x,
    x + " + " + y,
    x + " − " + y,
    x + " + " + y + " − " + z,
  ][kind];
  const why =
    kind === 3
      ? `Primeiro forme ${x + y}. Retire ${z} para chegar a ${answer}. `
      : "";
  return {
    i: 1,
    rods,
    text,
    ans: String(answer),
    why:
      why +
      "Da esquerda para a direita, forme " +
      String(answer).padStart(rods, "0").split("").join(" · ") +
      ".",
    topic: ["Representação", "Adição", "Subtração", "Cadeia"][kind],
  };
}
function resetBoard(n) {
  digits = Array(n).fill(0);
  historySteps = [];
}
function boardMarkup() {
  return `<div class="instrument"><div id="value" aria-live="polite"></div>
 <div class="board" id="board"></div><div class="tools">
 <button type="button" class="ghost" id="undo" onclick="digits=historySteps.pop();board()">Desfazer</button>
 <button type="button" class="ghost" onclick="historySteps.push([...digits]);digits.fill(0);board()">Zerar</button>
 <button type="button" class="ghost" id="toggle" onclick="db.blind=!db.blind;save();board()"></button></div>
 <details><summary>Como usar o soroban</summary>Toque nas peças para aproximá-las ou afastá-las da barra. Só contam as peças junto à barra. A superior vale 5 e cada inferior vale 1. Da direita para a esquerda, cada coluna vale dez vezes a anterior. Para formar 27, ative duas inferiores na dezena, depois a superior e duas inferiores na unidade.</details></div>`;
}
function board() {
  const hidden = db.blind;
  $("value").textContent = hidden
    ? "Valor oculto"
    : Number(digits.join("")).toLocaleString("pt-BR");
  $("toggle").textContent = hidden ? "Mostrar valor" : "Ocultar valor";
  $("undo").disabled = !historySteps.length;
  const root = $("board");
  if (!root.childElementCount)
    root.innerHTML = digits
      .map(
        (d, j) =>
          `<div class="rod"><span>${["CM", "DM", "M", "C", "D", "U"][6 - digits.length + j]}</span>${[0, 1, 2, 3, 4].map((n) => `<button type="button" aria-label="${places[6 - digits.length + j]} peça ${n || "superior"}" class="bead" onclick="move(${j},${n})"></button>`).join("")}</div>`,
      )
      .join("");
  digits.forEach((d, j) =>
    root.children[j].querySelectorAll("button").forEach((btn, n) => {
      const active = n ? n <= d % 5 : d >= 5;
      btn.setAttribute("aria-pressed", active);
      btn.classList.toggle("on", active);
      btn.style.top =
        (n ? 72 + (n - 1) * 27 + (active ? 0 : 37) : active ? 35 : 2) + "px";
    }),
  );
}
function move(j, n) {
  historySteps.push([...digits]);
  const d = digits[j];
  digits[j] = n
    ? d - (d % 5) + (n <= d % 5 ? n - 1 : n)
    : d >= 5
      ? d - 5
      : d + 5;
  board();
}
function studio(n = 6) {
  resetBoard(n);
  page(
    `<div class="wrap"><div class="line"><button class="ghost" onclick="home()">← Início</button><select aria-label="Colunas" onchange="studio(+this.value)"><option value="4" ${n === 4 ? "selected" : ""}>4 colunas</option><option value="6" ${n === 6 ? "selected" : ""}>6 colunas</option></select></div>${clockBar()}<div id="exercise" class="panel center"><span class="tag" style="color:#ffad7a">Prática livre · sem pontuação</span><h2>Soroban</h2>${boardMarkup()}<div class="note"><b>Exemplo guiado · 27 + 8</b><p id="lesson"></p><button class="ghost" id="demo" onclick="example()">Mostrar 27 →</button></div></div></div>`,
  );
  board();
  beginClock(1, null);
  lessonStep = 0;
  $("lesson").textContent =
    "Treine livremente ou acompanhe o exemplo no ábaco.";
}
let lessonStep;
function example() {
  historySteps.push([...digits]);
  const [number, message, next] = [
    [
      27,
      "Forme 27 com duas dezenas e sete unidades. Para somar 8, some 10 e retire 2.",
      "Somar 10",
    ],
    [37, "Acrescente uma dezena. Agora temos 37.", "Retirar 2"],
    [
      35,
      "Afaste as duas peças inferiores da unidade. Restam 3 dezenas e 5 unidades.",
      "Repetir exemplo",
    ],
  ][lessonStep];
  digits = String(number).padStart(digits.length, "0").split("").map(Number);
  $("lesson").textContent = message;
  $("demo").textContent = next;
  lessonStep = (lessonStep + 1) % 3;
  board();
}
