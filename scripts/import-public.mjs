// Use a reviewed, public checkout only. Never copy hosting configuration or server access code.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "prettier";
const source = process.argv[2];
if (!source) throw Error("Expected a reviewed public checkout");
const read = (path) => readFileSync(join(source, path), "utf8");
if (!/['"]公开版['"]/.test(read("app/edition.ts")))
  throw Error("Expected public edition");
const files = new Map();
for (const path of [
  "app/catalog.ts",
  "app/globals.css",
  "app/edition.ts",
  "public/favicon.svg",
  "public/orbit.svg",
])
  files.set(path, read(path));
files.set("server/guide.json", read("worker/guide.json"));
files.set(
  "server/catalog.ts",
  read("worker/catalog.ts")
    .replace(
      "export type Snapshot=",
      "export interface Storage {get(key:string):Promise<{json<T>():Promise<T>}|null>;put(key:string,body:string):Promise<void>}\nexport type Snapshot=",
    )
    .replaceAll("R2Bucket", "Storage")
    .replace(
      "export async function refresh(b:Storage)",
      "export async function refresh(b:Storage, request:typeof fetch=fetch)",
    )
    .replace("await fetch(url,", "await request(url,"),
);
let ui = read("app/page.tsx");
function cut(start, end, replacement = "") {
  const i = ui.indexOf(start),
    j = ui.indexOf(end, i + 1);
  if (i < 0 || j <= i) throw Error("Check upstream changes near " + start);
  ui = ui.slice(0, i) + replacement + ui.slice(j);
}
cut("const post=", "const readJSON=");
cut("[me,M]=", "[msg,A]=");
cut(",[starred,G]=", " const file=", "\n");
cut(" const [confirming,K]", " useEffect");
cut(" readJSON('/api/me')", " readJSON('/api/stats')");
cut(" const status=new URLSearchParams", " },[])");
cut(" async function setup()", " const score=");
cut(
  " {me.login?<div",
  "</>:panel==='账户'",
  " <p>请在原仓库点击 Star，站内收藏只保存在本机。</p>",
);
cut(
  " <h3>GitHub</h3>",
  "</>:panel==='兴趣'",
  " <p>可在「我的收藏」中导入或导出书签。要在 GitHub 收藏项目，请在对应仓库点击 Star。</p>",
);
ui = ui
  .replace('K(false);G("");', "")
  .replace("{me.login||'账户与偏好'}", "兴趣偏好")
  .replaceAll("账户与偏好", "兴趣偏好")
  .replace(
    "每周日北京时间 10 点查询公开仓库",
    "数据由部署者定期从 GitHub 更新，可使用每周任务查询公开仓库",
  )
  .replace("每周更新", "定期更新");
ui = ui
  .replace(
    "D(d);H('')",
    "D(d);H('');if(d.sample) A('离线示例数据 · 部署者运行 npm run refresh 后可查看完整采集结果。')",
  )
  .replace(
    "{edition}</span>",
    "{(data as typeof initial & {sample?:boolean}).sample?'示例数据':edition}</span>",
  );
files.set("app/page.tsx", ui);
for (const [path, s] of files) {
  if (
    /RELEASE_KEY|SESSION_KEY|private[-_]key|appgprj_|oai-authenticated|私人版|\/api\/(mirror|star|connect|authorized|register)|chatgpt\.site|github_pat_|ghp_|-----BEGIN|\/workspace\//i.test(
      s,
    )
  )
    throw Error("Review excluded data in " + path);
  if (path.endsWith(".svg") && /<script|onload=|href="https?:/i.test(s))
    throw Error("Review external SVG content");
  files.set(
    path,
    path.endsWith(".svg") ? s : await format(s, { filepath: path }),
  );
}
for (const [path, body] of files) writeFileSync(path, body);
console.log(
  "Prepared " +
    files.size +
    " shared files. Review the diff before committing.",
);
