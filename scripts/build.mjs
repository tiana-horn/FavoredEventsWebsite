// Builds the static site into dist/:
//  - wraps each page in src/partials/layout.html (header, footer, meta)
//  - turns <img src="/images/NAME.jpg"> into responsive <picture> (AVIF/WebP/JPG, 400/800/1400)
//  - renders the portfolio grid + filters from src/data/portfolio.json
//  - writes assets/js/media.js so client scripts can build the same <picture> markup
import { readFile, writeFile, mkdir, readdir, cp, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SRC = path.join(root, 'src');
const DIST = path.join(root, 'dist');
const IMG_SRC = path.join(root, 'favored-events-wireframes', 'images');
const IMG_OUT = path.join(DIST, 'images');
const CACHE = path.join(root, 'node_modules', '.cache', 'favored-images');
const WIDTHS = [400, 800, 1400];
const FORMATS = [
  ['avif', (s) => s.avif({ quality: 50 })],
  ['webp', (s) => s.webp({ quality: 72 })],
  ['jpg', (s) => s.jpeg({ quality: 78, mozjpeg: true })],
];
// Set SITE_URL when a custom domain is connected.
const SITE_URL = process.env.SITE_URL || 'https://favored-events.com';

const CATEGORIES = [
  { name: 'Graduations', slug: 'graduations' },
  { name: 'Birthdays', slug: 'birthdays' },
  { name: 'Baby Showers', slug: 'baby-showers' },
  { name: 'Proposals & Weddings', slug: 'proposals-weddings' },
  { name: 'Holidays', slug: 'holidays' },
];
const slugFor = (name) => CATEGORIES.find((c) => c.name === name).slug;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function exists(p) {
  try { return await stat(p); } catch { return null; }
}

// ---------- images ----------
async function buildImages() {
  await mkdir(CACHE, { recursive: true });
  await mkdir(IMG_OUT, { recursive: true });
  const manifest = {};
  const files = (await readdir(IMG_SRC)).filter((f) => /\.jpe?g$/i.test(f));
  await Promise.all(files.map(async (file) => {
    const name = file.replace(/\.jpe?g$/i, '');
    const input = path.join(IMG_SRC, file);
    const { width, height } = await sharp(input).metadata();
    const widths = [...new Set(WIDTHS.map((w) => Math.min(w, width)))];
    manifest[name] = { w: width, h: height, widths };
    const srcTime = (await stat(input)).mtimeMs;
    for (const w of widths) {
      for (const [ext, encode] of FORMATS) {
        const out = `${name}-${w}.${ext}`;
        const cached = path.join(CACHE, out);
        const c = await exists(cached);
        if (!c || c.mtimeMs < srcTime) {
          await encode(sharp(input).resize({ width: w, withoutEnlargement: true })).toFile(cached);
        }
        await cp(cached, path.join(IMG_OUT, out));
      }
    }
  }));
  await cp(path.join(IMG_SRC, 'favored-events-logo.png'), path.join(IMG_OUT, 'favored-events-logo.png'));
  await sharp(path.join(IMG_SRC, 'favored-events-logo.png')).resize({ width: 420 }).png().toFile(path.join(IMG_OUT, 'logo-420.png'));
  await sharp(path.join(IMG_SRC, 'favored-events-logo.png')).resize({ width: 420 }).negate({ alpha: false }).png().toFile(path.join(IMG_OUT, 'logo-white-420.png'));
  // Open Graph image (1200x630)
  await sharp(path.join(IMG_SRC, '20-basketball-shower-long-table.jpg')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }).toFile(path.join(IMG_OUT, 'og.jpg'));
  // Favicon / touch icon: black square with a gold sparkle
  const sparkle = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#141414"/><path d="M32 8c2 13 11 22 24 24-13 2-22 11-24 24-2-13-11-22-24-24 13-2 22-11 24-24z" fill="#C99A3D"/></svg>`;
  await writeFile(path.join(DIST, 'favicon.svg'), sparkle);
  await sharp(Buffer.from(sparkle)).resize(180, 180).png().toFile(path.join(DIST, 'apple-touch-icon.png'));
  return manifest;
}

function srcset(name, m, ext) {
  return m.widths.map((w) => `/images/${name}-${w}.${ext} ${w}w`).join(', ');
}

function picture(manifest, name, attrs) {
  const m = manifest[name];
  if (!m) throw new Error(`Unknown image ${name}`);
  const sizes = attrs.sizes || '100vw';
  delete attrs.sizes;
  const pictureClass = attrs['data-picture-class'];
  delete attrs['data-picture-class'];
  const largest = m.widths[m.widths.length - 1];
  const a = {
    src: `/images/${name}-${largest}.jpg`,
    srcset: srcset(name, m, 'jpg'),
    sizes,
    width: m.w,
    height: m.h,
    ...attrs,
  };
  if (!('loading' in a) && a.fetchpriority !== 'high') a.loading = 'lazy';
  if (!('decoding' in a)) a.decoding = 'async';
  const attrStr = Object.entries(a).map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`)).join(' ');
  return `<picture${pictureClass ? ` class="${pictureClass}"` : ''}>` +
    `<source type="image/avif" srcset="${srcset(name, m, 'avif')}" sizes="${sizes}">` +
    `<source type="image/webp" srcset="${srcset(name, m, 'webp')}" sizes="${sizes}">` +
    `<img ${attrStr}></picture>`;
}

function parseAttrs(str) {
  const attrs = {};
  const re = /([\w:-]+)(?:\s*=\s*"([^"]*)")?/g;
  let m;
  while ((m = re.exec(str))) attrs[m[1]] = m[2] === undefined ? true : m[2];
  return attrs;
}

function upgradeImages(html, manifest) {
  return html.replace(/<img\s([^>]*?)\/?>/g, (tag, inner) => {
    const attrs = parseAttrs(inner);
    const match = /^\/images\/([^/]+)\.jpg$/.exec(attrs.src || '');
    if (!match) return tag;
    delete attrs.src;
    return picture(manifest, match[1], attrs);
  });
}

// ---------- portfolio ----------
function portfolioFilters(items) {
  const chip = (label, slug, count, pressed) =>
    `<button type="button" class="chip" data-filter="${slug}" aria-pressed="${pressed}">${esc(label)} <span class="chip__count">${count}</span></button>`;
  return [chip('All', 'all', items.length, true)]
    .concat(CATEGORIES.map((c) => chip(c.name, c.slug, items.filter((i) => i.category === c.name).length, false)))
    .join('\n');
}

function portfolioGrid(items) {
  return items.map((item, i) => `
    <li class="masonry__item" data-category="${slugFor(item.category)}">
      <button type="button" class="tile" data-index="${i}" aria-label="Open photo: ${esc(item.title || item.alt)}">
        <img src="/images/${item.src}.jpg" alt="${esc(item.alt)}" sizes="(min-width: 1000px) 380px, (min-width: 640px) 46vw, 92vw">
        <span class="pill pill--float">${esc(item.category)}</span>
      </button>
    </li>`).join('');
}

// ---------- pages ----------
async function buildPages(manifest, items) {
  const layout = await readFile(path.join(SRC, 'partials', 'layout.html'), 'utf8');
  const header = await readFile(path.join(SRC, 'partials', 'header.html'), 'utf8');
  const footer = await readFile(path.join(SRC, 'partials', 'footer.html'), 'utf8');
  const pages = (await readdir(path.join(SRC, 'pages'))).filter((f) => f.endsWith('.html'));
  for (const file of pages) {
    const raw = await readFile(path.join(SRC, 'pages', file), 'utf8');
    const metaMatch = /^<!--\s*(\{[\s\S]*?\})\s*-->/.exec(raw);
    if (!metaMatch) throw new Error(`${file} is missing its meta comment`);
    const meta = JSON.parse(metaMatch[1]);
    let body = raw.slice(metaMatch[0].length)
      .replace('<!-- @portfolio-filters -->', portfolioFilters(items))
      .replace('<!-- @portfolio-grid -->', portfolioGrid(items));
    const nav = header.replace(/data-nav="([\w-]+)"/g, (m, key) =>
      key === meta.nav ? `${m} aria-current="page"` : m);
    const preload = meta.preload
      ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset(meta.preload, manifest[meta.preload], 'avif')}" imagesizes="${meta.preloadSizes || '100vw'}" fetchpriority="high">`
      : '';
    let html = layout
      .replaceAll('{{title}}', esc(meta.title))
      .replaceAll('{{description}}', esc(meta.description))
      .replaceAll('{{url}}', SITE_URL + meta.path)
      .replaceAll('{{site}}', SITE_URL)
      .replace('{{head}}', (preload + (meta.head || '')))
      .replace('{{header}}', nav)
      .replace('{{footer}}', footer)
      .replace('{{body}}', body)
      .replace('{{script}}', meta.script ? `<script type="module" src="/assets/js/${meta.script}.js"></script>` : '')
      .replace('{{bodyClass}}', meta.bodyClass || '');
    html = upgradeImages(html, manifest);
    const outDir = meta.path === '/' || file === '404.html' ? DIST : path.join(DIST, meta.path);
    await mkdir(outDir, { recursive: true });
    await writeFile(path.join(outDir, file === '404.html' ? '404.html' : 'index.html'), html);
  }
}

async function writeMediaModule(manifest, items) {
  const js = `// Generated by scripts/build.mjs. Do not edit.
export const IMAGES = ${JSON.stringify(manifest)};
export const PORTFOLIO = ${JSON.stringify(items.map((i) => ({ ...i, slug: slugFor(i.category) })))};
const set = (name, ext) => IMAGES[name].widths.map((w) => \`/images/\${name}-\${w}.\${ext} \${w}w\`).join(', ');
export function pictureHTML(name, alt, sizes = '100vw', extra = '') {
  const m = IMAGES[name];
  const big = m.widths[m.widths.length - 1];
  return \`<picture><source type="image/avif" srcset="\${set(name, 'avif')}" sizes="\${sizes}"><source type="image/webp" srcset="\${set(name, 'webp')}" sizes="\${sizes}"><img src="/images/\${name}-\${big}.jpg" srcset="\${set(name, 'jpg')}" sizes="\${sizes}" width="\${m.w}" height="\${m.h}" alt="\${alt.replace(/"/g, '&quot;')}" decoding="async" \${extra}></picture>\`;
}
`;
  await writeFile(path.join(DIST, 'assets', 'js', 'media.js'), js);
}

async function main() {
  const t = Date.now();
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  await cp(path.join(SRC, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  await cp(path.join(SRC, 'static'), DIST, { recursive: true });
  const items = JSON.parse(await readFile(path.join(SRC, 'data', 'portfolio.json'), 'utf8'));
  const manifest = await buildImages();
  await buildPages(manifest, items);
  await writeMediaModule(manifest, items);
  console.log(`Built dist/ in ${Date.now() - t}ms`);
}

main().catch((err) => { console.error(err); process.exit(1); });
