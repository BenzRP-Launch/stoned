/* =========================================================
   STONED site build
   src/  ->  dist/  (HTML/CSS minified, JS obfuscated)
   ========================================================= */

const path = require("path");
const fs = require("fs-extra");
const { minify } = require("html-minifier-terser");
const CleanCSS = require("clean-css");
const JavaScriptObfuscator = require("javascript-obfuscator");

const root = __dirname;
const src = path.join(root, "src");
const dist = path.join(root, "dist");

const OBFUSCATOR_OPTIONS = {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.25,
  deadCodeInjection: true,
  deadCodeInjectionThreshold: 0.15,
  debugProtection: false,
  disableConsoleOutput: true,
  identifierNamesGenerator: "hexadecimal",
  numbersToExpressions: true,
  renameGlobals: true,
  selfDefending: true,
  simplify: true,
  splitStrings: true,
  splitStringsChunkLength: 8,
  stringArray: true,
  stringArrayCallsTransform: true,
  stringArrayCallsTransformThreshold: 0.5,
  stringArrayEncoding: ["base64"],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayWrappersCount: 2,
  stringArrayWrappersType: "variable",
  stringArrayThreshold: 0.7,
  transformObjectKeys: true,
  unicodeEscapeSequence: false,
};

async function build() {
  await fs.remove(dist);
  await fs.ensureDir(dist);

  const version = Date.now().toString(36);
  const html = (await fs.readFile(path.join(src, "index.html"), "utf8"))
    .replace('href="style.css"', `href="style.css?v=${version}"`)
    .replace('src="js/app.js"', `src="js/app.js?v=${version}"`);
  const htmlOut = await minify(html, {
    collapseWhitespace: true,
    conservativeCollapse: false,
    removeComments: true,
    useShortDoctype: true,
    removeRedundantAttributes: true,
    collapseBooleanAttributes: true,
    keepClosingSlash: true,
    minifyCSS: false,
    minifyJS: false,
  });
  await fs.writeFile(path.join(dist, "index.html"), htmlOut);

  const css = await fs.readFile(path.join(src, "style.css"), "utf8");
  const cssResult = new CleanCSS({ level: 2 }).minify(css);
  if (cssResult.errors.length) {
    throw new Error(`CSS minify failed: ${cssResult.errors.join("; ")}`);
  }
  await fs.writeFile(path.join(dist, "style.css"), cssResult.styles);

  const js = await fs.readFile(path.join(src, "js", "app.js"), "utf8");
  const jsOut = JavaScriptObfuscator.obfuscate(js, OBFUSCATOR_OPTIONS).getObfuscatedCode();
  await fs.ensureDir(path.join(dist, "js"));
  await fs.writeFile(path.join(dist, "js", "app.js"), jsOut);

  await fs.copy(path.join(src, "assets"), path.join(dist, "assets"));

  for (const name of ["CNAME", ".nojekyll"]) {
    const file = path.join(root, name);
    if (await fs.pathExists(file)) {
      await fs.copy(file, path.join(dist, name));
    }
  }

  const size = (p) => (fs.statSync(p).size / 1024).toFixed(1) + " KB";
  console.log("build complete");
  console.log("  dist/index.html  " + size(path.join(dist, "index.html")));
  console.log("  dist/style.css   " + size(path.join(dist, "style.css")));
  console.log("  dist/js/app.js   " + size(path.join(dist, "js", "app.js")));
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});
