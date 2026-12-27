import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import type { Storage } from "./catalog";
export function disk(root = ".state"): Storage {
  function file(name: string) {
    if (!["current.json", "previous.json", "daily.json"].includes(name))
      throw Error("Unexpected storage key");
    return join(root, name);
  }
  return {
    async get(key) {
      try {
        const raw = await readFile(file(key), "utf8");
        return {
          async json<T>() {
            return JSON.parse(raw) as T;
          },
        };
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw err;
      }
    },
    async put(key, body) {
      const target = file(key);
      await mkdir(root, { recursive: true });
      const tmp = target + "." + randomUUID();
      await writeFile(tmp, body, { flag: "wx", mode: 0o600 });
      await rename(tmp, target);
    },
  };
}
