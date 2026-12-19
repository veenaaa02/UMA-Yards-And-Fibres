import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCT_CATEGORIES } from '../src/pages/products/productsData.js';
import { getRouteSeo } from '../src/utils/seo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHomeHtml() {
  const divisionLinks = PRODUCT_CATEGORIES.map(
    (cat) =>
      `<li><a href="/products/${escapeHtml(cat.id)}">${escapeHtml(cat.name)} — ${escapeHtml(
        cat.divisionTitle
      )}</a>: ${escapeHtml(cat.description)}</li>`
  ).join('');

  return `
    <main>
      <section>
        <h1>Crafted from nature. Made for tomorrow. — Bulk Yarn, Fibre, Greige Fabric &amp; Garment Manufacturer in Coimbatore, Tamil Nadu</h1>
        <p>UMA Yarns &amp; Fibres (Est. 1979) supplies mill-direct recycled fibres, ring-spun and compact yarns (Ne 1/6 – Ne 1/120), loomstate greige and knitted fabrics (50,000+ m/month), and OEM garments across all states in India and 80% global exports.</p>
        <nav aria-label="Product Divisions"><ul>${divisionLinks}</ul></nav>
      </section>
      <section aria-label="Mill Specifications and Trade Facts">
        <h2>Mill Specifications &amp; B2B Trade Facts</h2>
        <dl>
          <dt>Yarn Count Range</dt><dd>2s Ne to 100s Ne (Ne 1/6 – Ne 1/120), single &amp; multi-ply, auto-coned &amp; Uster lab tested</dd>
          <dt>Monthly Woven Capacity</dt><dd>50,000+ metres across greige cotton, yarn-dyed, bamboo, and linen blends</dd>
          <dt>Certifications</dt><dd>GOTS, GRS, BCI, OCS, OEKO-TEX Standard 100 (lot-level Transaction Certificates)</dd>
          <dt>Domestic &amp; Export Logistics</dt><dd>Pan-India supply across all Indian states; FCL &amp; LCL global exports via Tuticorin and Chennai Ports</dd>
        </dl>
      </section>
      <footer>
        <p>Uma Yarns and Fibres · 3/233a, Barathi Nagar, K. Vadamadurai, Coimbatore, Tamil Nadu 641017, India · +91 96007 18522 · Gautham@umayarnsandfibres.com · Umayarnsandfibres@gmail.com</p>
      </footer>
    </main>
  `.trim();
}

function buildDivisionHtml(cat) {
  const cards = cat.products
    .map(
      (p) => `
      <article>
        <img src="${escapeHtml(p.image)}" alt="Bulk ${escapeHtml(p.name)}${p.subtitle ? ` — ${escapeHtml(p.subtitle)}` : ''} | Uma Yarns &amp; Fibres Coimbatore" width="400" height="400" />
        <h2><a href="/products/${escapeHtml(cat.id)}/${escapeHtml(p.id)}">${escapeHtml(p.name)}</a></h2>
        <p>${escapeHtml(p.specLine || p.subtitle || '')}</p>
      </article>`
    )
    .join('');

  return `
    <main>
      <nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>Products</span> / <span>${escapeHtml(cat.name)}</span></nav>
      <h1>${escapeHtml(cat.divisionTitle || cat.name)}</h1>
      <p>${escapeHtml(cat.description)}</p>
      <section>${cards}</section>
      ${cat.seoOverview ? `<p>${escapeHtml(cat.seoOverview)}</p>` : ''}
    </main>
  `.trim();
}

function buildProductHtml(cat, prod) {
  const specRows = (prod.specs || [])
    .map(
      (s) =>
        `<tr><th>${escapeHtml(s.label)}</th><td>${escapeHtml(s.value)}</td></tr>`
    )
    .join('');

  const highlights = (prod.highlights || [])
    .map((h) => `<li>${escapeHtml(h)}</li>`)
    .join('');

  return `
    <main>
      <nav aria-label="Breadcrumb">
        <a href="/">Home</a> / <a href="/products/${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</a> / <span>${escapeHtml(prod.name)}</span>
      </nav>
      <article>
        <img src="${escapeHtml(prod.image)}" alt="${escapeHtml(prod.name)} — Uma Yarns &amp; Fibres Coimbatore" />
        <h1>${escapeHtml(prod.name)}</h1>
        <p>${escapeHtml(prod.subtitle || '')}</p>
        <p>${escapeHtml(prod.summary || '')}</p>
        <table><tbody>${specRows}</tbody></table>
        ${highlights ? `<ul>${highlights}</ul>` : ''}
      </article>
    </main>
  `.trim();
}

function injectRouteIntoTemplate(templateHtml, route, bodyHtml) {
  const seo = getRouteSeo(route);
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`
  );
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
    `<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`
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

  const ldPayload = JSON.stringify(seo.jsonLd.length === 1 ? seo.jsonLd[0] : seo.jsonLd);
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script id="uma-route-jsonld" type="application/ld+json">${ldPayload}</script>`
  );

  html = html.replace('<div id="root"></div>', `<div id="root"><div class="uma-ssr-shell">${bodyHtml}</div></div>`);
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
writeRouteFile('index.html', injectRouteIntoTemplate(template, { view: 'home' }, buildHomeHtml()));
count += 1;

// 2. Divisions & Individual Product Pages
for (const cat of PRODUCT_CATEGORIES) {
  writeRouteFile(
    path.join('products', cat.id, 'index.html'),
    injectRouteIntoTemplate(
      template,
      { view: 'products', categoryId: cat.id },
      buildDivisionHtml(cat)
    )
  );
  count += 1;

  for (const prod of cat.products) {
    writeRouteFile(
      path.join('products', cat.id, prod.id, 'index.html'),
      injectRouteIntoTemplate(
        template,
        { view: 'products', categoryId: cat.id, productId: prod.id },
        buildProductHtml(cat, prod)
      )
    );
    count += 1;
  }
}

console.log(`Pre-rendered ${count} static SEO route(s) in dist/.`);
