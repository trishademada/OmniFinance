// Shared header, footer and small DOM helpers.
const LINKS = [
  ["learn.html", "Learn"],
  ["quiz.html", "Quizzes"],
  ["calculators.html", "Calculators"],
  ["forecast.html", "Forecasts"],
  ["news.html", "News"],
  ["glossary.html", "Glossary"],
  ["account.html", "My progress"],
];

const current = location.pathname.split("/").pop() || "index.html";

document.body.insertAdjacentHTML("afterbegin", `
  <a class="skip-link" href="#main">Skip to content</a>
  <nav class="navbar navbar-expand-lg site-nav" aria-label="Main">
    <div class="container">
      <a class="navbar-brand" href="index.html">OmniFinance</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav-links"
        aria-controls="nav-links" aria-expanded="false" aria-label="Toggle menu"><span class="navbar-toggler-icon"></span></button>
      <div class="collapse navbar-collapse" id="nav-links">
        <ul class="navbar-nav ms-auto">
          ${LINKS.map(([href, label]) => `<li class="nav-item"><a class="nav-link px-lg-3 ${href === current ? "active" : ""}"
            ${href === current ? 'aria-current="page"' : ""} href="${href}">${label}</a></li>`).join("")}
        </ul>
      </div>
    </div>
  </nav>`);

document.body.insertAdjacentHTML("beforeend", `
  <footer class="site-footer"><div class="container">
    OmniFinance is for education only. It isn't financial, tax or investment advice.
  </div></footer>`);

/** Create an element; strings become text nodes, so data is never parsed as HTML. */
export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (value === true) node.setAttribute(key, "");
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  node.append(...children.filter((child) => child != null));
  return node;
}

export async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
