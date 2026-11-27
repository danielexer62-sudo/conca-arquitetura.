// Gera a versão publicada em dist/: HTML, CSS e JS minificados e o JS ofuscado.
// Os arquivos-fonte legíveis ficam só no repositório.
import { readFile, writeFile, mkdir, cp, rm, readdir } from "node:fs/promises";
import { minify as minifyJs } from "terser";
import JavaScriptObfuscator from "javascript-obfuscator";
import { transform } from "lightningcss";
import { minify as minifyHtml } from "html-minifier-terser";

const out = "dist";
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp("assets", `${out}/assets`, { recursive: true });

const files = await readdir(".");
for (const f of files) {
  if (f.endsWith(".js") && f !== "build.mjs") {
    const src = await readFile(f, "utf8");
    const min = (await minifyJs(src, { compress: { passes: 2 }, mangle: { toplevel: true }, format: { comments: false } })).code;
    const obf = JavaScriptObfuscator.obfuscate(min, {
      compact: true,
      identifierNamesGenerator: "hexadecimal",
      stringArray: true,
      stringArrayEncoding: ["base64"],
      stringArrayThreshold: 0.75,
      splitStrings: false,
      controlFlowFlattening: false,
      deadCodeInjection: false,
      selfDefending: false,
      renameGlobals: false
    }).getObfuscatedCode();
    await writeFile(`${out}/${f}`, obf);
  } else if (f.endsWith(".css")) {
    const { code } = transform({ filename: f, code: await readFile(f), minify: true });
    await writeFile(`${out}/${f}`, code);
  } else if (f.endsWith(".html")) {
    const html = await minifyHtml(await readFile(f, "utf8"), {
      collapseWhitespace: true, removeComments: true, minifyCSS: true, minifyJS: true,
      removeRedundantAttributes: true, useShortDoctype: true
    });
    await writeFile(`${out}/${f}`, html);
  }
}
console.log("dist pronto");
