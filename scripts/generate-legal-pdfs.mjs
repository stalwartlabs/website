// Generates a PDF for every legal document under src/content/legal and writes
// the result to public/legal/<slug>.pdf, so the URL <slug>.pdf is served as
// a static asset by Cloudflare Pages alongside the HTML page at /legal/<slug>.
//
// Workflow:
//   1) The script runs `npm run build` if `dist/` is missing or stale (controlled
//      by the --skip-build flag for re-runs after a manual build).
//   2) It serves dist/ from a small in-process http server on a random port.
//   3) For each legal slug, it opens the page in headless Chromium, hides the
//      navigation chrome, applies the print stylesheet, replaces runs of
//      underscores with bordered placeholders for fillable fields, then prints
//      to PDF.
//   4) For documents that contain fillable fields (reseller and distributor agreements),
//      each placeholder is printed as a link to a marker URL. Chromium writes a
//      link annotation with the exact page and rectangle of every link, so the
//      rendered PDF is post-processed with pdf-lib to replace those marker
//      annotations with real AcroForm text fields, so the recipient can open
//      the PDF in any reader and type their details.
//
// Run as `npm run pdfs` (which runs `node scripts/generate-legal-pdfs.mjs`).
// Pass --skip-build to skip the rebuild step (useful when iterating on this
// script itself). Pass --slug=foo to regenerate a single document.

import { spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import puppeteer from "puppeteer";
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFHexString, PDFString } from "pdf-lib";

const ROOT = resolve(fileURLToPath(import.meta.url), "..", "..");
const DIST = join(ROOT, "dist");
const LEGAL_SRC = join(ROOT, "src", "content", "legal");
const PDF_OUT = join(ROOT, "public", "legal");

const args = new Set(process.argv.slice(2));
const skipBuild = args.has("--skip-build");
const onlySlug = [...args].find((a) => a.startsWith("--slug="))?.slice(7);

const A4 = {
  // PDF points (1pt = 1/72in). A4 = 210mm x 297mm.
  widthPt: 595.28,
  heightPt: 841.89,
};
// Margins applied during PDF generation. Source of truth in mm, with pt
// conversions for the coordinate maths below. Puppeteer's page.pdf() margin
// parameter does not accept "pt" units, so we hand it the mm form directly.
const MARGIN_MM = 20;
const MM_TO_PT = 72 / 25.4;
const MARGIN = {
  topPt: MARGIN_MM * MM_TO_PT,
  bottomPt: MARGIN_MM * MM_TO_PT,
  leftPt: MARGIN_MM * MM_TO_PT,
  rightPt: MARGIN_MM * MM_TO_PT,
};
// Puppeteer renders at 96 CSS px per inch. 1 CSS px = 0.75 pt.
const PX_TO_PT = 72 / 96;
const PT_TO_PX = 96 / 72;

// Placeholders are printed as links to this prefix followed by their id, so the
// link annotations Chromium emits give each placeholder's page and rectangle.
const FILLABLE_URL_PREFIX = "https://pdf-fillable.invalid/";

// Origin used in PDFs for any link rewritten away from localhost.
const SITE_ORIGIN = process.env.SITE_ORIGIN || "https://stalw.art";

const PRINTABLE_HEIGHT_PT = A4.heightPt - MARGIN.topPt - MARGIN.bottomPt;
const PRINTABLE_HEIGHT_PX = PRINTABLE_HEIGHT_PT * PT_TO_PX;
const PRINTABLE_WIDTH_PT = A4.widthPt - MARGIN.leftPt - MARGIN.rightPt;
const PRINTABLE_WIDTH_PX = PRINTABLE_WIDTH_PT * PT_TO_PX;

function log(...m) {
  process.stdout.write(`[pdfs] ${m.join(" ")}\n`);
}
function warn(...m) {
  process.stderr.write(`[pdfs] WARN: ${m.join(" ")}\n`);
}

// ---- 1. Discover legal docs ---------------------------------------------------

function getLegalDocs() {
  const files = readdirSync(LEGAL_SRC).filter((f) => f.endsWith(".md"));
  return files.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const raw = readFileSync(join(LEGAL_SRC, file), "utf8");
    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/);
    const fm = fmMatch ? Object.fromEntries(
      fmMatch[1].split("\n").map((line) => {
        const i = line.indexOf(":");
        if (i === -1) return [line, ""];
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }),
    ) : {};
    return {
      slug,
      title: fm.title || slug,
      lastUpdated: fm.lastUpdated || "",
    };
  }).sort((a, b) => a.slug.localeCompare(b.slug));
}

// ---- 2. Build (unless --skip-build) ------------------------------------------

function ensureBuild() {
  if (skipBuild) {
    if (!existsSync(DIST)) {
      throw new Error("--skip-build was passed but dist/ does not exist. Run `npm run build` first.");
    }
    log("Skipping build (--skip-build).");
    return;
  }
  log("Running `npm run build`...");
  const r = spawnSync("npm", ["run", "build"], { cwd: ROOT, stdio: "inherit" });
  if (r.status !== 0) {
    throw new Error("Build failed. Aborting PDF generation.");
  }
}

// ---- 3. Serve dist/ on a local port ------------------------------------------

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".json": "application/json",
};

function startServer() {
  const server = createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath.endsWith("/")) urlPath += "index.html";
    let filePath = join(DIST, urlPath);
    // Try directory + index.html if no extension was hit.
    if (!extname(filePath) && existsSync(join(filePath, "index.html"))) {
      filePath = join(filePath, "index.html");
    } else if (!existsSync(filePath) && existsSync(filePath + "/index.html")) {
      filePath = filePath + "/index.html";
    }
    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      res.statusCode = 404;
      res.end("Not found");
      return;
    }
    const ext = extname(filePath).toLowerCase();
    res.setHeader("content-type", MIME[ext] || "application/octet-stream");
    res.end(readFileSync(filePath));
  });
  return new Promise((resolveStart) => {
    server.listen(0, "127.0.0.1", () => {
      const port = server.address().port;
      resolveStart({ server, port });
    });
  });
}

// ---- 4. Per-page render + PDF generation -------------------------------------

// Runs in the browser. Hides the marketing chrome, then walks all text nodes
// inside the article body looking for runs of >= 3 underscores. Each run is
// replaced by an inline-block span with a bottom border, so it still reads as
// "fill in here", holding a block link to FILLABLE_URL_PREFIX + id that fills
// the span. Chromium turns each link into a link annotation on the page
// where the placeholder is printed, which overlayFormFields replaces with an
// AcroForm text field.
//
// Returns the number of placeholders.
const PREP_PAGE_FN = `(siteOrigin, fillablePrefix) => {
  // Hide the marketing chrome so the PDF only contains the legal document.
  const chrome = [
    'header', 'footer',
    '.lf__nav',
    '.lf__back',
  ];
  for (const sel of chrome) {
    document.querySelectorAll(sel).forEach((el) => el.style.display = 'none');
  }
  // Make the article fill the page width.
  const article = document.querySelector('.lf__article');
  if (article) {
    article.style.maxWidth = 'none';
    article.style.width = '100%';
  }
  const layout = document.querySelector('.lf__layout');
  if (layout) {
    layout.style.gridTemplateColumns = '1fr';
    layout.style.display = 'block';
  }
  const section = document.querySelector('.lf');
  if (section) {
    section.style.padding = '0';
  }

  // Rewrite link hrefs so the PDF references the production site rather
  // than the localhost dev server. Internal absolute paths get prefixed
  // with the production origin; localhost absolute URLs get rebased onto
  // it; external URLs are left alone.
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href) return;
    if (href.startsWith('/')) {
      a.setAttribute('href', siteOrigin + href);
    } else if (/^https?:\\/\\/(127\\.0\\.0\\.1|localhost)(:\\d+)?\\//.test(href)) {
      try {
        const u = new URL(href);
        a.setAttribute('href', siteOrigin + u.pathname + u.search + u.hash);
      } catch {}
    }
  });

  // Force a page break before any <h2> whose text starts with one of the
  // markers below.
  const PAGEBREAK_HEADINGS = ['SIGNATURES'];
  const breakStyle = document.createElement('style');
  breakStyle.textContent = '.pdf-pagebreak-before { break-before: page !important; page-break-before: always !important; }';
  document.head.appendChild(breakStyle);
  document.querySelectorAll('h2').forEach((h) => {
    const t = (h.textContent || '').trim().toUpperCase();
    if (PAGEBREAK_HEADINGS.some((m) => t.startsWith(m))) {
      h.classList.add('pdf-pagebreak-before');
    }
  });

  // Walk text nodes inside the article body and replace runs of underscores.
  const body = document.querySelector('.lf__body') || document.body;
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const targets = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (/_{3,}/.test(node.nodeValue)) targets.push(node);
  }
  let counter = 0;
  for (const node of targets) {
    const text = node.nodeValue;
    const parts = text.split(/(_{3,})/g);
    const frag = document.createDocumentFragment();
    for (const part of parts) {
      if (/^_{3,}$/.test(part)) {
        const span = document.createElement('span');
        span.className = 'pdf-fillable';
        // The link fills the placeholder box, so its annotation rectangle
        // is exactly where the field must go.
        const link = document.createElement('a');
        link.href = fillablePrefix + String(counter++);
        link.style.cssText = 'display:block;width:100%;color:inherit;text-decoration:none;border:0;padding:0;margin:0;';
        // Approximate width: each underscore ~0.55em in body font.
        // Use a non-breaking line so it stays inline at consistent height.
        link.textContent = ' '.repeat(part.length);
        span.appendChild(link);
        // Visual style: bottom border like the original underscore run.
        span.style.display = 'inline-block';
        span.style.borderBottom = '1px solid #111';
        span.style.minWidth = Math.max(40, part.length * 7) + 'px';
        span.style.lineHeight = '1.4';
        span.style.verticalAlign = 'baseline';
        frag.appendChild(span);
      } else {
        frag.appendChild(document.createTextNode(part));
      }
    }
    node.parentNode.replaceChild(frag, node);
  }

  return counter;
}`;
async function renderOnePdf({ browser, baseUrl, doc, footerDate }) {
  const url = `${baseUrl}/legal/${doc.slug}`;
  const page = await browser.newPage();
  // Match A4 printable area at 96dpi so getBoundingClientRect numbers map
  // cleanly to PDF points after the print transform.
  await page.setViewport({
    width: Math.round(PRINTABLE_WIDTH_PX),
    height: Math.round(PRINTABLE_HEIGHT_PX),
    deviceScaleFactor: 1,
  });
  await page.emulateMediaType("print");
  // Force light colour scheme. The site picks dark by default in headless
  // Chromium (no OS preference reported), which would yield a black
  // background and pale text in the PDF.
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "light" },
  ]);
  // Plant a stored theme preference before any client script can run, so
  // the inline `data-theme` setter in Base.astro picks "light".
  await page.evaluateOnNewDocument(() => {
    try {
      localStorage.setItem("stalwart-theme", "light");
    } catch {}
  });
  await page.goto(url, { waitUntil: "networkidle0" });
  // Inject a print stylesheet that overrides the brand colour palette with
  // plain black-on-white. Works even if the cascade tries to re-introduce
  // greys via CSS variables, because we re-define those variables here.
  await page.addStyleTag({ content: PRINT_CSS });

  const fillables = await page.evaluate(
    `(${PREP_PAGE_FN})(${JSON.stringify(SITE_ORIGIN)}, ${JSON.stringify(FILLABLE_URL_PREFIX)})`,
  );
  if (fillables > 0) {
    log(`   found ${fillables} fillable region(s)`);
  }

  // Print footer template uses Puppeteer's substitution placeholders.
  const headerTemplate = `<div></div>`;
  const footerTemplate = `
    <div style="font-size:8pt;color:#666;width:100%;padding:0 ${MARGIN.leftPt}pt;display:flex;justify-content:space-between;font-family:Helvetica,Arial,sans-serif;">
      <span>${escapeHtml(doc.title)} &middot; Stalwart Labs S.L.${footerDate ? " &middot; " + escapeHtml(footerDate) : ""}</span>
      <span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
    </div>
  `;
  const pdfBytes = await page.pdf({
    format: "A4",
    printBackground: true,
    margin: {
      top: `${MARGIN_MM}mm`,
      bottom: `${MARGIN_MM}mm`,
      left: `${MARGIN_MM}mm`,
      right: `${MARGIN_MM}mm`,
    },
    displayHeaderFooter: true,
    headerTemplate,
    footerTemplate,
    preferCSSPageSize: false,
  });

  await page.close();

  // Post-process to add AcroForm fields if there were any fillables captured.
  if (fillables === 0) {
    return Buffer.from(pdfBytes);
  }
  return overlayFormFields(Buffer.from(pdfBytes), fillables);
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Print stylesheet: force everything to plain black on white, override the
// site's coloured CSS variables, and remove drop-shadows / brand tints.
// Applied via addStyleTag after navigation so it has higher cascade weight
// than the brand stylesheet.
const PRINT_CSS = `
  :root, [data-theme="dark"], [data-theme="light"] {
    --background: #ffffff !important;
    --background-2: #ffffff !important;
    --surface: #ffffff !important;
    --surface-2: #f7f7f7 !important;
    --text: #000000 !important;
    --text-muted: #000000 !important;
    --text-dim: #333333 !important;
    --brand: #000000 !important;
    --brand-soft: transparent !important;
    --border: #000000 !important;
    --border-strong: #000000 !important;
    color-scheme: light !important;
  }
  html, body {
    background: #ffffff !important;
    color: #000000 !important;
  }
  /* Strip link styling so PDFs read like a printed contract: no blue/brand
     underlines, no underline rings; the URL itself remains visible. */
  a, a:visited, a:hover {
    color: #000000 !important;
    text-decoration-color: #000000 !important;
  }
  /* The article body uses --text-muted for paragraphs; the override above
     handles that, but force just in case any inline style sneaks in. */
  .lf__body, .lf__body p, .lf__body li, .lf__body td, .lf__body th,
  .lf__body strong, .lf__body em, .lf__body code, .lf__body blockquote {
    color: #000000 !important;
  }
  .lf__body code {
    background: #f3f3f3 !important;
    border-color: #cccccc !important;
  }
  .lf__body th, .lf__body td {
    border-color: #000000 !important;
  }
  .lf__body thead th {
    background: #f0f0f0 !important;
  }
`;

// ---- 5. AcroForm overlay -----------------------------------------------------

// Collects the link annotations that point to FILLABLE_URL_PREFIX, removes
// them from their page, and returns their page index and rectangle (PDF
// points, origin at the bottom left of the page) keyed by placeholder id.
function takeFillableAnnotations(pdf) {
  const found = new Map();
  pdf.getPages().forEach((page, pageIndex) => {
    const annots = page.node.Annots();
    if (!annots) return;
    for (let i = annots.size() - 1; i >= 0; i--) {
      const annot = annots.lookupMaybe(i, PDFDict);
      const action = annot?.lookupMaybe(PDFName.of("A"), PDFDict);
      const uri = action?.lookupMaybe(PDFName.of("URI"), PDFString, PDFHexString)?.decodeText();
      if (!uri || !uri.startsWith(FILLABLE_URL_PREFIX)) continue;
      const id = uri.slice(FILLABLE_URL_PREFIX.length);
      const rect = annot.lookup(PDFName.of("Rect"), PDFArray).asRectangle();
      annots.remove(i);
      const prev = found.get(id);
      if (!prev || rect.width * rect.height > prev.rect.width * prev.rect.height) {
        found.set(id, { pageIndex, rect });
      }
    }
  });
  return found;
}

async function overlayFormFields(pdfBytes, fillables) {
  const pdf = await PDFDocument.load(pdfBytes);
  const form = pdf.getForm();
  const pages = pdf.getPages();
  const annotations = takeFillableAnnotations(pdf);
  let added = 0, skipped = 0;
  for (let id = 0; id < fillables; id++) {
    const fieldName = `field_${id}`;
    const found = annotations.get(String(id));
    if (!found) {
      warn(`field ${fieldName} skipped: no link annotation found`);
      skipped++;
      continue;
    }
    const { pageIndex, rect } = found;
    try {
      const field = form.createTextField(fieldName);
      // addToPage MUST come before setFontSize / setText: pdf-lib only
      // creates the default-appearance dictionary at addToPage time, and
      // anything that touches /DA before that throws "No /DA entry".
      field.addToPage(pages[pageIndex], {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: Math.max(12, rect.height),
        borderWidth: 0,
      });
      field.setText("");
      field.setFontSize(11);
      added++;
    } catch (err) {
      warn(`field ${fieldName} skipped: ${err.message}`);
      skipped++;
    }
  }
  log(`   overlay added ${added} AcroForm field(s); ${skipped} skipped`);
  // updateFieldAppearances must be false here: pdf-lib re-enters the
  // appearance generator on save and that path can fail silently on
  // PDFs whose fonts were rasterised by Chromium. We rely on the reader
  // to lay down appearances on first focus instead.
  // useObjectStreams: false keeps form objects in the cross-reference table
  // rather than inside compressed object streams. Some older PDF readers
  // miss form fields hidden in object streams, and the file size penalty
  // is small (<5%).
  pdf.setProducer("Stalwart Labs PDF generator");
  return Buffer.from(await pdf.save({ updateFieldAppearances: false, useObjectStreams: false }));
}

// ---- 6. Orchestration --------------------------------------------------------

async function main() {
  ensureBuild();

  if (!existsSync(PDF_OUT)) {
    mkdirSync(PDF_OUT, { recursive: true });
  }

  const { server, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  log(`Static server: ${baseUrl}`);

  const browser = await puppeteer.launch({ headless: true });
  log("Chromium launched.");

  let docs = getLegalDocs();
  if (onlySlug) docs = docs.filter((d) => d.slug === onlySlug);
  if (docs.length === 0) {
    warn(`No legal documents matched ${onlySlug ? `--slug=${onlySlug}` : "(empty src/content/legal)"}`);
  }

  for (const doc of docs) {
    log(`-> ${doc.slug}`);
    const buf = await renderOnePdf({
      browser,
      baseUrl,
      doc,
      footerDate: doc.lastUpdated ? `Last updated ${doc.lastUpdated}` : "",
    });
    writeFileSync(join(PDF_OUT, `${doc.slug}.pdf`), buf);
  }

  await browser.close();
  server.close();
  log(`Done. ${docs.length} PDF(s) written to public/legal/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
