import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PRODUCT_CATEGORIES } from '../src/pages/products/productsData.js';
import { SITE_URL, getRouteSeo } from '../src/utils/seo.js';
import { renderApp } from '../dist-ssr/entry-server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.resolve(__dirname, '../dist');
const SSR_DIR = path.resolve(__dirname, '../dist-ssr');

function getContentLastMod(relFiles) {
  try {
    const out = execFileSync(
      'git',
      ['log', '-1', '--format=%cs', '--', ...relFiles],
      { cwd: ROOT_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch {
    // Fallback to file mtime when git metadata is unavailable
  }

  let latestMs = 0;
  for (const rel of relFiles) {
    try {
      const stat = fs.statSync(path.join(ROOT_DIR, rel));
      if (stat.mtimeMs > latestMs) latestMs = stat.mtimeMs;
    } catch {
      // Ignore missing files
    }
  }
  return new Date(latestMs || Date.now()).toISOString().slice(0, 10);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function injectRouteIntoTemplate(templateHtml, route) {
  const seo = getRouteSeo(route);
  const appHtml = renderApp(route);
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/>/,
    `<meta name="robots" content="${escapeHtml(seo.robots || 'index, follow')}" />`
  );
  if (seo.canonical) {
    html = html.replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/,
      `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`
    );
  } else {
    html = html.replace(/<link\s+rel="canonical"[\s\S]*?\/>\s*/g, '');
  }
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${escapeHtml(seo.canonical || `${SITE_URL}/`)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`
  );

  if (seo.jsonLd?.length) {
    const ldPayload = JSON.stringify(seo.jsonLd.length === 1 ? seo.jsonLd[0] : seo.jsonLd);
    html = html.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="uma-route-jsonld" type="application/ld+json">${ldPayload}</script>`
    );
  } else {
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
  }

  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  return html;
}

function writeRouteFile(relPath, content) {
  const outPath = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, content, 'utf8');
}

const template = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
let count = 0;

// 1. Homepage (/)
writeRouteFile('index.html', injectRouteIntoTemplate(template, { view: 'home' }));
count += 1;

// 2. /products Hub
writeRouteFile(
  path.join('products', 'index.html'),
  injectRouteIntoTemplate(template, { view: 'products-hub', categoryId: 'all', productId: null })
);
count += 1;

// 3. Real 404.html (served by Vercel with HTTP 404 for unknown paths)
writeRouteFile(
  '404.html',
  injectRouteIntoTemplate(template, { view: 'not-found', categoryId: 'all', productId: null })
);

// 4. Divisions & Individual Product Pages
for (const cat of PRODUCT_CATEGORIES) {
  writeRouteFile(
    path.join('products', cat.id, 'index.html'),
    injectRouteIntoTemplate(template, { view: 'products', categoryId: cat.id, productId: null })
  );
  count += 1;

  for (const prod of cat.products) {
    writeRouteFile(
      path.join('products', cat.id, prod.id, 'index.html'),
      injectRouteIntoTemplate(template, { view: 'products', categoryId: cat.id, productId: prod.id })
    );
    count += 1;
  }
}

function buildSitemapXml() {
  const homeLastmod = getContentLastMod([
    'src/App.jsx',
    'src/pages/home/Hero.jsx',
    'src/pages/home/Heritage.jsx',
    'src/pages/home/materials/ProductShowcase.jsx',
    'src/pages/home/makingProcess/MakingProcess.jsx',
    'src/pages/home/exports/ExportSection.jsx',
  ]);
  const productsLastmod = getContentLastMod([
    'src/pages/products/productsData.js',
    'src/pages/products/ProductsPage.jsx',
  ]);

  const entries = [
    {
      loc: `${SITE_URL}/`,
      lastmod: homeLastmod,
      images: [
        { loc: `${SITE_URL}/hero-olive-fiber.webp`, title: 'UMA Yarns & Fibres — Raw, Recycled & Bast Fibres Division' },
        { loc: `${SITE_URL}/hero-olive-yarns.webp`, title: 'UMA Yarns & Fibres — Ring-Spun Yarns Division' },
        { loc: `${SITE_URL}/hero-olive-fabrics.webp`, title: 'UMA Yarns & Fibres — Greige & Woven Fabrics Division' },
        { loc: `${SITE_URL}/hero-olive-garments.webp`, title: 'UMA Yarns & Fibres — OEM Garments Division' },
      ],
    },
    {
      loc: `${SITE_URL}/products`,
      lastmod: productsLastmod,
      images: [
        { loc: `${SITE_URL}/cat-olive-fiber.webp`, title: 'Fiber Division — UMA Yarns & Fibres' },
        { loc: `${SITE_URL}/cat-olive-yarns.webp`, title: 'Yarns Division — UMA Yarns & Fibres' },
        { loc: `${SITE_URL}/cat-olive-fabrics.webp`, title: 'Fabrics Division — UMA Yarns & Fibres' },
        { loc: `${SITE_URL}/cat-olive-garments.webp`, title: 'Garments Division — UMA Yarns & Fibres' },
      ],
    },
  ];

  for (const cat of PRODUCT_CATEGORIES) {
    entries.push({
      loc: `${SITE_URL}/products/${cat.id}`,
      lastmod: productsLastmod,
      images: cat.heroImage
        ? [{ loc: `${SITE_URL}${cat.heroImage}`, title: `${cat.name} — ${cat.divisionTitle}` }]
        : [],
    });

    for (const prod of cat.products) {
      entries.push({
        loc: `${SITE_URL}/products/${cat.id}/${prod.id}`,
        lastmod: productsLastmod,
        images: prod.image
          ? [{ loc: `${SITE_URL}${prod.image}`, title: `${prod.name} — UMA Yarns & Fibres Coimbatore` }]
          : [],
      });
    }
  }

  const urlNodes = entries
    .map((entry) => {
      const imgXml = (entry.images || [])
        .map(
          (img) =>
            `    <image:image>\n      <image:loc>${escapeHtml(img.loc)}</image:loc>\n      <image:title>${escapeHtml(img.title)}</image:title>\n    </image:image>`
        )
        .join('\n');
      return `  <url>\n    <loc>${escapeHtml(entry.loc)}</loc>\n    <lastmod>${entry.lastmod}</lastmod>${imgXml ? `\n${imgXml}` : ''}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlNodes}\n</urlset>\n`;
}

const sitemapXml = buildSitemapXml();
writeRouteFile('sitemap.xml', sitemapXml);

// Clean temporary SSR build directory
fs.rmSync(SSR_DIR, { recursive: true, force: true });

console.log(`Pre-rendered ${count} real React SSR route(s) and wrote sitemap.xml to dist/.`);
