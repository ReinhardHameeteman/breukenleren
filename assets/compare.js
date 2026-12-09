/**
 * Compare two fractions. Plain script (works via file://).
 *
 * items: [{ a:{num,den}, b:{num,den}, picture?: true|false|"hint", prompt? }]
 * Requires drawStripPair (strips.js).
 *
 * Answer buttons are always exactly these three strings (same length):
 *   "A is groter" | "B is groter" | "Even groot "
 * Correct position varies per item via `correct`: "a" | "b" | "eq"
 */
function mountCompareExercise(root, { items, doneText }) {
  let index = 0;
  let firstTryCorrect = 0;
  let triedThis = false;
  let done = false;

  const CHOICES = [
    { key: "a", text: "A is groter" },
    { key: "b", text: "B is groter" },
    { key: "eq", text: "Even groot " },
  ];

  root.innerHTML = `
    <div class="progress" data-progress></div>
    <p class="ex-prompt" data-prompt></p>
    <div class="compare-pair" data-pair></div>
    <div data-picture></div>
    <button type="button" class="btn-ghost" data-hint hidden>Laat stroken zien</button>
    <div class="quiz" data-choices></div>
    <p class="feedback" data-feedback></p>
    <p class="ex-actions"><button type="button" class="btn" data-next hidden>Volgende</button></p>
  `;

  const $ = (s) => root.querySelector(s);
  const progress = $("[data-progress]");
  const prompt = $("[data-prompt]");
  const pair = $("[data-pair]");
  const picture = $("[data-picture]");
  const hintBtn = $("[data-hint]");
  const choices = $("[data-choices]");
  const feedback = $("[data-feedback]");
  const nextBtn = $("[data-next]");

  function value(f) {
    return f.num / f.den;
  }

  function answerKey(it) {
    const va = value(it.a);
    const vb = value(it.b);
    if (Math.abs(va - vb) < 1e-9) return "eq";
    return va > vb ? "a" : "b";
  }

  function fracHtml(f, letter) {
    return `<span class="compare-card">
      <span class="compare-letter">${letter}</span>
      <span class="big-fraction" style="font-size:2rem;margin:0">
        <span class="frac"><span class="num">${f.num}</span><span class="bar"></span><span class="den">${f.den}</span></span>
      </span>
    </span>`;
  }

  function renderProgress() {
    progress.innerHTML = items
      .map((_, i) => `<span class="${i < index ? "done" : i === index ? "now" : ""}"></span>`)
      .join("");
  }

  function showStrips(it) {
    drawStripPair(picture, { num: it.a.num, den: it.a.den, label: `A ${it.a.num}/${it.a.den}` }, { num: it.b.num, den: it.b.den, label: `B ${it.b.num}/${it.b.den}` });
  }

  function show() {
    const it = items[index];
    triedThis = false;
    done = false;
    renderProgress();
    prompt.innerHTML =
      it.prompt ||
      `Welke breuk is groter?`;
    pair.innerHTML = fracHtml(it.a, "A") + `<span class="compare-vs">of</span>` + fracHtml(it.b, "B");
    picture.innerHTML = "";
    hintBtn.hidden = it.picture !== "hint";
    if (it.picture === true) showStrips(it);

    feedback.textContent = "";
    feedback.className = "feedback";
    nextBtn.hidden = true;
    choices.innerHTML = "";

    // Shuffle display order but keep equal-length labels; seed by index for stability.
    const order = [0, 1, 2];
    for (let i = order.length - 1; i > 0; i--) {
      const j = (index * 7 + i * 3) % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    order.forEach((oi) => {
      const c = CHOICES[oi];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = c.text;
      btn.dataset.key = c.key;
      btn.addEventListener("click", () => choose(c.key, btn));
      choices.appendChild(btn);
    });
  }

  function why(it, key) {
    const sameDen = it.a.den === it.b.den;
    const sameNum = it.a.num === it.b.num;
    if (key === "eq") return "De gekleurde stukken zijn even lang.";
    if (sameDen) {
      const bigger = key === "a" ? it.a.num : it.b.num;
      const smaller = key === "a" ? it.b.num : it.a.num;
      return `Zelfde stukjes (noemer ${it.a.den}). ${bigger} stukjes is meer dan ${smaller}.`;
    }
    if (sameNum) {
      const biggerDen = key === "a" ? it.b.den : it.a.den;
      const smallerDen = key === "a" ? it.a.den : it.b.den;
      return `Evenveel stukjes (teller ${it.a.num}), maar stukjes van ${smallerDen} zijn groter dan stukjes van ${biggerDen}.`;
    }
    return "Kijk welke strook verder komt.";
  }

  function choose(key, btn) {
    if (done) return;
    const it = items[index];
    const correct = answerKey(it);
    const buttons = [...choices.querySelectorAll("button")];
    buttons.forEach((b) => (b.disabled = true));
    const correctBtn = buttons.find((b) => b.dataset.key === correct);
    correctBtn.classList.add("correct");

    if (key === correct) {
      done = true;
      if (!triedThis) firstTryCorrect += 1;
      feedback.textContent = why(it, correct);
      feedback.className = "feedback good";
      if (it.picture !== true) showStrips(it);
      hintBtn.hidden = true;
      nextBtn.hidden = false;
      nextBtn.textContent = index === items.length - 1 ? "Klaar!" : "Volgende";
      return;
    }

    btn.classList.add("incorrect");
    triedThis = true;
    buttons.forEach((b) => (b.disabled = false));
    correctBtn.classList.remove("correct");
    btn.disabled = true;

    let msg = "Nog niet. ";
    if (it.a.den === it.b.den) {
      msg += "De noemers (onder) zijn gelijk — kijk welke teller groter is.";
    } else if (it.a.num === it.b.num) {
      msg += "De tellers (boven) zijn gelijk — grotere noemer betekent kleinere stukjes.";
    } else {
      msg += "Kijk naar de stroken: welke komt verder?";
    }
    feedback.textContent = msg;
    feedback.className = "feedback bad";
    if (it.picture === "hint") {
      hintBtn.hidden = false;
    }
  }

  hintBtn.addEventListener("click", () => {
    showStrips(items[index]);
    hintBtn.hidden = true;
  });

  nextBtn.addEventListener("click", () => {
    if (index >= items.length - 1) {
      progress.innerHTML = items.map(() => `<span class="done"></span>`).join("");
      pair.innerHTML = "";
      picture.innerHTML = "";
      choices.innerHTML = "";
      prompt.textContent = `Klaar! ${firstTryCorrect} van de ${items.length} in één keer goed.`;
      feedback.textContent = doneText || "Goed gedaan!";
      feedback.className = "feedback good";
      nextBtn.hidden = true;
      return;
    }
    index += 1;
    show();
  });

  show();
}

window.mountCompareExercise = mountCompareExercise;
