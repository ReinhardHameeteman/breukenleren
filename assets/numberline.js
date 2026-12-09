/**
 * Number line helpers. Plain script (works via file://).
 *
 * drawNumberLine(container, { max, den, marker?, highlight?, onPick? })
 *   Draws 0..max with a tick at every 1/den. `marker` (number) draws an arrow.
 *   `onPick(k)` makes every tick clickable; k = tick index (value = k / den).
 *   Returns { mark(k, ok) } to show a picked dot.
 *
 * mountNumberLineExercise(root, { items, doneText })
 *   items: [{ whole, num, den, max, improper?: true }]
 *   Learner clicks where the number belongs.
 */
const NL_SVG = "http://www.w3.org/2000/svg";

function nlEl(tag, attrs) {
  const el = document.createElementNS(NL_SVG, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}

function drawNumberLine(container, { max, den, marker, onPick }) {
  const W = 640;
  const H = 120;
  const pad = 32;
  const y = 64;
  const x = (v) => pad + (v / max) * (W - 2 * pad);
  const step = (W - 2 * pad) / (max * den);

  container.innerHTML = "";
  const svg = nlEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "numberline", role: "img" });

  svg.appendChild(nlEl("line", { x1: x(0) - 10, y1: y, x2: x(max) + 10, y2: y, stroke: "#1a2b3c", "stroke-width": 4, "stroke-linecap": "round" }));

  for (let k = 0; k <= max * den; k++) {
    const isWhole = k % den === 0;
    const h = isWhole ? 18 : 10;
    svg.appendChild(nlEl("line", { x1: x(k / den), y1: y - h, x2: x(k / den), y2: y + h, stroke: "#1a2b3c", "stroke-width": isWhole ? 4 : 2.5, "stroke-linecap": "round" }));
    if (isWhole) {
      const t = nlEl("text", { x: x(k / den), y: y + 44, "text-anchor": "middle", class: "nl-label" });
      t.textContent = k / den;
      svg.appendChild(t);
    }
  }

  if (typeof marker === "number") {
    const mx = x(marker);
    svg.appendChild(nlEl("path", { d: `M${mx - 12},${y - 46} L${mx + 12},${y - 46} L${mx},${y - 24} Z`, fill: "#e87a3a", stroke: "#1a2b3c", "stroke-width": 2, "stroke-linejoin": "round" }));
  }

  const dots = nlEl("g", {});
  svg.appendChild(dots);

  if (typeof onPick === "function") {
    for (let k = 0; k <= max * den; k++) {
      const hit = nlEl("rect", { x: x(k / den) - step / 2, y: y - 40, width: step, height: 80, fill: "transparent", class: "nl-hit" });
      hit.addEventListener("click", () => onPick(k));
      svg.appendChild(hit);
    }
  }

  container.appendChild(svg);

  return {
    mark(k, ok) {
      dots.appendChild(nlEl("circle", { cx: x(k / den), cy: y, r: 11, fill: ok ? "#0d8f7b" : "#c44536", stroke: "#fff", "stroke-width": 3 }));
    },
    label(value, text) {
      const t = nlEl("text", { x: x(value), y: y - 30, "text-anchor": "middle", class: "nl-answer" });
      t.textContent = text;
      svg.appendChild(t);
    },
  };
}

function mountNumberLineExercise(root, { items, doneText }) {
  let index = 0;
  let firstTryCorrect = 0;
  let triedThis = false;
  let done = false;

  root.innerHTML = `
    <div class="progress" data-progress></div>
    <p class="ex-prompt" data-prompt></p>
    <p class="nl-tip" data-tip></p>
    <div data-line></div>
    <p class="feedback" data-feedback></p>
    <p class="ex-actions"><button type="button" class="btn" data-next hidden>Volgende</button></p>
  `;

  const $ = (s) => root.querySelector(s);
  const progress = $("[data-progress]");
  const prompt = $("[data-prompt]");
  const tip = $("[data-tip]");
  const line = $("[data-line]");
  const feedback = $("[data-feedback]");
  const nextBtn = $("[data-next]");

  function asText(it) {
    return it.improper ? `${it.whole * it.den + it.num}/${it.den}` : `${it.whole ? it.whole + " " : ""}${it.num}/${it.den}`;
  }

  function renderProgress() {
    progress.innerHTML = items
      .map((_, i) => `<span class="${i < index ? "done" : i === index ? "now" : ""}"></span>`)
      .join("");
  }

  function show(focus) {
    const it = items[index];
    triedThis = false;
    done = false;
    renderProgress();
    prompt.innerHTML = `Klik waar <span class="mono">${asText(it)}</span> hoort.`;
    tip.textContent = it.improper ? "Tip: haal eerst de helen eruit." : "";
    feedback.textContent = "";
    feedback.className = "feedback";
    nextBtn.hidden = true;
    const target = it.whole * it.den + it.num;
    const nl = drawNumberLine(line, { max: it.max, den: it.den, onPick: (k) => pick(k, target, nl) });
    if (focus) root.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function pick(k, target, nl) {
    if (done) return;
    const it = items[index];
    if (k === target) {
      done = true;
      nl.mark(k, true);
      nl.label(k / it.den, asText(it));
      if (!triedThis) firstTryCorrect += 1;
      feedback.textContent = it.improper
        ? `Goed! ${asText(it)} = ${it.whole} ${it.num}/${it.den}`
        : "Goed zo!";
      feedback.className = "feedback good";
      nextBtn.hidden = false;
      nextBtn.textContent = index === items.length - 1 ? "Klaar!" : "Volgende";
      return;
    }
    triedThis = true;
    nl.mark(k, false);
    const pickedWhole = Math.floor(k / it.den);
    if (pickedWhole !== it.whole || k % it.den === 0) {
      feedback.textContent = `Kijk eerst naar de helen: het getal ligt tussen ${it.whole} en ${it.whole + 1}.`;
    } else {
      feedback.textContent = `Je zit tussen de goede helen! Tel nu vanaf de ${it.whole}: je hebt ${it.num} ${it.num === 1 ? "stapje" : "stapjes"} nodig.`;
    }
    feedback.className = "feedback bad";
  }

  nextBtn.addEventListener("click", () => {
    if (index >= items.length - 1) {
      progress.innerHTML = items.map(() => `<span class="done"></span>`).join("");
      line.innerHTML = "";
      tip.textContent = "";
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

window.drawNumberLine = drawNumberLine;
window.mountNumberLineExercise = mountNumberLineExercise;
