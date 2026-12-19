import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Hero from './pages/home/Hero';
import Heritage from './pages/home/Heritage';
import ProductShowcase from './pages/home/materials/ProductShowcase';
import ExportSection from './pages/home/exports/ExportSection';
import MakingProcess from './pages/home/makingProcess/MakingProcess';
import Footer from './components/footer/Footer';
import WhatsAppFloat from './components/whatsapp/WhatsAppFloat';
import MaintenanceBanner from './components/maintenance/MaintenanceBanner';
import { applyRouteSeo } from './utils/seo';

const ProductsPage = lazy(() => import('./pages/products/ProductsPage'));

function parseRouteFromLocation() {
  if (typeof window === 'undefined') {
    return { view: 'home', categoryId: 'fiber', productId: null };
  }

  const { pathname, hash } = window.location;
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath.startsWith('/products')) {
    const parts = cleanPath.replace(/^\/products\/?/, '').split('/').filter(Boolean);
    return {
      view: 'products',
      categoryId: parts[0] || 'fiber',
      productId: parts[1] || null,
    };
  }

  if (hash.startsWith('#products')) {
    const parts = hash.replace('#products', '').split('/').filter(Boolean);
    const categoryId = parts[0] || 'fiber';
    const productId = parts[1] || null;
    const targetPath = productId
      ? `/products/${categoryId}/${productId}`
      : `/products/${categoryId}`;
    window.history.replaceState(null, '', targetPath);
    return { view: 'products', categoryId, productId };
  }

  return { view: 'home', categoryId: 'fiber', productId: null };
}

export default function App() {
  const initialRoute = parseRouteFromLocation();
  const [view, setView] = useState(initialRoute.view);
  const [selectedCategory, setSelectedCategory] = useState(initialRoute.categoryId);
  const [selectedProduct, setSelectedProduct] = useState(initialRoute.productId);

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

  const navigateToProducts = (categoryId = 'fiber', productId = null) => {
    const nextPath = productId
      ? `/products/${categoryId}/${productId}`
      : `/products/${categoryId}`;
    const wasHome = view !== 'products';
    setSelectedCategory(categoryId);
    setSelectedProduct(productId);
    setView('products');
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
        {view === 'products' ? (
          <Suspense fallback={<div style={{ minHeight: '100vh', background: '#f3f2ec' }} />}>
            <ProductsPage
              initialCategoryId={selectedCategory}
              initialProductId={selectedProduct}
              onSelectRoute={navigateToProducts}
              onNavigateHome={navigateToHome}
              onEnquireProduct={handleEnquireProduct}
            />
          </Suspense>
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
      <Analytics />
    </div>
  );
}
