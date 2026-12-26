import { el, formatDate, loadJson } from "./layout.js";

const list = document.getElementById("news-list");
const filter = document.getElementById("topic");
const updated = document.getElementById("updated");

try {
  const { fetchedAt, items } = await loadJson("data/news.json");
  updated.textContent = `Last updated ${formatDate(fetchedAt)}`;
  for (const topic of [...new Set(items.map((item) => item.topic))].sort()) filter.append(el("option", {}, topic));

  const render = () => {
    const shown = items.filter((item) => !filter.value || item.topic === filter.value);
    list.replaceChildren(...shown.map((item) =>
      el("article", { class: "news-item" },
        el("div", { class: "news-meta mb-1" }, `${item.source}, ${formatDate(item.published)}`),
        // The feed is outside data: only ever link to https addresses.
        el("h2", {}, item.link.startsWith("https://")
          ? el("a", { href: item.link, target: "_blank", rel: "noopener noreferrer" }, item.title)
          : item.title),
        item.summary && !item.summary.startsWith(item.title.slice(0, 60)) ? el("p", {}, item.summary) : null)));
  };
  filter.addEventListener("change", render);
  render();
} catch (error) {
  console.error(error);
  filter.disabled = true;
  list.replaceChildren(el("p", { class: "notice" }, "News couldn't be loaded. Run node scripts/fetch-news.mjs, then refresh this page."));
}
