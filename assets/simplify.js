/**
 * Simplify a fraction: fill both numerator and denominator.
 * Plain script (works via file://).
 *
 * items: [{ num, den, simpleNum, simpleDen, factor, picture?: true|false|"hint", prompt? }]
 * Requires drawStripPair (strips.js) when pictures are used.
 */
function mountSimplifyExercise(root, { items, doneText }) {
  let index = 0;
  let firstTryCorrect = 0;
  let triedThis = false;

  root.innerHTML = `
    <div class="progress" data-progress></div>
    <p class="ex-prompt" data-prompt></p>
    <p class="nl-tip" data-bridge></p>
    <div data-picture></div>
    <button type="button" class="btn-ghost" data-hint hidden>Laat stroken zien</button>
    <div class="mixed-input equiv-row">
      <span class="given" data-left></span>
      <span class="eq-sign">=</span>
      <span class="frac-input">
        <input data-num inputmode="numeric" maxlength="2" aria-label="teller" />
        <span class="bar"></span>
        <input data-den inputmode="numeric" maxlength="2" aria-label="noemer" />
      </span>
    </div>
    <p class="feedback" data-feedback></p>
    <p class="ex-actions">
      <button type="button" class="btn" data-check>Controleer</button>
      <button type="button" class="btn" data-next hidden>Volgende</button>
    </p>
  `;

  const $ = (s) => root.querySelector(s);
  const progress = $("[data-progress]");
  const prompt = $("[data-prompt]");
  const bridge = $("[data-bridge]");
  const picture = $("[data-picture]");
  const hintBtn = $("[data-hint]");
  const left = $("[data-left]");
  const num = $("[data-num]");
  const den = $("[data-den]");
  const feedback = $("[data-feedback]");
  const checkBtn = $("[data-check]");
  const nextBtn = $("[data-next]");

  function fracStatic(n, d) {
    return `<span class="big-fraction" style="font-size:2.2rem;margin:0">
      <span class="frac"><span class="num">${n}</span><span class="bar"></span><span class="den">${d}</span></span>
    </span>`;
  }

  function showStrips(it) {
    drawStripPair(
      picture,
      { num: it.num, den: it.den, label: `${it.num}/${it.den}` },
      { num: it.simpleNum, den: it.simpleDen, label: `${it.simpleNum}/${it.simpleDen}` }
    );
  }

  function renderProgress() {
    progress.innerHTML = items
      .map((_, i) => `<span class="${i < index ? "done" : i === index ? "now" : ""}"></span>`)
      .join("");
  }

  function show(focus) {
    const it = items[index];
    triedThis = false;
    renderProgress();
    prompt.innerHTML = it.prompt || "Schrijf zo kort mogelijk (vereenvoudig).";
    left.innerHTML = fracStatic(it.num, it.den);
    picture.innerHTML = "";
    hintBtn.hidden = it.picture !== "hint";
    if (it.picture === true) showStrips(it);

    if (it.picture === "hint" || it.bridge) {
      bridge.innerHTML = `Tip: ${it.num} en ${it.den} zitten allebei in de tafel van <span class="mono">${it.factor}</span>. Deel boven én onder door <span class="mono">${it.factor}</span>.`;
    } else {
      bridge.textContent = "";
    }

    [num, den].forEach((el) => {
      el.value = "";
      el.disabled = false;
      el.classList.remove("ok", "no");
    });
    feedback.textContent = "";
    feedback.className = "feedback";
    checkBtn.hidden = false;
    nextBtn.hidden = true;
    if (focus) num.focus();
  }

  hintBtn.addEventListener("click", () => {
    showStrips(items[index]);
    hintBtn.hidden = true;
  });

  function check() {
    const it = items[index];
    const n = parseInt(num.value, 10);
    const d = parseInt(den.value, 10);

    if (Number.isNaN(n) || Number.isNaN(d)) {
      feedback.textContent = "Vul beide vakjes in.";
      feedback.className = "feedback bad";
      return;
    }

    const ok = n === it.simpleNum && d === it.simpleDen;
    num.classList.toggle("ok", n === it.simpleNum);
    num.classList.toggle("no", n !== it.simpleNum);
    den.classList.toggle("ok", d === it.simpleDen);
    den.classList.toggle("no", d !== it.simpleDen);

    if (ok) {
      if (!triedThis) firstTryCorrect += 1;
      [num, den].forEach((el) => (el.disabled = true));
      feedback.textContent = `Goed! ${it.num}÷${it.factor}=${it.simpleNum} en ${it.den}÷${it.factor}=${it.simpleDen}.`;
      feedback.className = "feedback good";
      if (it.picture !== true) showStrips(it);
      hintBtn.hidden = true;
      checkBtn.hidden = true;
      nextBtn.hidden = false;
      nextBtn.textContent = index === items.length - 1 ? "Klaar!" : "Volgende";
      nextBtn.focus();
      return;
    }

    triedThis = true;
    let msg = "";
    if (n === it.num && d === it.den) {
      msg = "Dat is dezelfde breuk. Maak de getallen kleiner.";
    } else if (n === it.num - it.factor || d === it.den - it.factor) {
      msg = "Niet aftrekken! Deel boven én onder door hetzelfde getal.";
    } else if (n === it.simpleNum && d !== it.simpleDen) {
      msg = `De teller (boven) klopt. Deel de noemer ook door ${it.factor}.`;
    } else if (d === it.simpleDen && n !== it.simpleNum) {
      msg = `De noemer (onder) klopt. Deel de teller ook door ${it.factor}.`;
    } else if (n * it.den === d * it.num && (n !== it.simpleNum || d !== it.simpleDen)) {
      msg = "Die is gelijkwaardig, maar nog niet zo kort mogelijk.";
    } else if (n * it.factor === it.num && d * it.factor !== it.den) {
      msg = `Je deelde boven door ${it.factor}, maar onder door iets anders. Zelfde getal!`;
    } else {
      msg = `Zoek een getal waar ${it.num} én ${it.den} door deelbaar zijn (bijv. ${it.factor}).`;
    }
    feedback.textContent = msg;
    feedback.className = "feedback bad";
  }

  checkBtn.addEventListener("click", check);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !checkBtn.hidden) check();
  });

  nextBtn.addEventListener("click", () => {
    if (index >= items.length - 1) {
      progress.innerHTML = items.map(() => `<span class="done"></span>`).join("");
      root.querySelector(".equiv-row").hidden = true;
      picture.innerHTML = "";
      bridge.textContent = "";
      prompt.textContent = `Klaar! ${firstTryCorrect} van de ${items.length} in één keer goed.`;
      feedback.textContent = doneText || "Goed gedaan!";
      feedback.className = "feedback good";
      nextBtn.hidden = true;
      return;
    }
    index += 1;
    show(true);
  });

  show(false);
}

window.mountSimplifyExercise = mountSimplifyExercise;
