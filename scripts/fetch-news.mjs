// Pulls recent items from official US finance RSS feeds into data/news.json.
// Browsers can't read these feeds directly (CORS), so this runs ahead of time:
//   node scripts/fetch-news.mjs
import { mkdir, writeFile } from "node:fs/promises";

const FEEDS = [
  { source: "Federal Reserve", topic: "Economy", url: "https://www.federalreserve.gov/feeds/press_all.xml" },
  { source: "SEC", topic: "Investing", url: "https://www.sec.gov/news/pressreleases.rss" },
  { source: "FTC Consumer Advice", topic: "Scams & consumer", url: "https://consumer.ftc.gov/blog/rss" },
  { source: "CFPB", topic: "Banking & credit", url: "https://www.consumerfinance.gov/about-us/newsroom/feed/" },
];
const PER_FEED = 8;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…" };

const decode = (text) =>
  text.replace(/&(#x?[\da-f]+|\w+);/gi, (match, code) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? match;
    const hex = code[1].toLowerCase() === "x";
    const point = parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
    return point <= 0x10ffff ? String.fromCodePoint(point) : "";
  });

function field(item, tag) {
  const raw = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"))?.[1] ?? "";
  // Decode twice: feed text is often HTML that was escaped into XML.
  return decode(decode(raw.replace(/<!\[CDATA\[|\]\]>/g, "")).replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

// The FTC feed wraps the real address in a URL-encoded <a href="..."> tag.
function cleanLink(link) {
  try {
    return decodeURIComponent(link).match(/href="([^"]+)"/)?.[1] ?? link;
  } catch {
    return link;
  }
}

function shorten(text, max = 220) {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max))}…`;
}

async function readFeed({ source, topic, url }) {
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; RSS reader)" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = await response.text();
  const items = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)]
    .map(([item]) => {
      const published = new Date(field(item, "pubDate"));
      return {
        source,
        topic,
        title: field(item, "title"),
        link: cleanLink(field(item, "link")),
        summary: shorten(field(item, "description")),
        published: Number.isNaN(published.getTime()) ? null : published.toISOString(),
      };
    })
    .filter((item) => item.title && item.published && item.link.startsWith("https://"))
    .slice(0, PER_FEED);
  if (!items.length) throw new Error("no items found");
  return items;
}

const results = await Promise.allSettled(FEEDS.map(readFeed));
const items = [];
results.forEach((result, i) => {
  if (result.status === "fulfilled") {
    items.push(...result.value);
    console.log(`${FEEDS[i].source}: ${result.value.length} items`);
  } else {
    console.warn(`${FEEDS[i].source}: skipped (${result.reason.message})`);
  }
});

if (!items.length) {
  console.error("No news fetched; existing file left unchanged.");
  process.exit(1);
}

items.sort((a, b) => b.published.localeCompare(a.published));
const dataDir = new URL("../public/data/", import.meta.url);
await mkdir(dataDir, { recursive: true });
await writeFile(
  new URL("news.json", dataDir),
  JSON.stringify({ fetchedAt: new Date().toISOString(), items }, null, 2),
);
console.log(`Wrote ${items.length} items to data/news.json`);
