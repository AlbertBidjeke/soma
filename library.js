// Store a copy, independent of the queue of errors and its review dates.
function exerciseKey({
  i,
  text,
  ans,
  picks,
  frames,
  search,
  size,
  voice,
  receipt,
  snapshot,
  sequence,
  method,
  pyramid,
  topic,
}) {
  return JSON.stringify([
    i,
    text,
    ans,
    picks,
    frames,
    search,
    size,
    voice,
    receipt,
    snapshot,
    sequence,
    method,
    pyramid,
    topic,
  ]);
}
function starButton(selected, action, label) {
  return `<button class="star" onclick="${action}" aria-pressed="${selected}" aria-label="${selected ? "Remover" : "Adicionar"} ${label} ${selected ? "dos" : "aos"} favoritos">${mark("star")}</button>`;
}
function lessonStar(key) {
  return starButton(
    !!db.stars?.includes(key),
    `toggleStar(this,'${key}')`,
    "técnica",
  );
}
function exerciseStar(q) {
  return starButton(
    !!db.saved?.some((x) => exerciseKey(x) === exerciseKey(q)),
    "toggleStar(this)",
    "exercício",
  );
}
function toggleStar(el, key) {
  if (key) {
    const list = (db.stars ??= []);
    if (list.includes(key)) db.stars = list.filter((x) => x !== key);
    else list.unshift(key);
    save();
    el.outerHTML = lessonStar(key);
  } else {
    const q = session.qs[session.pos],
      list = (db.saved ??= []);
    const j = list.findIndex((x) => exerciseKey(x) === exerciseKey(q));
    if (j >= 0) list.splice(j, 1);
    else {
      const { last, due, step, ...snapshot } = q;
      list.unshift(snapshot);
    }
    save();
    el.outerHTML = exerciseStar(q);
  }
}
// Folder names are displayed as text, never used as event handlers.
const folderName = (s) =>
  typeof s === "string" &&
  /^[\p{L}\p{N} ._+×÷−-]{1,28}$/u.test(s) &&
  s === s.trim();
function folderOptions(current) {
  return (db.folders || [])
    .map(
      (label, j) =>
        `<option value="${j}" ${j === current ? "selected" : ""}>${label}</option>`,
    )
    .join("");
}
function folderTools(folder) {
  return `<div class="folders"><label class="choice">Pasta<select id="whichFolder" onchange="favoritesPage(1,+this.value)"><option value="-1">Todas</option><option value="-2" ${folder === -2 ? "selected" : ""}>Sem pasta</option>${folderOptions(folder)}</select></label>
 <details><summary>${folder >= 0 ? "Editar pasta ou criar outra" : "Nova pasta"}</summary>
 <form onsubmit="editFolder(-1);return false"><input id="folderLabel" placeholder="Nome da pasta" aria-label="Nome da pasta" maxlength="28" autocomplete="off">
 <p id="folderMsg" role="status"></p><button class="ghost">Criar</button>
 ${folder >= 0 ? `<button type="button" class="ghost" onclick="editFolder(${folder})">Renomear</button><button type="button" class="ghost" onclick="dropFolder(${folder})">Excluir pasta</button><small>Os exercícios continuam nos favoritos.</small>` : ""}</form></details></div>`;
}
function editFolder(index) {
  const label = $("folderLabel").value.trim(),
    folders = (db.folders ??= []);
  if (
    !folderName(label) ||
    folders.some((s) => s.toLowerCase() === label.toLowerCase())
  ) {
    $("folderMsg").textContent =
      "Escolha um nome único com letras, espaços ou números.";
    return;
  }
  if (index === -1) {
    folders.push(label);
    save();
    favoritesPage(1);
    $("folderMsg").parentElement.parentElement.open = true;
    $("folderMsg").textContent =
      "Pasta criada. Use a lista abaixo de cada exercício para movê-lo.";
  } else {
    for (const q of db.saved || [])
      if (q.folder === folders[index]) q.folder = label;
    folders[index] = label;
    save();
    favoritesPage(1, index);
  }
}
function dropFolder(index) {
  for (const q of db.saved || [])
    if (q.folder === db.folders[index]) delete q.folder;
  db.folders.splice(index, 1);
  save();
  favoritesPage(1);
}
function assignFolder(j, value, folder) {
  const y = window.scrollY;
  if (value === -1) delete db.saved[j].folder;
  else db.saved[j].folder = db.folders[value];
  save();
  favoritesPage(1, folder);
  window.scrollTo(0, y);
}
function folderItems(folder) {
  return (db.saved || [])
    .map((item, j) => ({ item, j }))
    .filter(
      ({ item }) =>
        folder === -1 ||
        (folder === -2 ? !item.folder : db.folders[folder] === item.folder),
    );
}
function favoritesPage(tab = 0, folder = -1) {
  const tech = db.stars || [],
    saved = db.saved || [];
  const list = tab ? folderItems(folder) : tech.map((item, j) => ({ item, j }));
  const rows = list
    .map(({ item, j }) => {
      const label = tab
        ? item.i === 2 || item.frames || item.voice
          ? (item.topic || names[item.i]) + " · " + (saved.length - j)
          : item.text
        : skillName(item);
      const action = tab
        ? `replay(${j},${folder})`
        : `studyLesson(${item.split("-").join(",")})`;
      const hint = tab ? `${names[item.i]} · Refazer` : "Abrir técnica";
      return `<div class="shelf"><button onclick="${action}">${label}<small>${hint} →</small></button>${starButton(true, `removeStar(${tab},${j},${folder})`, tab ? "exercício" : "técnica")}
 ${tab && db.folders?.length ? `<label class="moveFolder">Mover para<select onchange="assignFolder(${j},+this.value,${folder})"><option value="-1">Sem pasta</option>${folderOptions(db.folders.indexOf(item.folder))}</select></label>` : ""}</div>`;
    })
    .join("");
  studyScreen(
    "Favoritos",
    `<div class="filters pair">${["Técnicas", "Exercícios"].map((l, i) => `<button aria-pressed="${i === tab}" onclick="favoritesPage(${i})">${l} · ${i ? saved.length : tech.length}</button>`).join("")}</div>
 ${tab ? folderTools(folder) : ""}
 ${tab && list.length ? `<button class="cta" onclick="replay(null,${folder})">${list.length === 1 ? "Refazer exercício" : "Praticar todos · " + list.length} →</button>` : ""}
 ${rows || (tab && folder !== -1 ? `<p>Esta pasta está vazia.</p><button class="ghost" onclick="favoritesPage(1)">Ver todos os exercícios</button>` : `<section class="panel center">${mark("star")}<h2>Salve ${tab ? "um exercício" : "uma técnica"}</h2><p>Toque na estrela ${tab ? "ao lado da questão para refazê-la com os mesmos números." : "no alto da aula para voltar a ela depois."}</p><button class="ghost" onclick="${tab ? "hub()" : "studyPage()"}">${tab ? "Explorar treinos" : "Ver técnicas"} →</button></section>`)}`,
  );
}
function removeStar(tab, j, folder = -1) {
  (tab ? db.saved : db.stars).splice(j, 1);
  save();
  favoritesPage(tab, folder);
}
function replay(j, folder = -1) {
  const items =
    j == null ? folderItems(folder).map((x) => x.item) : [db.saved[j]];
  special(
    -24,
    items.map((q) => {
      const { folder, ...copy } = q;
      return db.errors.find((x) => exerciseKey(x) === exerciseKey(q)) || copy;
    }),
    { folder },
  );
}
function libraryTools() {
  return tilesMenu(
    [
      ["star", "Favoritos", "favoritesPage"],
      ["map", "Mapa", "techMap"],
      ["blocks", "Blocos", "blockPage"],
    ],
    "libraryTools",
  );
}
function progressMap() {
  techMap(true);
}
function techMap(fromProgress = false) {
  const counts = [0, 0, 0, 0],
    labels = ["Sem série", "Reforçar", "Em dia", "Revisar"];
  const rows = topics
    .map(([name, , , i, parts], id) => {
      const dots = parts
        .map(([title], part) => {
          const key = studyKey(id, part),
            rec = db.studied?.[key];
          const state = !rec ? 0 : rec.score < 4 ? 1 : rec.due <= day() ? 3 : 2;
          counts[state]++;
          return `<button class="tile state${state}" aria-label="${title} · ${labels[state]}" onclick="mapDetail(${id},${part},this)" aria-pressed="false"><span>${title}<small>${rec ? rec.score + "/5 · " + labels[state] : "Começar →"}</small></span></button>`;
        })
        .join("");
      return `<div class="mapRow"><b>${name}</b><div>${dots}</div><section hidden></section></div>`;
    })
    .join("");
  page(
    `<div class="wrap"><button class="ghost" onclick="${fromProgress ? "progress" : "studyPage"}()">← ${fromProgress ? "Progresso" : "Estudar"}</button><h1>Mapa de técnicas</h1><section class="panel"><div class="line"><b>${counts.slice(1).reduce((a, b) => a + b)} de ${counts.reduce((a, b) => a + b)} praticadas</b>${mark("map")}</div><div class="legend">${labels.map((t, j) => `<span class="state${j}">${t} · ${counts[j]}</span>`).join("")}</div><small>Toque para ver a última série ou abrir uma aula. Abaixo de 4 acertos, vale reforçar.</small></section><div class="techMap">${rows}</div></div>`,
    fromProgress ? "prog" : "estudar",
  );
}
function mapDetail(id, part, btn) {
  const open = btn.getAttribute("aria-pressed") === "true";
  document
    .querySelectorAll(".mapRow section")
    .forEach((s) => (s.hidden = true));
  document
    .querySelectorAll(".tile")
    .forEach((b) => b.setAttribute("aria-pressed", false));
  if (open) return;
  const rec = db.studied?.[studyKey(id, part)],
    panel = btn.closest(".mapRow").querySelector("section");
  btn.setAttribute("aria-pressed", true);
  panel.innerHTML = `<b>${topics[id][4][part][0]}</b><p>${rec ? `${levels[rec.level]} · ${rec.score}/5${rec.avg == null ? "" : " · " + rec.avg.toFixed(1).replace(".", ",") + " s por acerto"}<br>${rec.due <= day() ? "Revisão disponível" : "Revisão em " + rec.due.split("-").reverse().join("/")}` : "Você ainda não concluiu uma série."}</p><button class="ghost" onclick="studyLesson(${id},${part})">Estudar técnica →</button>`;
  panel.hidden = false;
  panel.scrollIntoView({ block: "nearest" });
}
