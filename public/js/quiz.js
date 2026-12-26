import { LESSONS, findLesson } from "./content.js";
import { el } from "./layout.js";
import { renderLessonRows } from "./lesson-list.js";
import { saveQuiz, subscribe } from "./store.js";

const main = document.getElementById("main");
const id = new URLSearchParams(location.search).get("lesson");

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// The mixed challenge draws ten questions from every topic.
const lesson = id === "mixed"
  ? { id, title: "Mixed challenge", quiz: shuffle(LESSONS.flatMap((item) => item.quiz)).slice(0, 10) }
  : findLesson(id);

if (lesson) startQuiz();
else showList();

function showList() {
  const list = el("div", { class: "mt-4" });
  const best = el("span", { class: "muted" });
  main.append(
    el("h1", {}, "Quizzes"),
    el("p", { class: "lead" }, "Five questions per topic. You'll see why each answer is right as you go, and your best score is kept."),
    el("div", { class: "panel d-flex flex-wrap align-items-center gap-3 mt-4" },
      el("div", { class: "flex-grow-1" }, el("h2", { class: "h3 mb-1" }, "Mixed challenge"), "Ten random questions from every topic. ", best),
      el("a", { class: "btn btn-primary", href: "quiz.html?lesson=mixed" }, "Start the challenge")),
    list);
  subscribe(({ progress }) => {
    const mixed = progress.quizzes.mixed;
    best.textContent = mixed ? `Your best: ${mixed.best}/${mixed.total}.` : "";
    renderLessonRows(list, {
      href: (item) => `quiz.html?lesson=${item.id}`,
      status: (item) => {
        const result = progress.quizzes[item.id];
        return result ? { text: `Best ${result.best}/${result.total}`, done: result.best === result.total } : { text: "Not taken" };
      },
    });
  });
}

function startQuiz() {
  document.title = `Quiz: ${lesson.title} | OmniFinance`;
  const questions = shuffle(lesson.quiz);
  const missed = [];
  let index = 0;
  let score = 0;
  const stage = el("div", { class: "panel" });
  main.append(el("div", { class: "quiz" },
    el("p", { class: "mb-2" }, el("a", { href: "quiz.html" }, "All quizzes")),
    el("h1", { class: "h2 mb-4" }, lesson.title),
    stage));
  showQuestion();

  function showQuestion() {
    const question = questions[index];
    const correct = question.options[0];
    const heading = el("legend", { class: "h3 mb-3", tabindex: "-1" }, question.q);
    const rows = shuffle(question.options).map((option) => {
      const input = el("input", { type: "radio", name: "answer", value: option, required: true });
      const mark = el("span", { class: "verdict" });
      return { option, input, mark, label: el("label", { class: "option" }, input, el("span", {}, option), mark) };
    });
    const feedback = el("div", { role: "status" });
    const button = el("button", { class: "btn btn-primary mt-2", type: "submit" }, "Check answer");
    const fieldset = el("fieldset", {}, heading, ...rows.map((row) => row.label));
    let answered = false;

    const form = el("form", {
      onsubmit: (event) => {
        event.preventDefault();
        if (answered) {
          index += 1;
          if (index < questions.length) showQuestion();
          else finish();
          return;
        }
        answered = true;
        const chosen = rows.find((row) => row.input.checked);
        const isRight = chosen.option === correct;
        if (isRight) score += 1;
        else missed.push(question);
        for (const row of rows) {
          row.input.disabled = true;
          if (row.option === correct) {
            row.label.classList.add("right");
            row.mark.textContent = "✓ Correct";
          } else if (row === chosen) {
            row.label.classList.add("wrong");
            row.mark.textContent = "✗ Your answer";
          }
        }
        feedback.append(el("p", { class: "mt-3" }, el("strong", {}, isRight ? "Right. " : "Not quite. "), question.why));
        button.textContent = index + 1 < questions.length ? "Next question" : "See your score";
      },
    }, fieldset, feedback, button);

    const percent = (index / questions.length) * 100;
    stage.replaceChildren(
      el("p", { class: "muted mb-2" }, `Question ${index + 1} of ${questions.length}`),
      el("div", { class: "progress mb-4", role: "progressbar", "aria-label": "Quiz progress", "aria-valuenow": percent, "aria-valuemin": 0, "aria-valuemax": 100 },
        el("div", { class: "progress-bar", style: `width:${percent}%` })),
      form);
    if (index > 0) heading.focus();
  }

  async function finish() {
    const saved = el("p", { class: "muted", role: "status" }, "Saving your score…");
    const heading = el("h2", { tabindex: "-1" }, `You got ${score} of ${questions.length}`);
    stage.replaceChildren(
      heading,
      el("p", {}, missed.length ? "Worth another look:" : "Every answer right. Nothing to review."),
      missed.length ? el("ul", {}, ...missed.map((q) => el("li", { class: "mb-2" }, `${q.q} `, el("strong", {}, q.options[0])))) : "",
      el("div", { class: "d-flex flex-wrap gap-2 my-3" },
        el("button", { class: "btn btn-primary", type: "button", onclick: () => location.reload() }, "Try again"),
        el("a", { class: "btn btn-outline-primary", href: id === "mixed" ? "learn.html" : `learn.html?lesson=${id}` }, id === "mixed" ? "Browse lessons" : "Review the lesson")),
      saved);
    heading.focus();
    try {
      await saveQuiz(lesson.id, score, questions.length);
      saved.replaceChildren("Score saved to ", el("a", { href: "account.html" }, "My progress"), ".");
    } catch {
      saved.textContent = "Your score didn't save. Check your connection and try the quiz again.";
    }
  }
}
