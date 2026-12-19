import { PRODUCT_CATEGORIES } from '../pages/products/productsData.js';

export const SITE_URL = 'https://www.umayarnsandfibres.com';

const HOME_SEO = {
  title: 'Bulk Yarn & Recycled Fibre, Coimbatore | UMA Yarns & Fibres',
  description:
    'Mill-direct bulk yarn, recycled cotton fibre, greige fabric & OEM garments from Coimbatore, India. Supplying all Indian states & global exports.',
  canonical: `${SITE_URL}/`,
  ogImage: `${SITE_URL}/hero-og.jpg`,
};

function clampDescription(text, max = 155) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\s]+$/, '')}.`;
}

function formatProductTitle(name) {
  const full = `${name} | Bulk Supplier, Coimbatore | UMA`;
  if (full.length <= 60) return full;
  const short = `${name} | Bulk Supplier | UMA`;
  if (short.length <= 60) return short;
  return `${name.slice(0, 60 - ' | UMA'.length).trim()} | UMA`;
}

function buildProductDescription(product) {
  const base = `${product.name}: ${product.summary}`;
  const suffix = ' Bulk supply from Coimbatore across India & worldwide.';
  if (base.length + suffix.length <= 155) return `${base}${suffix}`;
  return clampDescription(base, 155);
}

function buildWebSiteNode() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: 'UMA Yarns & Fibres',
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

function buildOrganizationNode() {
  return {
    '@type': ['Organization', 'LocalBusiness'],
    '@id': `${SITE_URL}/#organization`,
    name: 'Uma Yarns and Fibres',
    alternateName: 'UMA Yarns & Fibres',
    foundingDate: '1979',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/uma-logo.webp`,
    image: `${SITE_URL}/hero-og.jpg`,
    description: HOME_SEO.description,
    telephone: '+91-96007-18522',
    email: ['Gautham@umayarnsandfibres.com', 'Umayarnsandfibres@gmail.com'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: '3/233a, Barathi Nagar, K. Vadamadurai',
      addressLocality: 'Coimbatore',
      addressRegion: 'Tamil Nadu',
      postalCode: '641017',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 11.082659953470731,
      longitude: 76.93680177498204,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '18:30',
      },
    ],
    knowsAbout: [
      'Bulk Ring-Spun Cotton Yarn',
      'Recycled Cotton and Viscose Fibre',
      'Greige Loomstate Fabric',
      'Bamboo and Linen Blended Textiles',
      'OEM Garment Manufacturing',
    ],
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Tamil Nadu' },
      { '@type': 'Country', name: 'India' },
    ],
  };
}

function buildDivisionsItemList() {
  return {
    '@type': 'ItemList',
    '@id': `${SITE_URL}/#divisions`,
    name: 'Bulk Textile Manufacturing Divisions',
    numberOfItems: PRODUCT_CATEGORIES.length,
    itemListElement: PRODUCT_CATEGORIES.map((cat, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: `${cat.name} Division`,
      url: `${SITE_URL}/products/${cat.id}`,
    })),
  };
}

export function getRouteSeo({ view = 'home', categoryId = 'fiber', productId = null } = {}) {
  if (view === 'not-found') {
    return {
      title: '404 — Page Not Found | UMA Yarns & Fibres',
      description: 'The requested page or product specification could not be found.',
      canonical: null,
      ogImage: HOME_SEO.ogImage,
      robots: 'noindex, nofollow',
      jsonLd: [],
    };
  }

  if (view === 'products-hub') {
    const hubUrl = `${SITE_URL}/products`;
    const title = 'All Textile Divisions & Bulk Catalog | UMA Yarns & Fibres';
    const description =
      'Browse Fiber, Yarns, Fabrics & OEM Garments from UMA Yarns & Fibres, Coimbatore. Mill-direct bulk textile supply across all India & worldwide.';
    return {
      title,
      description,
      canonical: hubUrl,
      ogImage: HOME_SEO.ogImage,
      robots: 'index, follow',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@graph': [
            buildWebSiteNode(),
            buildOrganizationNode(),
            {
              '@type': 'CollectionPage',
              '@id': `${hubUrl}#webpage`,
              url: hubUrl,
              name: title,
              description,
              isPartOf: { '@id': `${SITE_URL}/#website` },
              breadcrumb: { '@id': `${hubUrl}#breadcrumb` },
              mainEntity: { '@id': `${SITE_URL}/#divisions` },
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${hubUrl}#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Products', item: hubUrl },
              ],
            },
            buildDivisionsItemList(),
          ],
        },
      ],
    };
  }

  if (view !== 'products') {
    return {
      ...HOME_SEO,
      robots: 'index, follow',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@graph': [
            buildWebSiteNode(),
            buildOrganizationNode(),
            {
              '@type': 'WebPage',
              '@id': `${SITE_URL}/#webpage`,
              url: `${SITE_URL}/`,
              name: HOME_SEO.title,
              description: HOME_SEO.description,
              primaryImageOfPage: {
                '@type': 'ImageObject',
                url: HOME_SEO.ogImage,
                width: 1200,
                height: 630,
              },
              isPartOf: { '@id': `${SITE_URL}/#website` },
              about: { '@id': `${SITE_URL}/#organization` },
            },
            buildDivisionsItemList(),
          ],
        },
      ],
    };
  }

  const category =
    PRODUCT_CATEGORIES.find((c) => c.id === categoryId) || PRODUCT_CATEGORIES[0];
  const product = productId
    ? category.products.find((p) => p.id === productId) || null
    : null;

  if (product) {
    const url = `${SITE_URL}/products/${category.id}/${product.id}`;
    const imgUrl = product.image?.startsWith('http')
      ? product.image
      : `${SITE_URL}${product.image || '/hero-og.jpg'}`;

    const additionalProperty = (product.specs || []).map((s) => ({
      '@type': 'PropertyValue',
      name: s.label,
      value: s.value,
    }));

    if (product.certifications?.length) {
      additionalProperty.push({
        '@type': 'PropertyValue',
        name: 'Certifications',
        value: product.certifications.join(', '),
      });
    }

    const materialSpec = (product.specs || []).find((s) =>
      /composition|material|fibre/i.test(s.label)
    );
    const title = formatProductTitle(product.name);
    const description = buildProductDescription(product);

    return {
      title,
      description,
      canonical: url,
      ogImage: imgUrl,
      robots: 'index, follow',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@graph': [
            buildWebSiteNode(),
            buildOrganizationNode(),
            {
              '@type': 'WebPage',
              '@id': `${url}#webpage`,
              url,
              name: title,
              description,
              isPartOf: { '@id': `${SITE_URL}/#website` },
              breadcrumb: { '@id': `${url}#breadcrumb` },
              mainEntity: { '@id': `${url}#product` },
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${url}#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: category.name,
                  item: `${SITE_URL}/products/${category.id}`,
                },
                { '@type': 'ListItem', position: 3, name: product.name, item: url },
              ],
            },
            {
              '@type': 'Product',
              '@id': `${url}#product`,
              name: product.name,
              description: product.summary,
              image: imgUrl,
              category: category.divisionTitle || category.name,
              material: materialSpec ? materialSpec.value : category.divisionTitle,
              countryOfOrigin: { '@type': 'Country', name: 'India' },
              brand: {
                '@type': 'Brand',
                name: 'UMA Yarns & Fibres',
              },
              manufacturer: { '@id': `${SITE_URL}/#organization` },
              additionalProperty,
              url,
            },
          ],
        },
      ],
    };
  }

  const divUrl = `${SITE_URL}/products/${category.id}`;
  const divImg = category.heroImage
    ? `${SITE_URL}${category.heroImage}`
    : `${SITE_URL}/hero-og.jpg`;
  const divTitle = `Bulk ${category.name} Supplier, Coimbatore | UMA Yarns & Fibres`;
  const divDesc = clampDescription(
    `${category.description} Mill-direct bulk supply across India & worldwide.`,
    155
  );

  return {
    title: divTitle,
    description: divDesc,
    canonical: divUrl,
    ogImage: divImg,
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@graph': [
          buildWebSiteNode(),
          buildOrganizationNode(),
          {
            '@type': 'CollectionPage',
            '@id': `${divUrl}#webpage`,
            url: divUrl,
            name: `${category.name} — ${category.divisionTitle}`,
            description: divDesc,
            isPartOf: { '@id': `${SITE_URL}/#website` },
            breadcrumb: { '@id': `${divUrl}#breadcrumb` },
            publisher: { '@id': `${SITE_URL}/#organization` },
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${divUrl}#breadcrumb`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: category.name, item: divUrl },
            ],
          },
        ],
      },
    ],
  };
}

function setMetaTag(attr, key, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyRouteSeo(route) {
  if (typeof document === 'undefined') return;
  const meta = getRouteSeo(route);

  document.title = meta.title;
  setMetaTag('name', 'description', meta.description);
  setMetaTag('name', 'robots', meta.robots || 'index, follow');
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:url', meta.canonical || `${SITE_URL}/`);
  setMetaTag('property', 'og:image', meta.ogImage);
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);
  setMetaTag('name', 'twitter:image', meta.ogImage);

  let canonicalEl = document.head.querySelector('link[rel="canonical"]');
  if (meta.canonical) {
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', meta.canonical);
  } else if (canonicalEl) {
    canonicalEl.remove();
  }

  let ldEl = document.head.querySelector('#uma-route-jsonld');
  if (!meta.jsonLd?.length) {
    if (ldEl) ldEl.remove();
    return;
  }
  if (!ldEl) {
    ldEl = document.createElement('script');
    ldEl.id = 'uma-route-jsonld';
    ldEl.type = 'application/ld+json';
    document.head.appendChild(ldEl);
  }
  ldEl.textContent = JSON.stringify(meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd);
}
