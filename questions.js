const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function question(i, k, l) {
  let a = rand(3, 9),
    b = rand(2, 8),
    c = rand(2, 6),
    q = (text, ans, why, topic = "", tip = "") => ({
      i,
      text,
      ans: String(ans),
      why,
      topic,
      tip,
    });
  if (i === 0) {
    let x = rand(11, 29) * (1 + l * 5) + a,
      y = rand(3, 9 + l * 28),
      r = Math.ceil(y / 10) * 10;
    switch (k % 5) {
      case 0:
        return q(
          x + " + " + y,
          x + y,
          `Arredonde ${y} para ${r}. Calcule ${x} + ${r} = ${x + r} e desconte ${r - y}.`,
        );
      case 1:
        return q(
          x + y + " − " + y,
          x,
          `Subtraia ${r} e devolva ${r - y}. Você chega a ${x}.`,
        );
      case 2:
        let m = a + 10 * l;
        return q(
          m + " × " + b,
          m * b,
          `Multiplique por 10 e desconte ${10 - b} grupos de ${m}. Assim, ${m * 10} − ${m * (10 - b)} = ${m * b}.`,
        );
      case 3:
        return q(
          x * b + " ÷ " + b,
          x,
          `Confira pela operação inversa. ${x} × ${b} = ${x * b}.`,
        );
      default:
        return q(
          a * 4 * (l + 1) + " × 25",
          a * 100 * (l + 1),
          `Multiplicar por 25 equivale a dividir por 4 e multiplicar por 100. Aqui fica ${a * (l + 1)} × 100.`,
        );
    }
  }
  if (i === 1) {
    let x = rand(12, [99, 490, 4600][l]),
      y = rand(2, [8, 99, 4000][l]),
      t = l || k % 2 ? x + y : x;
    return q(
      t === x ? "Represente " + x : x + " + " + y,
      t,
      "Da esquerda para a direita, ajuste os dígitos " +
        String(t).padStart(4, "0").split("").join(" · ") +
        ". Para 5 ou mais, ative a peça superior e complete com as inferiores.",
    );
  }
  if (i === 2) {
    let n = 4 + l * 2 + (k % 2),
      s = String(rand(10 ** (n - 1), 10 ** n - 1));
    return {
      ...q(
        "Digite a sequência",
        s,
        "Experimente memorizar em blocos. " + s.match(/.{1,2}/g).join(" · "),
      ),
      duration: n * 650,
    };
  }
  if (i === 3) {
    let step = b + 6 * l;
    switch ((k + l) % 5) {
      case 0:
        return q(
          [0, 1, 2, 3].map((j) => a + j * step).join(", ") + ", …",
          a + 4 * step,
          "Some " + step + " a cada termo.",
        );
      case 1:
        return q(
          `Há ${a} caixas com ${b} lápis em cada uma. Você doa ${c}. Quantos lápis sobram?`,
          a * b - c,
          `Há ${a} × ${b} = ${a * b} lápis. Retire os ${c} doados.`,
        );
      case 2:
        return q(
          [a, a + b, a + 2 * b + 1, a + 3 * b + 3].join(", ") + ", …",
          a + 4 * b + 6,
          `Os saltos aumentam de um em um. Some ${b}, depois ${b + 1}, ${b + 2} e por fim ${b + 3}.`,
        );
      case 3:
        return q(
          `Em ${a + c} veículos, entre carros e bicicletas, há ${4 * a + 2 * c} rodas. Quantos são carros?`,
          a,
          `Se todos fossem bicicletas, haveria ${2 * (a + c)} rodas. As ${2 * a} restantes representam duas extras por carro. Divida por 2.`,
        );
      default:
        return q(
          `Ana tem o dobro da idade de Bia. Daqui a ${c} anos, a soma das idades será ${3 * a + 2 * c}. Quantos anos Bia tem hoje?`,
          a,
          `Desconte ${2 * c} anos da soma. Hoje, ${3 * a} anos equivalem a três vezes a idade de Bia.`,
        );
    }
  }
  let m = a + 1;
  return [
    () =>
      q(
        `Quanto é ${b}/10 de ${10 * a}?`,
        a * b,
        `${10 * a} ÷ 10 = ${a}. Multiplique por ${b}.`,
        "Frações",
        "Divida pelo denominador e multiplique pelo numerador.",
      ),
    () =>
      q(
        `Quanto é 25% de ${4 * a}?`,
        a,
        `25 de cada 100 equivale a 1 de cada 4. Divida ${4 * a} por 4.`,
        "Porcentagem",
        "Converta a porcentagem em uma fração de 100.",
      ),
    () =>
      q(
        `Um retângulo mede ${a} cm por ${b} cm. Qual é a área em cm²?`,
        a * b,
        `${a} × ${b} = ${a * b} cm².`,
        "Geometria",
        "A área do retângulo é a base vezes a altura.",
      ),
    () =>
      q(
        `${b}x + ${c} = ${b * a + c}. Qual é x?`,
        a,
        `Subtraia ${c} dos dois lados e divida ${b * a} por ${b}.`,
        "Equações",
        "Isole x aplicando a mesma operação aos dois lados.",
      ),
    () =>
      q(
        `Se f(x) = x² + ${c}, quanto vale f(${a})?`,
        a * a + c,
        `${a}² + ${c} = ${a * a} + ${c}.`,
        "Funções",
        "Substitua x pelo número entre parênteses.",
      ),
    () =>
      q(
        `Catetos de ${3 * c} e ${4 * c} cm. Quanto mede a hipotenusa em cm?`,
        5 * c,
        `√(${9 * c * c} + ${16 * c * c}) = ${5 * c}.`,
        "Pitágoras",
        "A hipotenusa é a raiz quadrada da soma dos quadrados dos catetos.",
      ),
    () =>
      q(
        `Qual é a maior raiz de x² − ${a + m}x + ${a * m} = 0?`,
        m,
        `Fatorando, (x − ${a})(x − ${m}) = 0. As raízes são ${a} e ${m}.`,
        "Equação quadrática",
        "Procure dois números cuja soma seja o oposto do coeficiente de x e cujo produto seja o termo constante.",
      ),
    () =>
      q(
        `Quanto vale log₂(${2 ** a})?`,
        a,
        `2 elevado a ${a} é ${2 ** a}.`,
        "Logaritmos",
        "O logaritmo indica o expoente necessário para a base atingir o valor dado.",
      ),
    () =>
      q(
        `Se f(x) = ${b}x² + ${c}x, quanto vale f′(${a})?`,
        2 * b * a + c,
        `f′(x) = ${2 * b}x + ${c}. Substituindo x por ${a}, obtemos ${2 * b * a + c}.`,
        "Derivadas",
        "A derivada mede a taxa de variação instantânea. Para ax² + bx, a derivada é 2ax + b.",
      ),
  ][3 * l + (k % 3)]();
}
