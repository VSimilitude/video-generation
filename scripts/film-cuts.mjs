// Every scene start and picture cut of a film, in frames: node scripts/film-cuts.mjs  (moon only for now)
import { build } from "esbuild"; import { writeFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
const r = await build({ entryPoints: ["src/videos/moon/Video.tsx"], bundle: true, write: false, format: "cjs", platform: "node", external: ["react", "react-dom", "remotion"], jsx: "automatic" });
writeFileSync("out/_v.cjs", r.outputFiles[0].text);
const m = await import(pathToFileURL(process.cwd() + "/out/_v.cjs").href); const S = (m.default ?? m).SCENES;
console.log(S.map((s) => `${s.id}@${s.from}${s.cuts.length ? "+" + s.cuts.join(",") : ""}`).join(" "), "total", S.at(-1).from + S.at(-1).dur);
