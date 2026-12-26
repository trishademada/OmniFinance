import { LESSONS } from "./content.js";
import { el } from "./layout.js";
import { nextStep, summarize } from "./progress.js";
import { accountsEnabled, ready, resetPassword, signIn, signOut, signUp, subscribe } from "./store.js";

const byId = (id) => document.getElementById(id);
const form = byId("auth-form");
const message = byId("auth-message");

const ERRORS = {
  "auth/invalid-credential": "That email and password don't match an account.",
  "auth/email-already-in-use": "There's already an account with that email. Sign in instead.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/invalid-email": "Enter a full email address, like name@example.com.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "Can't reach the server. Check your connection and try again.",
};

function say(text, isError = false) {
  message.textContent = text;
  message.className = isError ? "text-danger mt-3 mb-0" : "mt-3 mb-0";
}

async function attempt(action, success = "") {
  say("Working…");
  try {
    await action();
    say(success);
  } catch (error) {
    console.error(error);
    say(ERRORS[error.code] ?? "Something went wrong. Try again.", true);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const { email, password } = form.elements;
  const action = event.submitter?.value === "signup" ? signUp : signIn;
  attempt(async () => {
    await action(email.value, password.value);
    password.value = "";
  });
});
byId("reset").addEventListener("click", () => {
  const { email } = form.elements;
  if (!email.reportValidity()) return;
  attempt(() => resetPassword(email.value), "If that email has an account, a reset link is on its way.");
});
byId("sign-out").addEventListener("click", () => attempt(signOut));

byId("guest-note").hidden = accountsEnabled;
ready.catch(() => {
  if (!byId("load-error").textContent) byId("load-error").textContent = "Accounts can't be reached right now. Refresh to try again.";
});

subscribe(({ user, progress, loadError }) => {
  byId("load-error").textContent = loadError ? "You're signed in, but your saved progress couldn't be loaded. Refresh to try again." : "";
  form.hidden = !accountsEnabled || Boolean(user);
  byId("signed-in").hidden = !user;
  byId("user-email").textContent = user?.email ?? "";

  const totals = summarize(LESSONS, progress);
  byId("percent").textContent = `${totals.percent}%`;
  byId("meter").style.width = `${totals.percent}%`;
  byId("meter").parentElement.setAttribute("aria-valuenow", totals.percent);
  byId("read").textContent = `${totals.read} of ${LESSONS.length}`;
  byId("average").textContent = totals.average === null ? "None yet" : `${totals.average}%`;
  byId("perfect").textContent = `${totals.perfect} of ${LESSONS.length}`;

  const next = nextStep(LESSONS, progress);
  byId("next").replaceChildren(...(next
    ? [el("h2", {}, "Next up"), el("p", { class: "h3" }, next.lesson.title), el("p", {}, next.reason),
      el("a", { class: "btn btn-primary", href: `${next.page}.html?lesson=${next.lesson.id}` }, next.action)]
    : [el("h2", {}, "All done"), el("p", {}, "Every lesson read and every quiz perfect. The mixed challenge will keep you sharp."),
      el("a", { class: "btn btn-primary", href: "quiz.html?lesson=mixed" }, "Start the challenge")]));

  byId("progress-rows").replaceChildren(...LESSONS.map((lesson) => {
    const result = progress.quizzes[lesson.id];
    return el("tr", {},
      el("th", { scope: "row", class: "fw-normal" }, lesson.title),
      el("td", {}, progress.lessons[lesson.id]
        ? el("span", { class: "status done" }, "✓ Read")
        : el("a", { href: `learn.html?lesson=${lesson.id}` }, "Read")),
      el("td", {}, el("a", { href: `quiz.html?lesson=${lesson.id}` }, result ? `${result.best}/${result.total}` : "Take quiz")),
      el("td", { class: "text-end" }, String(result?.attempts ?? 0)));
  }));
});
