/* Trivia quiz: one question at a time, with instant feedback and a final score. */
(function () {
  const root = SS.utils.$("#quiz");
  const questions = SS.quizData;
  let index = 0;
  let score = 0;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(className, text, onClick) {
    const node = el("button", className, text);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }

  function renderQuestion() {
    const item = questions[index];
    const bar = el("div", "quiz__bar");
    const fill = el("span");
    fill.style.width = `${(index / questions.length) * 100}%`;
    bar.append(fill);

    const options = el("ul", "quiz__options");
    const feedback = el("p", "quiz__feedback");
    const isLast = index === questions.length - 1;
    const next = button("btn btn--primary", isLast ? "See my score" : "Next question", () => {
      index += 1;
      index < questions.length ? renderQuestion() : renderResult();
    });
    feedback.hidden = next.hidden = true;

    item.options.forEach((text, i) => {
      const li = el("li");
      li.append(button("quiz__option", text, () => answer(i, item, options, feedback, next)));
      options.append(li);
    });

    root.replaceChildren(
      el("p", "quiz__progress", `Question ${index + 1} of ${questions.length}`),
      bar, el("h2", "quiz__question", item.q), options, feedback, next
    );
  }

  function answer(choice, item, options, feedback, next) {
    const correct = choice === item.answer;
    options.querySelectorAll("button").forEach((btn, i) => {
      btn.disabled = true;
      if (i === item.answer) btn.classList.add("is-correct");
      else if (i === choice) btn.classList.add("is-wrong");
    });
    if (correct) score += 1;
    feedback.textContent = `${correct ? "Correct!" : "Not quite."} ${item.explain}`;
    feedback.hidden = next.hidden = false;
    next.focus();
  }

  function message() {
    const ratio = score / questions.length;
    if (ratio >= 0.9) return "You are a holiday expert!";
    if (ratio >= 0.6) return "Great job! You know your holiday traditions.";
    return "Good try! Read our articles and play again.";
  }

  function renderResult() {
    const again = button("btn btn--primary", "Play again", () => { index = 0; score = 0; renderQuestion(); });
    root.replaceChildren(
      el("p", "quiz__progress", "Your score"),
      el("p", "quiz__score", `${score} / ${questions.length}`),
      el("p", "quiz__message", message()),
      again
    );
  }

  renderQuestion();
})();
