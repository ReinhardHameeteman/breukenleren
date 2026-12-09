/**
 * Exercise: learner types a mixed number in three boxes laid out as
 * [whole] [numerator / denominator]. Plain script (works via file://).
 *
 * items: [{ num, den, picture?: true|false|"hint", prompt?, figure? }]
 *   The answer is the mixed number for num/den.
 *   figure(el): optional custom drawing instead of pizzas (always shown).
 *   hint: optional text when whole/numerator are wrong.
 * Requires drawPizzas (pizza.js) when pictures are used.
 */
function mountMixedExercise(root, { items, doneText }) {
  let index = 0;
  let firstTryCorrect = 0;
  let triedThis = false;

  root.innerHTML = `
    <div class="progress" data-progress></div>
    <p class="ex-prompt" data-prompt></p>
    <div data-picture></div>
    <button type="button" class="btn-ghost" data-hint hidden>Laat plaatje zien</button>
    <div class="mixed-input">
      <input data-whole inputmode="numeric" maxlength="2" aria-label="heel getal" class="whole-box" />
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
  const whole = $("[data-whole]");
  const num = $("[data-num]");
  const den = $("[data-den]");
  const feedback = $("[data-feedback]");
  const checkBtn = $("[data-check]");
  const nextBtn = $("[data-next]");

  function renderProgress() {
    progress.innerHTML = items
      .map((_, i) => `<span class="${i < index ? "done" : i === index ? "now" : ""}"></span>`)
      .join("");
  }

  function show(focus) {
    const it = items[index];
    triedThis = false;
    renderProgress();
    prompt.innerHTML =
      it.prompt ||
      `Schrijf <span class="mono">${it.num}/${it.den}</span> als gemengd getal.`;
    picture.innerHTML = "";
    hintBtn.hidden = it.picture !== "hint" || !!it.figure;
    if (it.figure) it.figure(picture);
    else if (it.picture === true) drawPizzas(picture, it.num, it.den);
    [whole, num, den].forEach((el) => {
      el.value = "";
      el.disabled = false;
      el.classList.remove("ok", "no");
    });
    feedback.textContent = "";
    feedback.className = "feedback";
    checkBtn.hidden = false;
    nextBtn.hidden = true;
    if (focus) whole.focus();
  }

  hintBtn.addEventListener("click", () => {
    const it = items[index];
    drawPizzas(picture, it.num, it.den);
    hintBtn.hidden = true;
  });

  function check() {
    const it = items[index];
    const w = parseInt(whole.value, 10);
    const n = parseInt(num.value, 10);
    const d = parseInt(den.value, 10);
    const W = Math.floor(it.num / it.den);
    const N = it.num % it.den;
    const D = it.den;

    let msg = "";
    if (Number.isNaN(w) || Number.isNaN(n) || Number.isNaN(d)) {
      msg = "Vul alle drie de vakjes in.";
    } else if (d !== D) {
      msg = `De noemer (onder de streep) blijft hetzelfde: het zijn nog steeds stukjes van ${D}.`;
    } else if (n >= d) {
      msg = `Er zit nog een hele in de breuk: ${d}/${d} is 1 hele pizza.`;
    } else if (w !== W || n !== N) {
      msg = it.hint || `Tel eerst de hele pizza's (${D} stukjes = 1 hele). Hoeveel stukjes blijven over?`;
    }

    whole.classList.toggle("ok", w === W);
    whole.classList.toggle("no", !Number.isNaN(w) && w !== W);
    num.classList.toggle("ok", n === N);
    num.classList.toggle("no", !Number.isNaN(n) && n !== N);
    den.classList.toggle("ok", d === D);
    den.classList.toggle("no", !Number.isNaN(d) && d !== D);

    if (msg) {
      feedback.textContent = msg;
      feedback.className = "feedback bad";
      if (!(Number.isNaN(w) || Number.isNaN(n) || Number.isNaN(d))) triedThis = true;
      return;
    }

    if (!triedThis) firstTryCorrect += 1;
    feedback.textContent = `Goed! ${it.num}/${it.den} = ${W} ${N}/${D}`;
    feedback.className = "feedback good";
    [whole, num, den].forEach((el) => (el.disabled = true));
    if (!it.figure && it.picture !== true) drawPizzas(picture, it.num, it.den);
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

window.mountMixedExercise = mountMixedExercise;
