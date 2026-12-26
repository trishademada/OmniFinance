import { LESSONS } from "./content.js";
import { el } from "./layout.js";

/** Render lesson rows. `status(lesson)` returns { text, done }. */
export function renderLessonRows(container, { href, status, lessons = LESSONS }) {
  container.replaceChildren(
    ...lessons.map((lesson) => {
      const { text, done } = status(lesson);
      return el("a", { class: "lesson-row", href: href(lesson) },
        el("span", { class: "topic" }, lesson.topic),
        el("div", {}, el("h3", {}, lesson.title), el("p", {}, lesson.summary)),
        el("span", { class: `status ${done ? "done" : ""}` }, text));
    }),
  );
}
