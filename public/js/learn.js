import { LESSONS, findLesson } from "./content.js";
import { el } from "./layout.js";
import { renderLessonRows } from "./lesson-list.js";
import { completeLesson, subscribe } from "./store.js";

const main = document.getElementById("main");
const lesson = findLesson(new URLSearchParams(location.search).get("lesson"));

if (lesson) showLesson();
else showList();

function showList() {
  const list = el("div", { class: "mt-4" });
  main.append(
    el("h1", {}, "Lessons"),
    el("p", { class: "lead" }, "Ten short reads on everyday money, each with a five-question quiz. Examples use US accounts and rules."),
    list);
  subscribe(({ progress }) =>
    renderLessonRows(list, {
      href: (item) => `learn.html?lesson=${item.id}`,
      status: (item) => (progress.lessons[item.id] ? { text: "✓ Read", done: true } : { text: `${item.minutes} min` }),
    }));
}

function showLesson() {
  document.title = `${lesson.title} | OmniFinance`;
  const body = el("div");
  body.innerHTML = lesson.body; // trusted: written in content.js
  const next = LESSONS[LESSONS.indexOf(lesson) + 1];
  const error = el("p", { class: "text-danger mt-2", role: "alert" });
  const mark = el("button", { class: "btn btn-outline-primary", type: "button", onclick: markRead }, "Mark as read");

  async function markRead() {
    error.textContent = "";
    mark.disabled = true;
    try {
      await completeLesson(lesson.id);
    } catch {
      mark.disabled = false;
      error.textContent = "That didn't save. Check your connection and try again.";
    }
  }

  main.append(
    el("article", { class: "article" },
      el("p", { class: "mb-2" }, el("a", { href: "learn.html" }, "All lessons")),
      el("h1", {}, lesson.title),
      el("p", { class: "muted" }, `${lesson.topic}, ${lesson.minutes} min read`),
      body,
      el("div", { class: "d-flex flex-wrap gap-2 mt-4" },
        el("a", { class: "btn btn-primary", href: `quiz.html?lesson=${lesson.id}` }, "Take the quiz"),
        mark),
      error,
      next && el("p", { class: "mt-4" }, "Next: ", el("a", { href: `learn.html?lesson=${next.id}` }, next.title))));

  subscribe(({ progress }) => {
    const done = Boolean(progress.lessons[lesson.id]);
    mark.disabled = done;
    mark.textContent = done ? "✓ Read" : "Mark as read";
  });
}
