import { build } from "esbuild";
import { mkdir, copyFile } from "node:fs/promises";
await mkdir("dist", { recursive: true });
await build({
  entryPoints: ["app/main.tsx"],
  outfile: "dist/app.js",
  bundle: true,
  external: ["/orbit.svg"],
  minify: true,
  jsx: "automatic",
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"' },
});
for (const path of ["index.html", "favicon.svg", "orbit.svg"])
  await copyFile("public/" + path, "dist/" + path);
