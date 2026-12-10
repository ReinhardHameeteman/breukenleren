/**
 * Make fractions like-denominated when one denominator divides the other.
 * Learner fills the converted fraction. Plain script (works via file://).
 *
 * items: [{
 *   keep: { num, den },          // stays as-is
 *   change: { num, den },        // must be rewritten
 *   factor,                      // change.den * factor = keep.den (usually)
 *   picture?: true|false|"hint",
 *   prompt?, bridge?
 * }]
 * Expect: change → (num*factor)/(den*factor) which equals keep.den as new den.
 */
function mountLikeDenomExercise(root, { items, doneText }) {
  let index = 0;
  let firstTryCorrect = 0;
  let triedThis = false;

  root.innerHTML = `
    <div class="progress" data-progress></div>
    <p class="ex-prompt" data-prompt></p>
    <p class="nl-tip" data-bridge></p>
    <div data-picture></div>
    <button type="button" class="btn-ghost" data-hint hidden>Laat stroken zien</button>
    <div class="sum-row" data-pair></div>
    <div class="mixed-input equiv-row">
      <span class="given" data-left></span>
      <span class="eq-sign">=</span>
      <span class="frac-input">
        <input data-num inputmode="numeric" maxlength="2" aria-label="teller" />
        <span class="bar"></span>
        <span class="locked" data-den-lock></span>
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
  const pair = $("[data-pair]");
  const left = $("[data-left]");
  const denLock = $("[data-den-lock]");
  const num = $("[data-num]");
  const feedback = $("[data-feedback]");
  const checkBtn = $("[data-check]");
  const nextBtn = $("[data-next]");

  function fracHtml(f, label) {
    return `<span class="compare-card">
      ${label ? `<span class="compare-letter">${label}</span>` : ""}
      <span class="big-fraction" style="font-size:1.9rem;margin:0">
        <span class="frac"><span class="num">${f.num}</span><span class="bar"></span><span class="den">${f.den}</span></span>
      </span>
    </span>`;
  }

  function target(it) {
    return { num: it.change.num * it.factor, den: it.change.den * it.factor };
  }

  function showStrips(it) {
    const t = target(it);
    if (typeof drawStripPair === "function") {
      drawStripPair(
        picture,
        { num: it.change.num, den: it.change.den, label: `${it.change.num}/${it.change.den}` },
        { num: t.num, den: t.den, label: `${t.num}/${t.den}` }
      );
    }
  }

  function renderProgress() {
    progress.innerHTML = items
      .map((_, i) => `<span class="${i < index ? "done" : i === index ? "now" : ""}"></span>`)
      .join("");
  }

  function show(focus) {
    const it = items[index];
    const t = target(it);
    triedThis = false;
    renderProgress();
    prompt.innerHTML =
      it.prompt ||
      `Maak gelijknamig. Schrijf <span class="mono">${it.change.num}/${it.change.den}</span> als …/<span class="mono">${t.den}</span>.`;
    pair.innerHTML =
      fracHtml(it.change, "A") +
      `<span class="compare-vs">en</span>` +
      fracHtml(it.keep, "B");
    left.innerHTML = `<span class="big-fraction" style="font-size:2.2rem;margin:0">
      <span class="frac"><span class="num">${it.change.num}</span><span class="bar"></span><span class="den">${it.change.den}</span></span>
    </span>`;
    denLock.textContent = String(t.den);
    picture.innerHTML = "";
    hintBtn.hidden = it.picture !== "hint";
    if (it.picture === true) showStrips(it);

    bridge.innerHTML =
      it.bridge ||
      (it.picture === "hint"
        ? `Tip: van <span class="mono">${it.change.den}</span> naar <span class="mono">${t.den}</span> is × <span class="mono">${it.factor}</span>. Doe boven hetzelfde.`
        : "");

    num.value = "";
    num.disabled = false;
    num.classList.remove("ok", "no");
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
    const t = target(it);
    const v = parseInt(num.value, 10);

    if (Number.isNaN(v)) {
      feedback.textContent = "Vul de teller in.";
      feedback.className = "feedback bad";
      return;
    }

    if (v === t.num) {
      if (!triedThis) firstTryCorrect += 1;
      num.classList.add("ok");
      num.classList.remove("no");
      num.disabled = true;
      feedback.textContent = `Goed! ${it.change.num}×${it.factor}=${t.num}, dus ${t.num}/${t.den}. Nu zijn A en B gelijknamig.`;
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
    num.classList.add("no");
    num.classList.remove("ok");
    let msg = "";
    if (v === it.change.num) {
      msg = `De teller moet ook × ${it.factor}. Anders verandert de waarde.`;
    } else if (v === it.change.num + it.factor) {
      msg = "Niet optellen! Boven én onder keer hetzelfde getal.";
    } else {
      msg = `Van ${it.change.den} naar ${t.den} is × ${it.factor}. Reken: ${it.change.num} × ${it.factor} = ?`;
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
      pair.innerHTML = "";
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

window.mountLikeDenomExercise = mountLikeDenomExercise;
