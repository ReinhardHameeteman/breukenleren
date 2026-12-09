/**
 * Fill in an equivalent fraction. Plain script (works via file://).
 *
 * items: [{ num, den, factor, missing?: "num"|"den", picture?: true|false|"hint", prompt? }]
 * Shows num/den = ?/(den*factor) or (num*factor)/?
 * Requires drawStripPair (strips.js) when pictures are used.
 */
function mountEquivalentExercise(root, { items, doneText }) {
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
      <span class="frac-input" data-right></span>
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
  const right = $("[data-right]");
  const feedback = $("[data-feedback]");
  const checkBtn = $("[data-check]");
  const nextBtn = $("[data-next]");

  function fracStatic(n, d) {
    return `<span class="big-fraction" style="font-size:2.2rem;margin:0">
      <span class="frac"><span class="num">${n}</span><span class="bar"></span><span class="den">${d}</span></span>
    </span>`;
  }

  function target(it) {
    return { num: it.num * it.factor, den: it.den * it.factor };
  }

  function showStrips(it) {
    const t = target(it);
    drawStripPair(
      picture,
      { num: it.num, den: it.den, label: `${it.num}/${it.den}` },
      { num: t.num, den: t.den, label: `${t.num}/${t.den}` }
    );
  }

  function renderProgress() {
    progress.innerHTML = items
      .map((_, i) => `<span class="${i < index ? "done" : i === index ? "now" : ""}"></span>`)
      .join("");
  }

  function show(focus) {
    const it = items[index];
    const t = target(it);
    const missing = it.missing || "num";
    triedThis = false;
    renderProgress();
    prompt.innerHTML =
      it.prompt ||
      `Maak een gelijke breuk. Vermenigvuldig met <span class="mono">${it.factor}</span>.`;
    left.innerHTML = fracStatic(it.num, it.den);
    picture.innerHTML = "";
    hintBtn.hidden = it.picture !== "hint";
    if (it.picture === true) showStrips(it);

    // Bij "zonder plaatje": eerst de sprong hardop laten zien (van … naar … is × …).
    if (it.bridge || it.picture === "hint") {
      if (missing === "num") {
        bridge.innerHTML = `Tip: van <span class="mono">${it.den}</span> naar <span class="mono">${t.den}</span> is × <span class="mono">${it.factor}</span>. Doe <strong>boven</strong> hetzelfde.`;
      } else {
        bridge.innerHTML = `Tip: van <span class="mono">${it.num}</span> naar <span class="mono">${t.num}</span> is × <span class="mono">${it.factor}</span>. Doe <strong>onder</strong> hetzelfde.`;
      }
    } else {
      bridge.textContent = "";
    }

    if (missing === "num") {
      right.innerHTML = `
        <input data-ans inputmode="numeric" maxlength="2" aria-label="teller" />
        <span class="bar"></span>
        <span class="locked">${t.den}</span>
      `;
    } else {
      right.innerHTML = `
        <span class="locked">${t.num}</span>
        <span class="bar"></span>
        <input data-ans inputmode="numeric" maxlength="2" aria-label="noemer" />
      `;
    }

    feedback.textContent = "";
    feedback.className = "feedback";
    checkBtn.hidden = false;
    nextBtn.hidden = true;
    const ans = right.querySelector("[data-ans]");
    if (focus && ans) ans.focus();
  }

  hintBtn.addEventListener("click", () => {
    showStrips(items[index]);
    hintBtn.hidden = true;
  });

  function check() {
    const it = items[index];
    const t = target(it);
    const missing = it.missing || "num";
    const ansEl = right.querySelector("[data-ans]");
    const v = parseInt(ansEl.value, 10);
    const expect = missing === "num" ? t.num : t.den;

    if (Number.isNaN(v)) {
      feedback.textContent = "Vul het ontbrekende getal in.";
      feedback.className = "feedback bad";
      return;
    }

    if (v === expect) {
      if (!triedThis) firstTryCorrect += 1;
      ansEl.classList.add("ok");
      ansEl.classList.remove("no");
      ansEl.disabled = true;
      feedback.textContent = `Goed! ${it.num}×${it.factor}=${t.num} en ${it.den}×${it.factor}=${t.den}.`;
      feedback.className = "feedback good";
      if (it.picture !== true) showStrips(it);
      hintBtn.hidden = true;
      checkBtn.hidden = true;
      nextBtn.hidden = false;
      nextBtn.textContent = index === items.length - 1 ? "Klaar!" : "Volgende";
      nextBtn.focus();
      return;
    }

    ansEl.classList.add("no");
    ansEl.classList.remove("ok");
    triedThis = true;

    // Common mistakes
    if (missing === "num" && v === it.num + it.factor) {
      feedback.textContent = "Niet optellen! Boven én onder keer hetzelfde getal.";
    } else if (missing === "num" && v === it.num) {
      feedback.textContent = `De teller (boven) moet ook × ${it.factor}. Anders verandert de waarde.`;
    } else if (missing === "den" && v === it.den + it.factor) {
      feedback.textContent = "Niet optellen! Boven én onder keer hetzelfde getal.";
    } else if (missing === "den" && v === it.den) {
      feedback.textContent = `De noemer (onder) moet ook × ${it.factor}.`;
    } else {
      feedback.textContent = `Reken na: ${missing === "num" ? it.num : it.den} × ${it.factor} = ?`;
    }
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

window.mountEquivalentExercise = mountEquivalentExercise;
