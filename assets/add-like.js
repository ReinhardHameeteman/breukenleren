/**
 * Add/subtract fractions with the same denominator.
 * Plain script (works via file://).
 *
 * items: [{
 *   op: "add"|"sub",
 *   a: { whole?:0, num, den },
 *   b: { whole?:0, num, den },
 *   expect: { whole, num, den },  // simplified; whole 0 = proper fraction
 *   picture?: true|false|"hint",
 *   prompt?, bridge?
 * }]
 */
function mountAddLikeExercise(root, { items, doneText }) {
  let index = 0;
  let firstTryCorrect = 0;
  let triedThis = false;

  root.innerHTML = `
    <div class="progress" data-progress></div>
    <p class="ex-prompt" data-prompt></p>
    <p class="nl-tip" data-bridge></p>
    <div data-picture></div>
    <button type="button" class="btn-ghost" data-hint hidden>Laat plaatje zien</button>
    <div class="sum-row" data-sum></div>
    <div class="mixed-input equiv-row" data-answer>
      <input data-whole inputmode="numeric" maxlength="2" aria-label="heel getal" class="whole-box" hidden />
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
  const sumEl = $("[data-sum]");
  const whole = $("[data-whole]");
  const num = $("[data-num]");
  const den = $("[data-den]");
  const feedback = $("[data-feedback]");
  const checkBtn = $("[data-check]");
  const nextBtn = $("[data-next]");

  function asImproper(f) {
    return (f.whole || 0) * f.den + f.num;
  }

  function fracHtml(f) {
    if (f.whole) {
      return `<span class="big-fraction" style="font-size:1.9rem;margin:0">
        <span class="whole">${f.whole}</span>
        <span class="frac"><span class="num">${f.num}</span><span class="bar"></span><span class="den">${f.den}</span></span>
      </span>`;
    }
    return `<span class="big-fraction" style="font-size:1.9rem;margin:0">
      <span class="frac"><span class="num">${f.num}</span><span class="bar"></span><span class="den">${f.den}</span></span>
    </span>`;
  }

  function rawResult(it) {
    const a = asImproper(it.a);
    const b = asImproper(it.b);
    return it.op === "add" ? a + b : a - b;
  }

  function showPicture(it) {
    picture.innerHTML = "";
    const raw = rawResult(it);
    if (raw >= it.a.den && typeof drawPizzas === "function") {
      drawPizzas(picture, raw, it.a.den);
    } else if (typeof drawStripPair === "function") {
      drawStripPair(
        picture,
        { num: Math.min(it.a.num, it.a.den), den: it.a.den, label: `${asImproper(it.a)}/${it.a.den}` },
        { num: Math.min(it.b.num, it.b.den), den: it.b.den, label: `${asImproper(it.b)}/${it.b.den}` }
      );
    }
  }

  function renderProgress() {
    progress.innerHTML = items
      .map((_, i) => `<span class="${i < index ? "done" : i === index ? "now" : ""}"></span>`)
      .join("");
  }

  function needsWhole(it) {
    return (it.expect.whole || 0) > 0;
  }

  function show(focus) {
    const it = items[index];
    triedThis = false;
    renderProgress();
    const op = it.op === "sub" ? "−" : "+";
    prompt.innerHTML =
      it.prompt ||
      (needsWhole(it)
        ? "Reken uit. Schrijf het antwoord als <strong>gemengd getal</strong>."
        : "Reken uit. De noemer blijft hetzelfde.");
    sumEl.innerHTML = `${fracHtml(it.a)} <span class="eq-sign">${op}</span> ${fracHtml(it.b)} <span class="eq-sign">=</span>`;
    bridge.innerHTML = it.bridge || "";
    picture.innerHTML = "";
    hintBtn.hidden = it.picture !== "hint";
    if (it.picture === true) showPicture(it);

    whole.hidden = !needsWhole(it);
    whole.value = "";
    num.value = "";
    den.value = "";
    [whole, num, den].forEach((el) => {
      el.disabled = false;
      el.classList.remove("ok", "no");
    });
    feedback.textContent = "";
    feedback.className = "feedback";
    checkBtn.hidden = false;
    nextBtn.hidden = true;
    if (focus) (needsWhole(it) ? whole : num).focus();
  }

  hintBtn.addEventListener("click", () => {
    showPicture(items[index]);
    hintBtn.hidden = true;
  });

  function check() {
    const it = items[index];
    const ew = it.expect.whole || 0;
    const en = it.expect.num;
    const ed = it.expect.den;
    const w = needsWhole(it) ? parseInt(whole.value, 10) : 0;
    const n = parseInt(num.value, 10);
    const d = parseInt(den.value, 10);
    const raw = rawResult(it);

    if (Number.isNaN(n) || Number.isNaN(d) || (needsWhole(it) && Number.isNaN(w))) {
      feedback.textContent = "Vul alle vakjes in.";
      feedback.className = "feedback bad";
      return;
    }

    const exact = (!needsWhole(it) || w === ew) && n === en && d === ed;
    const gotRaw = (needsWhole(it) ? w : 0) * d + n;
    const sameValue = d !== 0 && gotRaw * ed === (ew * ed + en) * d;

    whole.classList.toggle("ok", needsWhole(it) && w === ew);
    whole.classList.toggle("no", needsWhole(it) && w !== ew);
    num.classList.toggle("ok", exact || (sameValue && n === en));
    num.classList.toggle("no", !exact);
    den.classList.toggle("ok", d === ed);
    den.classList.toggle("no", d !== ed);

    if (exact) {
      if (!triedThis) firstTryCorrect += 1;
      [whole, num, den].forEach((el) => (el.disabled = true));
      feedback.textContent = needsWhole(it)
        ? `Goed! ${raw}/${it.a.den} = ${ew} ${en}/${ed}`
        : `Goed! Tellers ${it.op === "add" ? "optellen" : "aftrekken"}, noemer blijft ${it.a.den}.`;
      feedback.className = "feedback good";
      if (it.picture !== true) showPicture(it);
      hintBtn.hidden = true;
      checkBtn.hidden = true;
      nextBtn.hidden = false;
      nextBtn.textContent = index === items.length - 1 ? "Klaar!" : "Volgende";
      nextBtn.focus();
      return;
    }

    triedThis = true;
    let msg = "";
    if (d === it.a.den + it.b.den) {
      msg = "De noemers tel je niet op! De noemer blijft hetzelfde.";
    } else if (sameValue && needsWhole(it) && (Number.isNaN(w) || w === 0) && n === raw && d === it.a.den) {
      msg = `Klopt als breuk (${n}/${d}). Zet het om naar een gemengd getal.`;
      whole.classList.add("no");
    } else if (d !== it.a.den) {
      msg = `De noemer blijft ${it.a.den} — die verander je niet.`;
    } else {
      const a = asImproper(it.a);
      const b = asImproper(it.b);
      msg =
        it.op === "add"
          ? `Tel alleen de tellers: ${a} + ${b}. De noemer blijft ${it.a.den}.`
          : `Trek alleen de tellers af: ${a} − ${b}. De noemer blijft ${it.a.den}.`;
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
      sumEl.innerHTML = "";
      root.querySelector("[data-answer]").hidden = true;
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

window.mountAddLikeExercise = mountAddLikeExercise;
