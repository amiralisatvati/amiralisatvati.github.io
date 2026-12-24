import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const failures = [];
const pass = message => console.log("✓ " + message);
const fail = message => failures.push(message);
const exists = file => fs.existsSync(file);
const jekyllRoutes = {
  "/posts/correlation-tests/": "posts/correlation-tests.html",
  "/posts/topology-compactness-analysis/": "_posts/2025-12-15-topology-compactness-analysis.md"
};

const requiredPages = [
  "index.html",
  "projects.html",
  "certificates.html",
  "resources.html",
  "posts/index.html"
];

const pageIds = new Map();
for (const page of requiredPages) {
  const full = path.join(root, page);
  if (!exists(full)) {
    fail("Missing public page: " + page);
    continue;
  }
  const html = fs.readFileSync(full, "utf8");
  const required = [
    ["title", /<title>\s*[^<]+<\/title>/i],
    ["description", /<meta\s+name=["']description["']/i],
    ["canonical URL", /<link\s+rel=["']canonical["']/i],
    ["language attribute", /<html[^>]+lang=["'][a-z-]+["']/i],
    ["direction attribute", /<html[^>]+dir=["'](ltr|rtl)["']/i],
    ["viewport", /<meta\s+name=["']viewport["']/i]
  ];
  for (const [label, pattern] of required) {
    if (!pattern.test(html)) fail(page + " is missing " + label);
  }
  const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
  pageIds.set("/" + page, ids);
  const duplicateIds = [...html.matchAll(/\bid=["']([^"']+)["']/g)]
    .map(match => match[1]).filter((id, index, list) => list.indexOf(id) !== index);
  if (duplicateIds.length) fail(page + " has duplicate IDs: " + [...new Set(duplicateIds)].join(", "));
  pass("HTML metadata and IDs: " + page);
  for (const match of html.matchAll(/href=["']#([^"']+)["']/gi)) {
    const anchor = decodeURIComponent(match[1]);
    if (anchor && !ids.has(anchor)) fail("Missing in-page anchor #" + anchor + " in " + page);
  }
  if (page === "index.html" && /id=["']terminal["']|href=["']#terminal["']/i.test(html)) {
    fail("Homepage still contains the removed terminal section or navigation link");
  }
  if (page === "index.html" && !/<html[^>]+lang=["']fa["'][^>]+dir=["']rtl["']/i.test(html)) {
    fail("Homepage should open in Persian and right-to-left layout");
  }
  if (page === "index.html") {
    const translations = fs.readFileSync(path.join(root, "assets/js/01-i18n.js"), "utf8");
    for (const match of html.matchAll(/data-i18n=["']([^"']+)["']/g)) {
      const key = match[1];
      if (!new RegExp("(?:^|[,{\\n])\\s*" + key + "\\s*:").test(translations)) {
        fail("Missing Persian translation for homepage key: " + key);
      }
    }
  }

  for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
    const raw = match[1].trim();
    if (!raw || raw.startsWith("#")) continue;
    let url;
    try {
      url = new URL(raw, "https://portfolio.local/" + page);
    } catch {
      fail("Invalid URL in " + page + ": " + raw);
      continue;
    }
    if (!["https:", "http:"].includes(url.protocol) || url.hostname !== "portfolio.local") continue;
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/") pathname = "/index.html";
    const sourcePath = jekyllRoutes[pathname] ||
      (pathname.endsWith("/") ? pathname + "index.html" : pathname).replace(/^\//, "");
    const target = path.join(root, sourcePath);
    if (!exists(target)) fail("Broken local reference in " + page + ": " + raw);
    if (url.hash) {
      const targetIds = pageIds.get(pathname) ||
        (exists(target) && target.endsWith(".html")
          ? new Set([...fs.readFileSync(target, "utf8").matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]))
          : null);
      const anchor = decodeURIComponent(url.hash.slice(1));
      if (targetIds && !targetIds.has(anchor)) fail("Missing anchor " + raw + " in " + page);
    }
  }
}

for (const scriptFile of [
  ...fs.readdirSync(path.join(root, "assets/js")).filter(name => name.endsWith(".js"))
    .map(name => path.join("assets/js", name)),
  "pwa-setup.js",
  "sw.js",
  "scripts/check-site.mjs"
]) {
  const result = spawnSync(process.execPath, ["--check", path.join(root, scriptFile)], { encoding: "utf8" });
  if (result.status !== 0) fail("JavaScript syntax error in " + scriptFile + ": " + (result.stderr || result.stdout));
}
if (!failures.some(message => message.includes("syntax error"))) pass("JavaScript syntax checks");

const manifestFiles = ["manifest.json", "site.webmanifest"];
if (exists("manifest.webmanifest")) manifestFiles.push("manifest.webmanifest");
for (const file of manifestFiles) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
    for (const icon of data.icons || []) {
      const iconPath = path.join(root, icon.src.replace(/^\//, ""));
      if (!exists(iconPath)) fail(file + " references missing icon: " + icon.src);
    }
    pass("Valid web app manifest: " + file);
  } catch (error) {
    fail("Invalid " + file + ": " + error.message);
  }
}

const resourceScript = fs.readFileSync(path.join(root, "assets/js/resources.js"), "utf8");
for (const match of resourceScript.matchAll(/["']?url["']?\s*:\s*["'](\/[^"']+)["']/g)) {
  const route = match[1];
  const source = jekyllRoutes[route] || route.replace(/^\//, "");
  const target = path.join(root, source);
  if (!exists(target)) fail("Resource card points to missing article source: " + route);
}
pass("Learning resource destinations");

const archiveHtml = fs.readFileSync(path.join(root, "posts/index.html"), "utf8");
const articleFiles = fs.readdirSync(path.join(root, "posts"))
  .filter(name => name.endsWith(".html") && name !== "index.html");
for (const filename of articleFiles) {
  const route = filename === "correlation-tests.html"
    ? "/posts/correlation-tests/"
    : "/posts/" + filename;
  if (!archiveHtml.includes('href="' + route + '"')) {
    fail("Article archive is missing an existing article: " + route);
  }
}
const topologyPost = fs.readFileSync(path.join(root, "_posts/2025-12-15-topology-compactness-analysis.md"), "utf8");
if (!/permalink:\s*\/posts\/topology-compactness-analysis\//.test(topologyPost) ||
    !archiveHtml.includes('href="/posts/topology-compactness-analysis/"')) {
  fail("Topology course note is missing its stable archive URL");
}
pass("Article archive coverage: " + (articleFiles.length + 1) + " articles");
const incompleteArticlePhrases = [
  "Full HTML content would be here",
  "Due to character limit in this response",
  "این صفحه به طور کامل آپلود شده است. لطفاً صفحه را رفرش کنید"
];
for (const filename of articleFiles) {
  const articleHtml = fs.readFileSync(path.join(root, "posts", filename), "utf8");
  for (const phrase of incompleteArticlePhrases) {
    if (articleHtml.includes(phrase)) fail("Incomplete placeholder content in article: " + filename);
  }
  if (filename !== "correlation-tests.html" &&
      !/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(articleHtml)) {
    fail("Article page is missing its main heading: " + filename);
  }
  const articleIds = new Set([...articleHtml.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
  for (const match of articleHtml.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
    const raw = match[1].trim();
    if (!raw) continue;
    if (raw.startsWith("#")) {
      const anchor = decodeURIComponent(raw.slice(1));
      if (!articleIds.has(anchor)) fail("Missing in-article anchor " + raw + " in " + filename);
      continue;
    }
    let url;
    try {
      url = new URL(raw, "https://portfolio.local/posts/" + filename);
    } catch {
      fail("Invalid article URL in " + filename + ": " + raw);
      continue;
    }
    if (url.hostname !== "portfolio.local") continue;
    const route = decodeURIComponent(url.pathname);
    const sourcePath = jekyllRoutes[route] ||
      (route === "/" ? "index.html" : route.endsWith("/") ? route + "index.html" : route).replace(/^\//, "");
    if (!exists(path.join(root, sourcePath))) {
      fail("Broken local article reference in " + filename + ": " + raw);
    }
    if (url.hash) {
      const anchor = decodeURIComponent(url.hash.slice(1));
      if (!articleIds.has(anchor)) fail("Missing in-article anchor " + raw + " in " + filename);
    }
  }
}
pass("Article content placeholder scan");

const jekyllCorrelationTests = fs.readFileSync(path.join(root, "posts/correlation-tests.html"), "utf8");
for (const match of jekyllCorrelationTests.matchAll(/overlay_image:\s*["']?([^\s"']+)/g)) {
  const imagePath = match[1].replace(/^\//, "");
  if (!exists(path.join(root, imagePath))) fail("Missing Jekyll header image: " + match[1]);
}
pass("Jekyll header image paths");

const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
for (const match of sitemap.matchAll(/<loc>(https:\/\/amiralisatvati\.github\.io[^<]+)<\/loc>/g)) {
  const url = new URL(match[1]);
  let pathname = decodeURIComponent(url.pathname);
  const routeSource = jekyllRoutes[pathname];
  if (routeSource) {
    if (!exists(path.join(root, routeSource))) fail("Sitemap route has no source file: " + match[1]);
    continue;
  }
  if (pathname === "/") pathname = "/index.html";
  if (pathname.endsWith("/")) pathname += "index.html";
  if (!exists(path.join(root, pathname.replace(/^\//, "")))) {
    fail("Sitemap URL does not map to a file: " + match[1]);
  }
}
if (!sitemap.includes("https://amiralisatvati.github.io/")) fail("Sitemap is missing the homepage URL");
pass("Sitemap destinations");

const serviceWorker = fs.readFileSync(path.join(root, "sw.js"), "utf8");
for (const match of serviceWorker.matchAll(/["'](\/(?:assets|posts|Riwe|index|projects|certificates|resources|manifest|pwa)[^"']*)["']/g)) {
  const pathname = match[1];
  if (pathname.includes("*")) continue;
  let file = pathname.endsWith("/") ? pathname + "index.html" : pathname;
  if (!exists(path.join(root, file.replace(/^\//, "")))) {
    fail("Service Worker precache entry does not exist: " + pathname);
  }
}
pass("Service Worker precache paths");

const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
if (!robots.includes("Sitemap: https://amiralisatvati.github.io/sitemap.xml")) {
  fail("robots.txt does not reference the published sitemap");
} else {
  pass("robots.txt sitemap reference");
}

if (failures.length) {
  console.error("\nSite quality check failed:");
  failures.forEach(message => console.error("✗ " + message));
  process.exitCode = 1;
} else {
  console.log("\nAll static site quality checks passed.");
}
