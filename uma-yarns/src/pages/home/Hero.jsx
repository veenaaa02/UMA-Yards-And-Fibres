import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import UmaRotatingLogo from "../../components/logo/UmaRotatingLogo";
import "./Hero.css";

const SLIDE_INTERVAL_MS = 4000;

const HERO_SLIDES = [
  {
    id: "fiber",
    num: "01",
    division: "Fiber",
    image: "/hero-olive-fiber.webp",
    alt: "Raw cotton bolls and combed natural organic cotton fibres on chalk linen",
  },
  {
    id: "yarns",
    num: "02",
    division: "Yarns",
    image: "/hero-olive-yarns.webp",
    alt: "Precision ring-spun ecru cotton yarn cones on warm chalk and stone fabric",
  },
  {
    id: "fabrics",
    num: "03",
    division: "Fabrics",
    image: "/hero-olive-fabrics.webp",
    alt: "Woven chalk linen, warm stone cotton, and deep olive green textile bolts",
  },
  {
    id: "garments",
    num: "04",
    division: "Garments",
    image: "/hero-olive-garments.webp",
    alt: "Tailored deep olive, sage, and chalk garments hanging on a brushed steel rail",
  },
];

const INITIAL_ENQUIRY = {
  contactName: "",
  company: "",
  email: "",
  phone: "",
  category: "Yarns (Ring-Spun / Compact / Blended)",
  volume: "",
  destination: "",
  requirements: "",
};

const SHEET_WEBHOOK_URL =
  import.meta.env.VITE_GOOGLE_SHEET_WEBHOOK_URL ||
  "https://script.google.com/macros/s/AKfycbz5DEZ3nDy8fp4AAHo4pHPlU5TLCoys0tphqkakYY6pswp2PBHrTn-yJ_hotZvH4JStjw/exec";

const emptySubscribe = () => () => {};

export default function Hero({ onOpenProducts }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const navMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const menuRef = useRef(null);
  const touchStartRef = useRef(null);
  const sentTimerRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [justSent, setJustSent] = useState(false);

  // B2B Enquiry Slide-Over Drawer
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");
  const [formState, setFormState] = useState(INITIAL_ENQUIRY);

  // Auto-advance every 4 seconds (pauses while menu or enquiry drawer is open)
  useEffect(() => {
    if (enquiryOpen) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [activeSlide, enquiryOpen]);

  // Keyboard shortcuts: ArrowLeft/ArrowRight slide navigation, Esc closes overlays
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const isTyping =
        tag === "input" || tag === "textarea" || tag === "select";

      if (e.key === "Escape") {
        setMenuOpen(false);
        setEnquiryOpen(false);
        return;
      }

      if (!isTyping && !enquiryOpen && e.key === "ArrowRight") {
        setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
      } else if (!isTyping && !enquiryOpen && e.key === "ArrowLeft") {
        setActiveSlide(
          (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enquiryOpen]);

  // Allow any section (e.g. Footer or ProductShowcase) to open the enquiry drawer
  useEffect(() => {
    const onOpenEnquiry = () => {
      setSubmittedRef("");
      setEnquiryOpen(true);
    };

    const onPreselectEnquiry = (e) => {
      const product = e?.detail;
      if (product?.title) {
        setFormState((prev) => ({
          ...prev,
          category: "Fabrics (Greige / Yarn-Dyed / Woven)",
          requirements: prev.requirements
            ? prev.requirements
            : `Enquiring about ${product.title}${product.spec ? ` (${product.spec})` : ""}.`,
        }));
      }
      setSubmittedRef("");
      setEnquiryOpen(true);
    };

    window.addEventListener("uma:open-enquiry", onOpenEnquiry);
    window.addEventListener("uma:preselect-enquiry", onPreselectEnquiry);
    return () => {
      window.removeEventListener("uma:open-enquiry", onOpenEnquiry);
      window.removeEventListener("uma:preselect-enquiry", onPreselectEnquiry);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    };
  }, []);

  const openEnquiryDrawer = () => {
    if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    setSubmitting(false);
    setSubmitError("");
    setJustSent(false);
    setSubmittedRef("");
    setEnquiryOpen(true);
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (submitting || justSent) return;

    setSubmitError("");
    setSubmitting(true);
    const refId = `UYF-${Math.floor(100000 + Math.random() * 900000)}`;
    const payload = {
      refId,
      submittedAt: new Date().toISOString(),
      ...formState,
    };

    try {
      if (SHEET_WEBHOOK_URL) {
        await fetch(SHEET_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify(payload),
        });
      } else {
        console.warn(
          "VITE_GOOGLE_SHEET_WEBHOOK_URL is not set; enquiry was not posted to Google Sheets.",
        );
      }

      setSubmitting(false);
      setJustSent(true);
      sentTimerRef.current = setTimeout(() => {
        setSubmittedRef(refId);
        setJustSent(false);
      }, 950);
    } catch {
      setSubmitting(false);
      setSubmitError(
        "Could not send your enquiry right now. Please try again or reach us via WhatsApp.",
      );
    }
  };

  const handleCloseDrawer = () => {
    if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    setSubmitting(false);
    setSubmitError("");
    setJustSent(false);
    setEnquiryOpen(false);
    if (submittedRef) {
      setFormState(INITIAL_ENQUIRY);
      setSubmittedRef("");
    }
  };

  const goPrev = () => {
    setActiveSlide(
      (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  };

  const goNext = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches?.[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const currentSlide = HERO_SLIDES[activeSlide];
  const progressPct = ((activeSlide + 1) / HERO_SLIDES.length) * 100;

  return (
    <section
      className="hero-shell"
      aria-label="Uma Yarns and Fibres Hero"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Full-Bleed 4-Slide Photography Stage */}
      <div className="hero-stage" aria-hidden="true">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`hero-slide ${idx === activeSlide ? "is-active" : ""}`}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              className="hero-slide-img"
              fetchPriority={idx === 0 ? "high" : "auto"}
              decoding="async"
            />
          </div>
        ))}
        <div className="hero-warm-scrim" />
      </div>

      {/* Minimal Luxury Top Navbar (renders inline for SSR/hydration, portals after mount) */}
      {(() => {
        const navHeader = (
          <header className="hero-nav">
        <div className="hero-menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="hero-menu-btn"
            aria-expanded={menuOpen}
            aria-haspopup="true"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg
              className="hero-menu-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
            <span className="hero-menu-label">Menu</span>
          </button>

          {menuOpen && (
            <nav className="hero-menu-dropdown" aria-label="Primary Navigation">
              <ul className="hero-menu-list">
                <li>
                  <a href="#heritage" onClick={() => setMenuOpen(false)}>
                    Heritage
                  </a>
                </li>
                <li>
                  <a
                    href="#products"
                    onClick={(e) => {
                      setMenuOpen(false);
                      if (typeof onOpenProducts === "function") {
                        e.preventDefault();
                        onOpenProducts(currentSlide.id);
                      }
                    }}
                  >
                    Products
                  </a>
                </li>
                <li>
                  <a href="#process" onClick={() => setMenuOpen(false)}>
                    Spinning Process
                  </a>
                </li>
                <li>
                  <a href="#exports" onClick={() => setMenuOpen(false)}>
                    Global Exports
                  </a>
                </li>
                <li>
                  <a href="#contact" onClick={() => setMenuOpen(false)}>
                    Contact
                  </a>
                </li>
              </ul>
            </nav>
          )}
        </div>

        <a
          href="#top"
          className="hero-brand"
          aria-label="UMA Yarns & Fibres home"
        >
          <UmaRotatingLogo />
        </a>

        <div className="hero-nav-tools">
          <button
            type="button"
            className="hero-nav-cta"
            onClick={openEnquiryDrawer}
          >
            Enquire
          </button>
        </div>
          </header>
        );
        return navMounted ? createPortal(navHeader, document.body) : navHeader;
      })()}

      {/* Editorial Left Column */}
      <div className="hero-body">
        <div className="hero-editorial">
          <p className="hero-eyebrow">EST. 1979 · COIMBATORE, INDIA</p>

          <p className="hero-headline">
            Crafted from nature.
            <br />
            <em>Made for tomorrow.</em>
          </p>

          <h1 className="hero-subhead-h1">
            Bulk Yarn, Recycled Fibre, Greige Fabric &amp; OEM Garment
            Manufacturer in Coimbatore, India — supplying all Indian states
            &amp; worldwide.
          </h1>

          <p className="hero-subcopy">
            Sustainable textiles, from recycled cotton to refined garments.
          </p>

          <div className="hero-actions">
            <a
              href={`/products/${currentSlide.id}`}
              className="hero-btn-primary"
              onClick={(e) => {
                if (
                  !e.defaultPrevented &&
                  e.button === 0 &&
                  !e.metaKey &&
                  !e.ctrlKey &&
                  !e.shiftKey &&
                  !e.altKey
                ) {
                  if (typeof onOpenProducts === "function") {
                    e.preventDefault();
                    onOpenProducts(currentSlide.id);
                  }
                }
              }}
            >
              <span>Explore Products</span>
              <span className="hero-btn-arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Slideshow Bar: 01 / 04 Counter + Progress Track | Prev/Next Controls */}
      <div className="hero-bottom-bar">
        <div className="hero-counter-wrap" aria-live="polite">
          
          <span className="hero-counter-track" aria-hidden="true">
            <span
              className="hero-counter-fill"
              style={{ width: `${progressPct}%` }}
            />
          </span>
          <span className="hero-counter-division">{currentSlide.division}</span>
          <div className="hero-dots" aria-label="Slide pagination">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={`hero-dot ${idx === activeSlide ? "is-active" : ""}`}
                onClick={() => setActiveSlide(idx)}
                aria-label={`Go to ${slide.division} slide`}
                aria-current={idx === activeSlide ? "true" : undefined}
              />
            ))}
          </div>
        </div>

        <div className="hero-slide-controls" aria-label="Slide navigation">
          <button
            type="button"
            className="hero-slide-arrow"
            onClick={goPrev}
            aria-label="Previous slide"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <button
            type="button"
            className="hero-slide-arrow"
            onClick={goNext}
            aria-label="Next slide"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>
      </div>

      {/* B2B Trade Enquiry Slide-Over Drawer (portaled above all section stacking contexts) */}
      {enquiryOpen &&
        createPortal(
          <div
            className="drawer-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleCloseDrawer();
            }}
          >
            <aside
              className="drawer-panel"
              role="dialog"
              aria-modal="true"
              aria-label="B2B Trade Enquiry"
            >
              <div className="drawer-header">
                <div>
                  <div className="drawer-kicker">
                    Mill Direct Trade Desk · Coimbatore
                  </div>
                  <h2 className="drawer-title">
                    B2B Product &amp; Bulk Enquiry
                  </h2>
                </div>
                <button
                  type="button"
                  className="drawer-close"
                  aria-label="Close enquiry drawer"
                  onClick={handleCloseDrawer}
                >
                  ×
                </button>
              </div>

              {submittedRef ? (
                <div className="drawer-success">
                  <span className="drawer-ref">
                    ENQUIRY REF: {submittedRef}
                  </span>
                  <h3>Enquiry Submitted</h3>
                  <p>
                    Thank you, <strong>{formState.contactName}</strong>. Our
                    Coimbatore export and mill production desk has logged your
                    enquiry for <strong>{formState.category}</strong> and will
                    reply to <strong>{formState.email}</strong> with mill
                    pricing, count availability, and lead times within 1
                    business day.
                  </p>
                  <button
                    type="button"
                    className="drawer-submit"
                    onClick={handleCloseDrawer}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form className="drawer-form" onSubmit={handleEnquirySubmit}>
                  <div className="drawer-row-2">
                    <div className="drawer-field">
                      <label htmlFor="uyf-name">Full Name *</label>
                      <input
                        id="uyf-name"
                        type="text"
                        required
                        placeholder="Your name"
                        value={formState.contactName}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            contactName: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="drawer-field">
                      <label htmlFor="uyf-company">Company / Mill Name</label>
                      <input
                        id="uyf-company"
                        type="text"
                        placeholder="Optional"
                        value={formState.company}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            company: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="drawer-row-2">
                    <div className="drawer-field">
                      <label htmlFor="uyf-email">Business Email *</label>
                      <input
                        id="uyf-email"
                        type="email"
                        required
                        placeholder="name@company.com"
                        value={formState.email}
                        onChange={(e) =>
                          setFormState({ ...formState, email: e.target.value })
                        }
                      />
                    </div>

                    <div className="drawer-field">
                      <label htmlFor="uyf-phone">Phone / WhatsApp *</label>
                      <input
                        id="uyf-phone"
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState({ ...formState, phone: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="drawer-field">
                    <label htmlFor="uyf-category">Product Division *</label>
                    <select
                      id="uyf-category"
                      required
                      value={formState.category}
                      onChange={(e) =>
                        setFormState({ ...formState, category: e.target.value })
                      }
                    >
                      <option value="Fibres (Cotton, Bamboo, Modal, Hemp & Blends)">
                        Fibres (Cotton, Bamboo, Modal, Hemp &amp; Blends)
                      </option>
                      <option value="Yarns (Ring-Spun / Compact / Blended)">
                        Yarns (Ring-Spun / Compact / Blended)
                      </option>
                      <option value="Fabrics (Greige / Yarn-Dyed / Woven)">
                        Fabrics (Greige / Yarn-Dyed / Woven)
                      </option>
                      <option value="Garments (OEM / Bulk Manufacturing)">
                        Garments (OEM / Bulk Manufacturing)
                      </option>
                      <option value="Custom Mill Specification">
                        Custom Mill Specification
                      </option>
                    </select>
                  </div>

                  <div className="drawer-row-2">
                    <div className="drawer-field">
                      <label htmlFor="uyf-volume">Estimated Quantity</label>
                      <input
                        id="uyf-volume"
                        type="text"
                        placeholder="Optional (e.g. 5,000 kg)"
                        value={formState.volume}
                        onChange={(e) =>
                          setFormState({ ...formState, volume: e.target.value })
                        }
                      />
                    </div>

                    <div className="drawer-field">
                      <label htmlFor="uyf-dest">
                        Destination Port / Country
                      </label>
                      <input
                        id="uyf-dest"
                        type="text"
                        placeholder="Optional (e.g. Mumbai / EU)"
                        value={formState.destination}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            destination: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="drawer-field">
                    <label htmlFor="uyf-requirements">
                      Technical Specifications &amp; Requirements
                    </label>
                    <textarea
                      id="uyf-requirements"
                      rows={4}
                      placeholder="Optional (count, GSM, width, certifications)"
                      value={formState.requirements}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          requirements: e.target.value,
                        })
                      }
                    />
                  </div>

                  {submitError && (
                    <p className="drawer-error" role="alert">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className={`drawer-submit ${justSent ? "is-sent" : ""}`}
                    disabled={submitting || justSent}
                    aria-live="polite"
                  >
                    {justSent ? (
                      <span className="drawer-submit-sent">
                        <svg
                          className="drawer-sent-check"
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>Sent</span>
                      </span>
                    ) : submitting ? (
                      "Sending Enquiry…"
                    ) : (
                      "Send B2B Enquiry →"
                    )}
                  </button>
                </form>
              )}
            </aside>
          </div>,
          document.body,
        )}
    </section>
  );
}
