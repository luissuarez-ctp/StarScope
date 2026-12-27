import { initial, classify, types, valid, type Repo } from "../app/catalog";
import guide from "./guide.json";
const curated: Record<string, string[]> = guide;
export interface Storage {
  get(key: string): Promise<{ json<T>(): Promise<T> } | null>;
  put(key: string, body: string): Promise<void>;
}
export type Snapshot = typeof initial;
export const today = () =>
  new Date(Date.now() + 28800000).toISOString().slice(0, 10);
export const read = async (b: Storage): Promise<Snapshot> =>
  (await (await b.get("current.json"))?.json<Snapshot>()) || initial;
export const safe = (s: Snapshot): Snapshot => {
  const rows: Repo[] = [];
  for (const x of s.rows) {
    if (
      x.approx ||
      !valid(x.n) ||
      !Number.isSafeInteger(x.a) ||
      !Number.isSafeInteger(x.b) ||
      x.a < 0 ||
      x.b < 0
    )
      continue;
    const key = x.n.toLowerCase(),
      t = String(x.t || "")
        .split(" ")
        .filter((k) => /^[a-z0-9-]{1,50}$/.test(k))
        .slice(0, 12)
        .join(" ");
    const c =
      curated[key]?.[0] ||
      (types.slice(1).includes(x.c) ? x.c : classify(key + " " + t));
    const d =
      curated[key]?.[1] ||
      "主题 · " + (t.split(" ").filter(Boolean).slice(0, 5).join(" / ") || c);
    rows.push({
      n: x.n,
      l: String(x.l || "其他").slice(0, 32),
      a: x.a,
      b: x.b,
      d,
      c,
      t,
      u: x.u?.slice(0, 24),
      g: Number.isSafeInteger(x.g) ? x.g : undefined,
    });
  }
  return { rows, date: s.date, sources: s.sources };
};
const queries = [
  "topic:llm",
  "topic:ai-agent",
  "topic:ai-tools",
  "topic:rag",
  "topic:ai-coding",
  "topic:ollama",
  "topic:llm",
  "topic:ai-agent",
];
export async function refresh(b: Storage, request: typeof fetch = fetch) {
  const old = await read(b),
    date = today();
  if (old.date === date && old.sources === 8) return safe(old);
  const days = (Date.parse(date) - Date.parse(old.date)) / 86400000;
  const base = new Map(old.rows.map((x) => [x.n.toLowerCase(), x]));
  const rows = new Map<string, Repo>();
  for (let j = 0; j < queries.length; j++) {
    const url = new URL("https://api.github.com/search/repositories");
    url.search = new URLSearchParams({
      q: queries[j] + " archived:false fork:false is:public",
      sort: j >= 6 ? "forks" : "stars",
      order: "desc",
      per_page: "100",
    }).toString();
    const res = await request(url, {
      headers: {
        "User-Agent": "StarScope-Weekly",
        Accept: "application/vnd.github+json",
      },
      signal: AbortSignal.timeout(12500),
    });
    if (!res.ok) throw Error("source");
    const data: any = await res.json();
    if (!data.items?.length || data.incomplete_results) throw Error("partial");
    for (const x of data.items) {
      if (!valid(x.full_name) || x.private || x.archived || x.fork) continue;
      const key = x.full_name.toLowerCase(),
        before = base.get(key),
        t = (x.topics || []).join(" "),
        a = x.stargazers_count;
      const g =
        before && !before.approx && days >= 6 && days <= 8
          ? a - before.a
          : undefined;
      if (!rows.has(key))
        rows.set(key, {
          n: x.full_name,
          a,
          b: x.forks_count,
          l: x.language || "其他",
          c: classify(key + " " + t + " " + x.description),
          d: "",
          t,
          u: x.pushed_at,
          g,
        });
    }
  }
  const next = safe({ date, rows: [...rows.values()], sources: 8 });
  if (next.rows.length < 100) throw Error("short");
  await b.put("previous.json", JSON.stringify(old));
  await b.put("current.json", JSON.stringify(next));
  return next;
}
