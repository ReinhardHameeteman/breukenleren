/**
 * Tiny quiz helper for teach lessons.
 * Works via file:// (no ES modules).
 * options: array of { text, correct?: true }
 */
function mountQuiz(root, { questions, onComplete }) {
  let index = 0;
  let score = 0;

  const progress = root.querySelector("[data-progress]");
  const prompt = root.querySelector("[data-prompt]");
  const choices = root.querySelector("[data-choices]");
  const feedback = root.querySelector("[data-feedback]");
  const nextBtn = root.querySelector("[data-next]");

  function renderProgress() {
    progress.innerHTML = questions
      .map((_, i) => {
        const cls = i < index ? "done" : i === index ? "now" : "";
        return `<span class="${cls}"></span>`;
      })
      .join("");
  }

  function showQuestion() {
    const q = questions[index];
    feedback.textContent = "";
    feedback.className = "feedback";
    nextBtn.hidden = true;
    prompt.innerHTML = q.prompt;
    choices.innerHTML = "";
    renderProgress();

    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = opt.text;
      btn.addEventListener("click", () => choose(i));
      choices.appendChild(btn);
    });
  }

  function choose(i) {
    const q = questions[index];
    const buttons = [...choices.querySelectorAll("button")];
    buttons.forEach((b) => (b.disabled = true));

    const correctIndex = q.options.findIndex((o) => o.correct);
    buttons[correctIndex].classList.add("correct");

    if (i === correctIndex) {
      score += 1;
      feedback.textContent = q.good || "Klopt!";
      feedback.className = "feedback good";
    } else {
      buttons[i].classList.add("incorrect");
      feedback.textContent = q.bad || "Nog een keer kijken…";
      feedback.className = "feedback bad";
    }

    nextBtn.hidden = false;
    nextBtn.textContent = index === questions.length - 1 ? "Klaar!" : "Volgende";
  }

  nextBtn.addEventListener("click", () => {
    if (index >= questions.length - 1) {
      progress.innerHTML = questions.map(() => `<span class="done"></span>`).join("");
      prompt.textContent = `Klaar! Je had ${score} van de ${questions.length} goed.`;
      choices.innerHTML = "";
      feedback.textContent =
        score === questions.length
          ? "Super. De helen blijven naast de breuk!"
          : "Morgen nog een keer — dan plakt het beter.";
      feedback.className = "feedback good";
      nextBtn.hidden = true;
      if (typeof onComplete === "function") onComplete({ score, total: questions.length });
      return;
    }
    index += 1;
    showQuestion();
  });

  showQuestion();
}

window.mountQuiz = mountQuiz;
