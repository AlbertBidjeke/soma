const scenarios = [
  ["Casa", "Aluguel", "Mercado", "Internet", "Transporte", "Serviço extra"],
  ["Viagem", "Hospedagem", "Passeios", "Refeições", "Passagens", "Reembolso"],
  ["Evento", "Espaço", "Decoração", "Som", "Lanches", "Patrocínio"],
];
function budgetPage() {
  area(
    "Simulador financeiro",
    `<section class="panel simulation"><h2>Um orçamento em cinco etapas</h2><p>Escolha uma situação e acompanhe o saldo a cada conta. Se errar, a próxima etapa usa o valor correto.</p>
  <label class="choice">Orçamento<select id="cashStart">${[1000, 2000, 3000, 5000].map((v) => `<option value="${v}">R$ ${v.toLocaleString("pt-BR")}</option>`).join("")}</select></label>
  <p>Valores simulados em reais inteiros.</p>
  ${scenarios.map(([name, first, second], j) => `<button class="mix" onclick="runBudget(${j},+$('cashStart').value)">${mark("wallet")}<div>${name}<small>${first} e ${second.toLowerCase()}</small></div>→</button>`).join("")}</section>`,
  );
}
function budgetSeries(j, total) {
  const [name, fixed, deal, split, units, income] = scenarios[j];
  const rate = rand(5, 8) * 5,
    discount = rand(1, 4) * 5,
    price = total / 5;
  const people = rand(2, 5),
    share = (rand(10, 25) * total) / 1000;
  const times = rand(2, 4),
    unit = (rand(20, 35) * total) / 1000,
    extra = (rand(5, 15) * total) / 100;
  let balance = total;
  const entry = (topic, prompt, delta, rule) => {
    const opening = balance;
    balance += delta;
    const text = `Saldo de R$ ${opening}. ${prompt} Qual é o novo saldo?`;
    const steps = [
      rule,
      `${opening} ${delta < 0 ? "−" : "+"} ${Math.abs(delta)} = ${balance} reais.`,
    ];
    return {
      i: 4,
      money: true,
      topic,
      text,
      steps,
      why: steps.join(" "),
      ans: String(balance),
      cash: opening,
      tip:
        delta < 0
          ? "Calcule o gasto e retire do saldo."
          : "Some o valor recebido ao saldo.",
    };
  };
  const qs = [
    entry(
      fixed,
      `Você gasta ${rate}% desse saldo com ${fixed.toLowerCase()}.`,
      (-total * rate) / 100,
      `Cada 1% vale R$ ${total / 100}. Multiplique por ${rate} para obter R$ ${(total * rate) / 100}.`,
    ),
    entry(
      deal,
      `Você tem ${discount}% de desconto em uma conta de R$ ${price} de ${deal.toLowerCase()}.`,
      (-price * (100 - discount)) / 100,
      `O desconto é R$ ${(price * discount) / 100}. Você paga R$ ${(price * (100 - discount)) / 100}.`,
    ),
    entry(
      split,
      `A conta de R$ ${share * people} de ${split.toLowerCase()} é dividida igualmente entre ${people} pessoas. Pague só sua parte.`,
      -share,
      `Sua parte é ${share * people} ÷ ${people} = ${share} reais.`,
    ),
    entry(
      units,
      `Você paga ${times} vezes R$ ${unit} por ${units.toLowerCase()}.`,
      -times * unit,
      `São ${times} × ${unit} = ${times * unit} reais.`,
    ),
    entry(
      income,
      `Você recebe R$ ${extra} de ${income.toLowerCase()}.`,
      extra,
      `O valor de R$ ${extra} entra no orçamento.`,
    ),
  ];
  return { qs, name, total, balance, j };
}
function runBudget(j, total) {
  const { qs, ...details } = budgetSeries(j, total);
  special(-25, qs, details);
}
function budgetResult(s) {
  return `<section class="note"><h2>${s.name} · R$ ${s.balance} restantes</h2><p>Saldo inicial de R$ ${s.total}</p>${s.qs.map((q, k) => `<div class="line"><span>${s.results[k].ok ? "✓" : "×"} ${q.topic}</span><b>${+q.ans > q.cash ? "+" : "−"} R$ ${Math.abs(+q.ans - q.cash)}</b></div>`).join("")}<button class="ghost" onclick="budgetPage()">Simular de novo →</button></section>`;
}
