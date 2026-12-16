// A single playback queue shared by the guided and scored exercises.
let voiceRun = 0,
  speaking = [];
const decoded = new Map();
function stopVoice() {
  voiceRun++;
  for (const source of speaking) source.stop();
  speaking = [];
}
function voiceClip(word) {
  if (!decoded.has(word)) {
    const bytes = Uint8Array.from(atob(voiceClips[word]), (c) =>
      c.charCodeAt(0),
    );
    decoded.set(word, audioCtx.decodeAudioData(bytes.buffer));
  }
  return decoded.get(word);
}
async function speak(words, rate, done) {
  stopVoice();
  const token = voiceRun;
  try {
    audioCtx ??= new AudioContext();
    await audioCtx.resume();
    const clips = await Promise.all(
      words.map((w) => (typeof w === "number" ? w : voiceClip(w))),
    );
    if (token !== voiceRun) return;
    let t = audioCtx.currentTime + 0.05;
    for (const clip of clips) {
      if (typeof clip === "number") {
        t += clip;
        continue;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = clip;
      src.playbackRate.value = rate;
      src.connect(audioCtx.destination);
      src.start(t);
      speaking.push(src);
      t += clip.duration / rate + 0.04;
    }
    speaking[speaking.length - 1].onended = () => {
      if (token === voiceRun) done?.();
    };
  } catch {
    if (token !== voiceRun) return;
    stopVoice();
    if ($("voiceStatus"))
      $("voiceStatus").textContent =
        "Áudio indisponível. Tente novamente ou veja a conta.";
  }
}
function listenPage() {
  area(
    "Cálculo por áudio",
    `<section class="panel"><h2>Treine de ouvido</h2><p>Ajuste o volume de mídia. A voz em português funciona offline, sem microfone.</p>
  <label class="choice">Ritmo <select id="voiceRate"><option value="1">Normal</option><option value=".82">Devagar</option></select></label>
  <button class="cta" onclick="series(-13,0,{rate:+$('voiceRate').value})">Ouvir e digitar · 5 contas →</button>
  <div class="note"><h3>Sem olhar para a tela</h3><p>Ouça cinco contas e responda mentalmente. Depois da pausa, você ouve a solução. Conta tempo de treino, sem pontos. Mantenha o app aberto.</p>
  <label class="choice">Pausa <select id="waitSec"><option>5</option><option>8</option><option>12</option></select> segundos</label>
  <button class="ghost" onclick="startListening()">Começar só com áudio →</button></div></section>`,
  );
}
const signs = ["+", "−", "×", "÷"];
function voiceQuestion(k, level) {
  let a = rand(4 + level * 11, 12 + level * 21),
    b = rand(2, 7 + level * 10),
    op = signs[k % 4];
  if (k % 4 >= 2) {
    a = rand(2 + level * 2, 6 + level * 2);
    b = rand(2, 5 + level * 2);
  }
  const [x, y] = [
    [a, a + b],
    [a + b, a],
    [a, a * b],
    [a * b, a],
  ][k % 4];
  const text = `${x} ${op} ${b}`;
  return {
    i: 0,
    voice: true,
    level,
    text,
    ans: String(y),
    why: `${text} = ${y}.`,
    steps: [
      `Comece com ${x}.`,
      `${text} = ${y}.`,
      `Confira pela operação inversa. ${y} ${signs[k % 4 ^ 1]} ${b} = ${x}.`,
    ],
  };
}
function startListening() {
  const rate = +$("voiceRate").value,
    delay = +$("waitSec").value;
  session = {
    mode: -13,
    handsFree: true,
    rate,
    delay,
    pos: 0,
    activeMs: 0,
    qs: Array.from({ length: 5 }, (_, j) => voiceQuestion(j, difficulty(0))),
  };
  page(
    `<div class="wrap"><button class="ghost" onclick="listenPage()">← Encerrar</button>${clockBar()}<section class="panel center" id="exercise"><h2 id="voiceStatus"></h2>${voiceButtons()}</section></div>`,
  );
  beginClock(0, session);
  playCurrent();
}
function voiceButtons() {
  return `<div class="choices"><button type="button" class="ghost" onclick="playCurrent()">▶ Repetir</button><button type="button" class="ghost" onclick="$('voiceStatus').textContent=session.qs[session.pos].text">Ver conta</button></div>`;
}
function playCurrent() {
  if (!clock || clock.paused) return;
  const s = session,
    q = s.qs[s.pos],
    words = q.text.split(" ");
  $("voiceStatus").textContent = s.handsFree
    ? `Conta ${s.pos + 1} de 5`
    : "Ouça a conta";
  if (!s.handsFree) return speak(words, s.rate || 1);
  speak([...words, s.delay, q.ans], s.rate, () => {
    if (s.pos < 4) {
      const token = voiceRun;
      setTimeout(() => {
        if (token === voiceRun) {
          s.pos++;
          playCurrent();
        }
      }, 1500);
    } else {
      finishClock();
      area(
        "Treino de ouvido",
        `<section class="panel"><h2>${duration(s.activeMs)} de prática</h2>${s.qs.map((x) => `<p>${x.why}</p>`).join("")}<button class="cta" onclick="listenPage()">Treinar de novo →</button></section>`,
        "listenPage",
      );
    }
  });
}
