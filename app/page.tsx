"use client";
import { edition } from "./edition";
import { useEffect, useState, useRef } from "react";
import {
  Star,
  GitFork,
  TrendingUp,
  Sparkles,
  Search,
  Bookmark,
  ChevronDown,
  Info,
  X,
  Compass,
  Clock3,
  Layers,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  SlidersHorizontal,
  Settings2,
  Download,
  Upload,
  UserRound,
  ChartNoAxesColumn,
} from "lucide-react";
import { initial, types, valid, reasons, type Repo } from "./catalog";
const siteRepo = "luissuarez-ctp/StarScope";
const siteDescription = "发现热门 AI 工具，追踪每周增长，收藏常用项目。";
const siteKeywords =
  (siteRepo + " GitHub TypeScript AI 工具榜 本站源码 " + siteDescription).toLowerCase();
const tabs = ["Star 最多", "Fork 最多", "增长最快", "最适合我", "最近更新"],
  icons = [Star, GitFork, TrendingUp, Sparkles, Clock3];
const colors: Record<string, string> = {
  Python: "#3776ac",
  TypeScript: "#3479c7",
  JavaScript: "#efc441",
  Rust: "#c56a43",
  Go: "#00abc4",
  "C++": "#ec6295",
  HTML: "#ec633c",
  Shell: "#82b84c",
};
const fmt = (n: number) =>
  n >= 1000 ? (n / 1000).toFixed(1) + "k" : n.toLocaleString();
function Avatar({ x }: { x: Repo }) {
  const color = colors[x.l] || "#5366b8";
  return (
    <span className="avatar" style={{ color, background: color + "12" }}>
      {x.n.split("/")[1].slice(0, 2).toUpperCase()}
    </span>
  );
}
const readJSON = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw Error();
  return r.json() as Promise<any>;
};
export default function Home() {
  const [data, D] = useState(initial),
    [q, Q] = useState(""),
    [cat, C] = useState("全部"),
    [tab, T] = useState(0),
    [lang, L] = useState(""),
    [saved, S] = useState<string[]>([]),
    [only, O] = useState(false),
    [page, P] = useState(0),
    [item, I] = useState<Repo | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [prefs, F] = useState<string[]>([]),
    [panel, B] = useState(""),
    [stats, V] = useState({ total: 0, today: 0 }),
    [msg, A] = useState(""),
    [loading, H] = useState("正在读取榜单…");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.starscope || "[]"),
        f = JSON.parse(localStorage.scopePrefs || "[]");
      if (Array.isArray(a)) S(a.filter(valid));
      if (Array.isArray(f)) F(f.filter((x) => types.slice(1).includes(x)));
    } catch {}
    readJSON("/api/catalog")
      .then((d) => {
        if (d?.rows?.length) {
          D(d);
          H("");
          if (d.sample)
            A(
              "离线示例数据 · 部署者运行 npm run refresh 后可查看完整采集结果。",
            );
        } else H("首期数据同步中，请稍后刷新。");
      })
      .catch(() => H("榜单暂时无法读取，请刷新重试。"));
    readJSON("/api/stats")
      .then(V)
      .catch(() => {});
  }, []);
  function store(a: string[]) {
    S(a);
    try {
      localStorage.starscope = JSON.stringify(a);
    } catch {
      A("浏览器限制了存储，收藏仅在本次页面有效。");
    }
  }
  function save(n: string) {
    store(saved.includes(n) ? saved.filter((v) => v !== n) : [...saved, n]);
  }
  function prefer(c: string) {
    const f = prefs.includes(c) ? prefs.filter((x) => x !== c) : [...prefs, c];
    F(f);
    P(0);
    try {
      localStorage.scopePrefs = JSON.stringify(f);
    } catch {
      A("偏好仅在本次页面有效。");
    }
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ projects: saved }, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "StarScope-favorites.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  async function merge(f?: File) {
    if (!f) return;
    try {
      if (f.size > 500000) throw Error();
      const d = JSON.parse(await f.text()),
        a = Array.isArray(d) ? d : d.projects;
      if (!Array.isArray(a) || a.length > 3000 || !a.every(valid))
        throw Error();
      const names = new Map(data.rows.map((x) => [x.n.toLowerCase(), x.n]));
      names.set(siteRepo.toLowerCase(), siteRepo);
      const next = [
        ...new Set([
          ...saved,
          ...a.map((x: string) => names.get(x.toLowerCase()) || x),
        ]),
      ];
      store(next);
      A(
        "新增 " +
          (next.length - saved.length) +
          " 个本地收藏，仅展示当期收录的项目。",
      );
    } catch {
      A("导入失败，请使用本站导出的 JSON 文件。");
    }
  }
  const score = (x: Repo) => (prefs.includes(x.c) ? 1 : 0);
  function show(label: string) {
    I(null);
    B(label);
    dialog.current?.showModal();
  }
  function reset(o = false) {
    O(o);
    C("全部");
    Q("");
    T(0);
    L("");
    P(0);
  }
  function info(x: Repo | null) {
    B("说明");
    I(x);
    dialog.current?.showModal();
  }
  const siteSaved = saved.includes(siteRepo);
  const showSite =
    (!only || siteSaved) &&
    cat === "全部" &&
    (!lang || lang === "TypeScript") &&
    q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) => siteKeywords.includes(word));
  const rankedRows = data.rows.filter(
    (x) => x.n.toLowerCase() !== siteRepo.toLowerCase(),
  );
  const list = rankedRows
    .filter(
      (x) =>
        (!only || saved.includes(x.n)) &&
        (cat === "全部" || cat === x.c) &&
        (!lang || lang === x.l) &&
        q
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .every((k) =>
            [x.n, x.l, x.c, x.d, x.t, reasons[x.c]]
              .join(" ")
              .toLowerCase()
              .includes(k),
          ) &&
        (tab !== 2 || x.g != null) &&
        (tab !== 4 || x.u) &&
        (tab !== 3 || !prefs.length || prefs.includes(x.c)),
    )
    .sort(
      (a, b) =>
        [
          b.a - a.a,
          b.b - a.b,
          (b.g || 0) - (a.g || 0),
          score(b) - score(a),
          (b.u || "").localeCompare(a.u || ""),
        ][tab] || b.a - a.a,
    );
  const p = Math.min(page, Math.max(0, Math.ceil(list.length / 15) - 1));
  return (
    <>
      <header>
        <nav>
          <button className="brand" onClick={() => reset()}>
            <img src="/favicon.svg" alt="" />
            StarScope
          </button>
          <button className={!only ? "active" : ""} onClick={() => reset()}>
            <Compass />
            项目发现
          </button>
          <button className={only ? "active" : ""} onClick={() => reset(true)}>
            <Bookmark />
            我的收藏
          </button>
          <button className="about" onClick={() => info(null)}>
            <Info />
            <span>榜单说明</span>
          </button>
          <button
            className="profile"
            onClick={() => show("账户")}
            aria-label="兴趣偏好"
          >
            <UserRound />
            <span>兴趣偏好</span>
          </button>
        </nav>
      </header>
      <main>
        {msg && (
          <button className="notice" onClick={() => A("")}>
            {msg}
            <X />
          </button>
        )}
        <section className="hero">
          <h1>
            {only ? "我的收藏" : "AI 工具榜"}
            <span className="edition">
              {(data as typeof initial & { sample?: boolean }).sample
                ? "示例数据"
                : edition}
            </span>
          </h1>
          <div className="meta">
            <Layers />
            {only
              ? "本机收藏 " + saved.length + " 个项目"
              : "收录 " + rankedRows.length + " 个 GitHub 项目"}
            <em />
            <RefreshCw />
            {data.date ? data.date.replaceAll("-", ".") + " 更新" : "同步中"}
          </div>
          <label className="search">
            <Search />
            <input
              type="search"
              value={q}
              placeholder="搜索项目名称、作者或关键词"
              onChange={(e) => {
                Q(e.target.value);
                P(0);
              }}
            />
          </label>
        </section>
        <div className="tabs">
          {tabs.map((t, i) => {
            const Icon = icons[i];
            return (
              <button
                key={t}
                className={tab === i ? "active" : ""}
                onClick={() => {
                  T(i);
                  P(0);
                }}
              >
                <Icon />
                {t}
              </button>
            );
          })}
        </div>
        {tab === 3 && (
          <div className="actions">
            <button onClick={() => show("兴趣")}>
              <Settings2 />
              设置兴趣
            </button>
            <span>
              {prefs.length
                ? "根据 " + prefs.join("、") + " 匹配"
                : "选择兴趣可定制推荐，当前按 Star 排序。"}
            </span>
          </div>
        )}
        {only && (
          <div className="actions">
            <button onClick={download} disabled={!saved.length}>
              <Download />
              导出收藏
            </button>
            <button onClick={() => file.current?.click()}>
              <Upload />
              导入收藏
            </button>
            <input
              hidden
              ref={file}
              type="file"
              accept=".json"
              onChange={(e) => {
                merge(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <span>
              仅保存在本机 · 导入不会发送 Star ·
              当期未收录的项目仅保留在导出文件中
            </span>
          </div>
        )}
        <div className="filters">
          <div>
            {types.map((c) => (
              <button
                className={cat === c ? "picked" : ""}
                key={c}
                onClick={() => {
                  C(c);
                  P(0);
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <label>
            <SlidersHorizontal />
            <select
              aria-label="编程语言"
              value={lang}
              onChange={(e) => {
                L(e.target.value);
                P(0);
              }}
            >
              <option value="">全部语言</option>
              {[...new Set(data.rows.map((x) => x.l))].sort().map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <ChevronDown />
          </label>
        </div>
        <article>
          <div className="row th">
            <span>排名</span>
            <span>项目名称</span>
            <span>开发语言</span>
            <span className={tab === 0 ? "blue" : ""}>Stars</span>
            <span className={tab === 1 ? "blue" : ""}>Forks</span>
            <span>{tab === 4 ? "推送日期" : "周增 Star"}</span>
            <span>收藏</span>
          </div>
          {showSite && p === 0 && (
            <div className="row entry site-pin">
              <span>
                <b>置顶</b>
              </span>
              <a
                className="project"
                href={"https://github.com/" + siteRepo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={"在 GitHub 打开本站源码 " + siteRepo + "（新窗口）"}
              >
                <span className="avatar">
                  <img src="/favicon.svg" alt="" />
                </span>
                <div>
                  <strong>StarScope</strong>
                  <small>{siteRepo.split("/")[0]}</small>
                  <mark>本站源码</mark>
                  <p>{siteDescription}</p>
                </div>
                <span className="repo-link">查看 GitHub 仓库</span>
              </a>
              <button
                aria-label={siteSaved ? "取消收藏 StarScope" : "收藏 StarScope"}
                aria-pressed={siteSaved}
                className={siteSaved ? "blue" : ""}
                onClick={() => save(siteRepo)}
              >
                <Bookmark fill={siteSaved ? "currentColor" : "none"} />
              </button>
            </div>
          )}
          {list.slice(p * 15, p * 15 + 15).map((x, i) => {
            const [owner, title] = x.n.split("/"),
              rank = p * 15 + i + 1,
              f = saved.includes(x.n);
            return (
              <div key={x.n} className="row entry">
                <span>
                  <b className={"rank r" + rank}>{rank}</b>
                </span>
                <button className="project" onClick={() => info(x)}>
                  <Avatar x={x} />
                  <div>
                    <strong>{title}</strong>
                    <small>{owner}</small>
                    <mark>{x.c}</mark>
                    <p>
                      {tab === 3 && prefs.length
                        ? "匹配" + x.c + " · " + x.d
                        : x.d}
                    </p>
                  </div>
                </button>
                <span className="lang">
                  <i style={{ background: colors[x.l] || "#8892a5" }} />
                  {x.l}
                </span>
                <span title={String(x.a)}>
                  <Star />
                  {fmt(x.a)}
                </span>
                <span title={String(x.b)}>
                  <GitFork />
                  {fmt(x.b)}
                </span>
                <span
                  className={
                    tab === 4
                      ? "date"
                      : x.g && x.g > 0 && tab !== 4
                        ? "green"
                        : ""
                  }
                >
                  {tab === 4
                    ? x.u?.slice(0, 10)
                    : x.g == null
                      ? "—"
                      : (x.g > 0 ? "+" : "") + x.g}
                </span>
                <button
                  aria-label={f ? "取消收藏" : "收藏 " + title}
                  className={f ? "blue" : ""}
                  onClick={() => save(x.n)}
                >
                  <Bookmark fill={f ? "currentColor" : "none"} />
                </button>
              </div>
            );
          })}
          {!list.length && (!showSite || (!only && !q.trim() && !lang)) && (
            <div className="empty">
              {loading
                ? loading
                : tab === 2 && !data.rows.some((x) => x.g != null)
                  ? "正在积累周榜数据，获得两期可比的 GitHub 记录后显示增量。"
                  : tab === 4 && !data.sources
                    ? "等待 GitHub 接口同步推送时间。"
                    : only && !saved.length
                      ? "点击项目右侧的书签，收藏感兴趣的工具。"
                      : "没有匹配的项目"}
              <button onClick={() => reset()}>查看全部项目</button>
            </div>
          )}
        </article>
        <footer>
          {only
            ? "共 " + (list.length + Number(showSite)) + " 个收藏项目"
            : "共 " + list.length + " 个上榜项目"}{" "}
          <button onClick={() => info(null)}>数据与声明</button>
          <div />
          <button
            disabled={!p}
            onClick={() => {
              P(p - 1);
              scrollTo(0, 0);
            }}
          >
            <ChevronLeft />
          </button>
          {p + 1} / {Math.max(1, Math.ceil(list.length / 15))}
          <button
            disabled={(p + 1) * 15 >= list.length}
            onClick={() => {
              P(p + 1);
              scrollTo(0, 0);
            }}
          >
            <ChevronRight />
          </button>
        </footer>
        <div className="foot">
          <button onClick={() => show("说明")}>
            <ChartNoAxesColumn />
            今日浏览 {stats.today} · 累计 {stats.total}
          </button>
          <span>
            数据来自 GitHub 公开仓库 · 第三方项目由原作者维护 · 非 GitHub
            官方服务
          </span>
        </div>
      </main>
      <dialog ref={dialog}>
        <button
          className="close"
          aria-label="关闭"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {item ? (
          <>
            <h2>{item.n}</h2>
            <p>{item.d}</p>
            <p>
              {item.c} · {item.l} · {item.a.toLocaleString()} Stars ·{" "}
              {item.b.toLocaleString()} Forks
            </p>
            <p>
              数据采集于 {data.date}，最近推送 {item.u?.slice(0, 10) || "未知"}
              （UTC）。{item.g != null ? "周增 " + item.g + " Stars。" : ""}
            </p>
            <p>
              使用前请查阅原仓库许可证并自行评估安全性。站内收藏和 GitHub Star
              独立。
            </p>
            <div className="buttons">
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={"https://github.com/" + item.n}
              >
                查看原仓库
              </a>
              <button onClick={() => save(item.n)}>
                <Bookmark />
                {saved.includes(item.n) ? "取消本地收藏" : "本地收藏"}
              </button>
            </div>
            <p>请在原仓库点击 Star，站内收藏只保存在本机。</p>
          </>
        ) : panel === "账户" ? (
          <>
            <h2>兴趣偏好</h2>
            <button className="line" onClick={() => show("兴趣")}>
              <Settings2 />
              兴趣偏好 · {prefs.length || "未设置"}
            </button>
            <p>
              可在「我的收藏」中导入或导出书签。要在 GitHub
              收藏项目，请在对应仓库点击 Star。
            </p>
          </>
        ) : panel === "兴趣" ? (
          <>
            <h2>选择你感兴趣的方向</h2>
            <p>
              可多选。推荐按所选方向筛选，再按 Star 数排序。偏好仅存于此浏览器。
            </p>
            <div className="choices">
              {types.slice(1).map((c) => (
                <button
                  key={c}
                  aria-pressed={prefs.includes(c)}
                  className={prefs.includes(c) ? "picked" : ""}
                  onClick={() => prefer(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              className="line"
              onClick={() => {
                reset();
                T(3);
                dialog.current?.close();
              }}
            >
              查看推荐
            </button>
          </>
        ) : (
          <>
            <h2>数据与免责声明</h2>
            <p>
              本站独立运营，与 GitHub
              及各项目无隶属或背书关系。数据由部署者定期从 GitHub
              更新，可使用每周任务查询公开仓库，按 6 个 AI 主题取 Star 前
              100，其中 2 个主题另取 Fork 前
              100，再去重。仅在样本内排名，不代表全站。
            </p>
            <p>
              本期 {data.date} · {data.sources}/8
              组查询。缺失或不完整时保留上次完整数据。列表数字经缩写，详情提供采集时的计数。周增只对比相隔
              6–8 天的两期记录。分类根据标签与关键词推断，可能有误。
            </p>
            <p>StarScope 为本站置顶项目，不参与排名，也不计入上榜项目数。</p>
            <h3>项目权利与安全</h3>
            <p>
              项目及商标归相应权利人所有。本站仅提供索引和链接，不托管第三方代码。公开可见不代表可以自由复制、修改或商用。以原仓库最新许可为准。排名不保证质量、适用性或安全性。
            </p>
            <h3>访问和存储</h3>
            <p>
              本站按北京时间累计首页请求次数，包含刷新和可能的机器人访问，不等于独立访客数。统计表只存日期和次数。搜索、偏好和收藏仅在本机处理，清除浏览器数据会丢失收藏。第三方链接适用对方的隐私政策。
            </p>
            <a
              href="https://docs.github.com/zh/site-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="textlink"
            >
              GitHub 站点政策
            </a>
          </>
        )}
      </dialog>
    </>
  );
}
