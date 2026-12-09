/**
 * Exercise: learner turns a mixed number into an improper fraction by
 * typing in two boxes [numerator / denominator]. Plain script (works via file://).
 *
 * items: [{ whole, num, den, picture?: true|false|"hint", prompt? }]
 * Requires drawPizzas (pizza.js) when pictures are used.
 */
function mountFractionExercise(root, { items, doneText }) {
  let index = 0;
  let firstTryCorrect = 0;
  let triedThis = false;

  root.innerHTML = `
    <div class="progress" data-progress></div>
    <p class="ex-prompt" data-prompt></p>
    <div data-picture></div>
    <button type="button" class="btn-ghost" data-hint hidden>Laat plaatje zien</button>
    <div class="mixed-input">
      <span class="given" data-given></span>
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
  const picture = $("[data-picture]");
  const hintBtn = $("[data-hint]");
  const given = $("[data-given]");
  const num = $("[data-num]");
  const den = $("[data-den]");
  const feedback = $("[data-feedback]");
  const checkBtn = $("[data-check]");
  const nextBtn = $("[data-next]");

  function mixedHtml(it) {
    return `<span class="big-fraction" style="font-size:2.2rem;margin:0">
      <span class="whole">${it.whole}</span>
      <span class="frac"><span class="num">${it.num}</span><span class="bar"></span><span class="den">${it.den}</span></span>
    </span>`;
  }

  function renderProgress() {
    progress.innerHTML = items
      .map((_, i) => `<span class="${i < index ? "done" : i === index ? "now" : ""}"></span>`)
      .join("");
  }

  function total(it) {
    return it.whole * it.den + it.num;
  }

  function show(focus) {
    const it = items[index];
    triedThis = false;
    renderProgress();
    prompt.innerHTML = it.prompt || "Schrijf als breuk met alleen stukjes.";
    given.innerHTML = mixedHtml(it);
    picture.innerHTML = "";
    hintBtn.hidden = it.picture !== "hint";
    if (it.picture === true) drawPizzas(picture, total(it), it.den);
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
    const it = items[index];
    drawPizzas(picture, total(it), it.den);
    hintBtn.hidden = true;
  });

  function check() {
    const it = items[index];
    const n = parseInt(num.value, 10);
    const d = parseInt(den.value, 10);
    const N = total(it);
    const D = it.den;

    let msg = "";
    if (Number.isNaN(n) || Number.isNaN(d)) {
      msg = "Vul beide vakjes in.";
    } else if (d !== D) {
      msg = `De noemer (onder) blijft hetzelfde: het zijn nog steeds stukjes van ${D}.`;
    } else if (n === it.whole + it.num || n === it.num) {
      msg = `Maak eerst van de helen stukjes: 1 hele pizza = ${D} stukjes.`;
    } else if (n === it.whole * D) {
      msg = it.num === 1
        ? "Bijna! Vergeet het 1 losse stukje niet."
        : `Bijna! Vergeet de ${it.num} losse stukjes niet.`;
    } else if (n !== N) {
      msg = `Tel opnieuw: ${it.whole} hele pizza's van ${D} stukjes, plus nog ${it.num} stukjes.`;
    }

    num.classList.toggle("ok", n === N);
    num.classList.toggle("no", !Number.isNaN(n) && n !== N);
    den.classList.toggle("ok", d === D);
    den.classList.toggle("no", !Number.isNaN(d) && d !== D);

    if (msg) {
      feedback.textContent = msg;
      feedback.className = "feedback bad";
      if (!(Number.isNaN(n) || Number.isNaN(d))) triedThis = true;
      return;
    }

    if (!triedThis) firstTryCorrect += 1;
    feedback.textContent = `Goed! ${it.whole} × ${D} = ${it.whole * D}, plus ${it.num} = ${N}. Dus ${N}/${D}.`;
    feedback.className = "feedback good";
    [num, den].forEach((el) => (el.disabled = true));
    if (it.picture !== true) drawPizzas(picture, N, D);
    hintBtn.hidden = true;
    checkBtn.hidden = true;
    nextBtn.hidden = false;
    nextBtn.textContent = index === items.length - 1 ? "Klaar!" : "Volgende";
    nextBtn.focus();
  }

  checkBtn.addEventListener("click", check);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !checkBtn.hidden) check();
  });

  nextBtn.addEventListener("click", () => {
    if (index >= items.length - 1) {
      progress.innerHTML = items.map(() => `<span class="done"></span>`).join("");
      root.querySelector(".mixed-input").hidden = true;
      picture.innerHTML = "";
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

window.mountFractionExercise = mountFractionExercise;
