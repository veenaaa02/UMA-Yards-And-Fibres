import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Hero from './pages/home/Hero';
import Heritage from './pages/home/Heritage';
import ProductShowcase from './pages/home/materials/ProductShowcase';
import ExportSection from './pages/home/exports/ExportSection';
import MakingProcess from './pages/home/makingProcess/MakingProcess';
import Footer from './components/footer/Footer';
import WhatsAppFloat from './components/whatsapp/WhatsAppFloat';
import MaintenanceBanner from './components/maintenance/MaintenanceBanner';
import ProductsPage from './pages/products/ProductsPage';
import { applyRouteSeo } from './utils/seo';
import { PRODUCT_CATEGORIES } from './pages/products/productsData';

function resolveProductsPath(parts) {
  if (!parts.length) {
    return { view: 'products-hub', categoryId: 'all', productId: null };
  }
  if (parts.length > 2) {
    return { view: 'not-found', categoryId: 'all', productId: null };
  }
  const cat = PRODUCT_CATEGORIES.find((c) => c.id === parts[0]);
  if (!cat) {
    return { view: 'not-found', categoryId: 'all', productId: null };
  }
  if (parts.length === 1) {
    return { view: 'products', categoryId: cat.id, productId: null };
  }
  const prod = cat.products.find((p) => p.id === parts[1]);
  if (!prod) {
    return { view: 'not-found', categoryId: 'all', productId: null };
  }
  return { view: 'products', categoryId: cat.id, productId: prod.id };
}

function parseRouteFromLocation() {
  if (typeof window === 'undefined') {
    return { view: 'home', categoryId: 'fiber', productId: null };
  }

  const { pathname, hash } = window.location;
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/') {
    if (hash.startsWith('#products')) {
      const parts = hash.replace('#products', '').split('/').filter(Boolean);
      const resolved = resolveProductsPath(parts);
      if (resolved.view !== 'not-found') {
        const targetPath =
          resolved.view === 'products-hub'
            ? '/products'
            : resolved.productId
              ? `/products/${resolved.categoryId}/${resolved.productId}`
              : `/products/${resolved.categoryId}`;
        window.history.replaceState(null, '', targetPath);
      }
      return resolved;
    }
    return { view: 'home', categoryId: 'fiber', productId: null };
  }

  if (cleanPath === '/products') {
    return { view: 'products-hub', categoryId: 'all', productId: null };
  }

  if (cleanPath.startsWith('/products/')) {
    const parts = cleanPath.replace(/^\/products\//, '').split('/').filter(Boolean);
    return resolveProductsPath(parts);
  }

  return { view: 'not-found', categoryId: 'all', productId: null };
}

const emptySubscribe = () => () => {};

export default function App({ initialRoute: providedRoute = null }) {
  const initialRoute = providedRoute || parseRouteFromLocation();
  const [view, setView] = useState(initialRoute.view);
  const [selectedCategory, setSelectedCategory] = useState(initialRoute.categoryId);
  const [selectedProduct, setSelectedProduct] = useState(initialRoute.productId);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    const syncFromUrl = () => {
      const next = parseRouteFromLocation();
      setView(next.view);
      setSelectedCategory(next.categoryId);
      setSelectedProduct(next.productId);
    };

    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  useEffect(() => {
    applyRouteSeo({
      view,
      categoryId: selectedCategory,
      productId: selectedProduct,
    });
  }, [view, selectedCategory, selectedProduct]);

  const navigateToProducts = (categoryId = 'all', productId = null) => {
    const isHub = !categoryId || categoryId === 'all';
    const nextPath = isHub
      ? '/products'
      : productId
        ? `/products/${categoryId}/${productId}`
        : `/products/${categoryId}`;
    const wasHome = view !== 'products' && view !== 'products-hub';
    setSelectedCategory(isHub ? 'all' : categoryId);
    setSelectedProduct(isHub ? null : productId);
    setView(isHub ? 'products-hub' : 'products');
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    if (wasHome || !productId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToHome = (sectionId = null) => {
    setView('home');
    setSelectedProduct(null);
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    if (sectionId && sectionId !== 'top') {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenEnquiry = () => {
    if (view !== 'home') {
      setView('home');
      setSelectedProduct(null);
      window.history.pushState(null, '', '/');
    }
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.dispatchEvent(new CustomEvent('uma:open-enquiry'));
      const enquiryBtn = document.querySelector('.hero-nav-cta');
      if (enquiryBtn) enquiryBtn.click();
    }, 120);
  };

  const handleEnquireProduct = (product) => {
    if (view !== 'home') {
      setView('home');
      setSelectedProduct(null);
      window.history.pushState(null, '', '/');
    }
    setTimeout(() => {
      const heroEl = document.getElementById('top');
      if (heroEl) {
        heroEl.scrollIntoView({ behavior: 'smooth' });
      }
      const enquiryBtn = document.querySelector('.hero-nav-cta');
      if (enquiryBtn) {
        setTimeout(() => enquiryBtn.click(), 350);
      }
      if (product?.title) {
        window.dispatchEvent(
          new CustomEvent('uma:preselect-enquiry', { detail: product })
        );
      }
    }, 120);
  };

  return (
    <div id="top">
      <MaintenanceBanner />
      <main>
        {view === 'products' || view === 'products-hub' ? (
          <ProductsPage
            initialCategoryId={selectedCategory}
            initialProductId={selectedProduct}
            onSelectRoute={navigateToProducts}
            onNavigateHome={navigateToHome}
            onEnquireProduct={handleEnquireProduct}
          />
        ) : view === 'not-found' ? (
          <section
            style={{
              minHeight: '72vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '7rem 1.5rem 4rem',
              background: '#f3f2ec',
              color: '#364234',
            }}
            aria-label="Page Not Found"
          >
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#8c8275',
                marginBottom: '0.75rem',
              }}
            >
              Error 404
            </p>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
                fontWeight: 500,
                lineHeight: 1.08,
                marginBottom: '1rem',
              }}
            >
              Page Not Found
            </h1>
            <p
              style={{
                maxWidth: '46ch',
                color: '#5e5951',
                fontSize: '0.98rem',
                lineHeight: 1.6,
                marginBottom: '2rem',
              }}
            >
              The textile page or product specification you requested could not be found.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => navigateToHome('top')}
                style={{
                  padding: '0.8rem 1.5rem',
                  borderRadius: '999px',
                  background: '#364234',
                  color: '#ffffff',
                  fontSize: '0.88rem',
                  fontWeight: 500,
                }}
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => navigateToProducts('all')}
                style={{
                  padding: '0.8rem 1.5rem',
                  borderRadius: '999px',
                  border: '1px solid rgba(54, 66, 52, 0.35)',
                  color: '#364234',
                  fontSize: '0.88rem',
                  fontWeight: 500,
                }}
              >
                Browse All Products
              </button>
            </div>
          </section>
        ) : (
          <>
            <Hero onOpenProducts={(categoryId = 'fiber') => navigateToProducts(categoryId)} />
            <Heritage />
            <ProductShowcase onOpenCategory={(categoryId) => navigateToProducts(categoryId)} />
            <MakingProcess />
            <ExportSection />
          </>
        )}
      </main>
      <Footer onOpenEnquiry={handleOpenEnquiry} />
      <WhatsAppFloat />
      {mounted && <Analytics />}
    </div>
  );
}
