import React, { useEffect, useRef, useState } from 'react';
import './Heritage.css';

const HERITAGE_IMAGE = '/heritage-mill.webp';

const CAPABILITY_PILLARS = [
  {
    id: 'spinning',
    num: '01',
    title: 'Precision Ring-Spinning & Compact Yarns',
    tag: '2s – 100s Ne',
    description:
      'Engineered across carded, combed, compact, and sustainable blended counts. Every lot undergoes Uster evenness testing, controlled hairiness grading, and moisture conditioning so downstream knitting and weaving lines run with minimal breakages.',
    specs: ['Single & Multi-Ply', 'Auto-Coned & Spliced', 'Uster Lab Tested', 'Low Hairiness'],
  },
  {
    id: 'weaving',
    num: '02',
    title: 'Loomstate Greige & Yarn-Dyed Fabrics',
    tag: '50,000+ m / mo',
    description:
      'From unbleached loomstate greige fabrics to structured twills, percales, bamboo weaves, and slub linens. Our weaving network supports repeatable width tolerances, clean selvedges, and dependable batch-to-batch GSM stability.',
    specs: ['Greige & Yarn-Dyed', 'Wide-Width Looms', '4-Point Inspection', 'Custom EPI × PPI'],
  },
  {
    id: 'export',
    num: '03',
    title: 'Direct Mill-to-Port Global Traceability',
    tag: '80% Export Output',
    description:
      'Built for garment factories, home-textile converters, and European/US importers. We manage fibre-to-container lot tracking, transaction certificates (TC), and consolidated sea or air freight from Coimbatore and Tuticorin/Chennai ports.',
    specs: ['FCL & LCL Ready', 'Lot-Level TC Docs', 'Container Moisture Control', 'Dedicated B2B Desk'],
  },
];

const METRICS = [
  {
    id: 'years',
    target: 45,
    suffix: '+',
    title: 'Years of Mill Heritage',
    note: 'Multi-generational textile manufacturing rooted in Coimbatore, India.',
  },
  {
    id: 'export',
    target: 80,
    suffix: '%',
    title: 'Global Export Share',
    note: 'Direct B2B shipments serving converters across Europe, USA, and Asia.',
  },
  {
    id: 'output',
    target: 50000,
    suffix: '+ m',
    title: 'Monthly Woven Capacity',
    note: 'Consistent loom output across greige, dyed, and specialty natural blends.',
  },
  {
    id: 'divisions',
    target: 4,
    suffix: ' Verticals',
    title: 'Integrated Product Lines',
    note: 'Raw Fibres, Engineered Yarns, Fabrics, and OEM Garments.',
  },
];

const CERTIFICATIONS = [
  {
    code: 'GOTS',
    name: 'Global Organic Textile Standard',
    scope:
      'Verifies certified organic fibre content alongside strict environmental and social criteria across spinning, weaving, and wet processing.',
    badge: 'TC Lot Traceable',
  },
  {
    code: 'GRS',
    name: 'Global Recycled Standard',
    scope:
      'Certifies verified post-consumer and pre-consumer recycled cotton and polyester blends with full chain-of-custody documentation.',
    badge: 'Recycled Verified',
  },
  {
    code: 'BCI',
    name: 'Better Cotton Initiative',
    scope:
      'Supports water-efficient, lower-impact cotton cultivation across Indian farming clusters for responsible high-volume production.',
    badge: 'Mass Balance Sourcing',
  },
  {
    code: 'OCS',
    name: 'Organic Content Standard',
    scope:
      'Independent third-party verification tracking the exact percentage of organically grown raw fibre from ginning through final yarn cone or fabric roll.',
    badge: 'Chain of Custody',
  },
  {
    code: 'FAIR-TRADE',
    name: 'Fairtrade Textile Compliance',
    scope:
      'Audited ethical labour practices, safe mill working conditions, and equitable value distribution across our regional textile supply chain.',
    badge: 'Ethical Mill Standard',
  },
];

function formatMetric(value, suffix) {
  return `${value.toLocaleString('en-IN')}${suffix}`;
}

export default function Heritage() {
  const [isVisible, setIsVisible] = useState(false);
  const [activePillar, setActivePillar] = useState(CAPABILITY_PILLARS[0].id);
  const [activeCert, setActiveCert] = useState(CERTIFICATIONS[0].code);
  const [imgError, setImgError] = useState(false);
  const [counts, setCounts] = useState(METRICS.map(() => 0));

  const sectionRef = useRef(null);
  const frameRef = useRef(null);
  const hasCountedRef = useRef(false);

  // Trigger thread animation + smooth count-up when scrolled into view
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);

          if (!hasCountedRef.current) {
            hasCountedRef.current = true;
            const duration = 1200;
            const startTime = performance.now();

            const step = (now) => {
              const progress = Math.min((now - startTime) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              setCounts(METRICS.map((m) => Math.round(m.target * eased)));
              if (progress < 1) {
                requestAnimationFrame(step);
              }
            };

            requestAnimationFrame(step);
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Subtle scroll-driven vertical parallax on the mill photograph
  useEffect(() => {
    const handleScroll = () => {
      const frame = frameRef.current;
      if (!frame) return;
      const rect = frame.getBoundingClientRect();
      const viewportH = window.innerHeight || 900;
      const normalized = (rect.top + rect.height / 2 - viewportH / 2) / viewportH;
      const offset = Math.max(-22, Math.min(22, normalized * -28));
      frame.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Pointer-reactive subtle 3D tilt on the mill photo frame
  const handleFrameMove = (e) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    frame.style.setProperty('--card-tilt-x', `${((relX - 0.5) * 4).toFixed(2)}deg`);
    frame.style.setProperty('--card-tilt-y', `${((0.5 - relY) * 4).toFixed(2)}deg`);
  };

  const handleFrameLeave = () => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.style.setProperty('--card-tilt-x', '0deg');
    frame.style.setProperty('--card-tilt-y', '0deg');
  };

  const selectedCert =
    CERTIFICATIONS.find((c) => c.code === activeCert) || CERTIFICATIONS[0];

  return (
    <section
      id="heritage"
      ref={sectionRef}
      className={`heritage-section ${isVisible ? 'is-visible' : ''}`}
      aria-label="About Uma Yarns and Fibres"
    >
      <div className="heritage-inner">
        {/* Top Architectural Spun-Thread Divider */}
        

        {/* Asymmetric Editorial Content + Architectural Mill Frame */}
        <div className="heritage-grid">
          <div className="heritage-editorial">
            <h2 className="heritage-headline">
              Rooted in Coimbatore’s
              <br />
              Spinning Belt, <em>Engineered for Global Looms.</em>
            </h2>

            <p className="heritage-lead">
              For over 45 years in the Coimbatore spinning belt, Uma Yarns &amp; Fibres has
              operated as a dedicated B2B textile manufacturer—supplying bulk recycled
              fibres, precision yarns (2s–100s Ne), 50,000+ m/month of greige
              and knitted fabrics, and OEM garments with an 80% global export share.
            </p>

            <p className="heritage-body-copy">
              Every lot is managed from raw bale selection to container-load and bale-level
              MOQ dispatch. We serve all Indian states
              and international importers via
              Tuticorin and Chennai ports with GOTS, GRS, BCI, OCS, OEKO-TEX, and Fairtrade certified
              quality.
            </p>
          </div>

          {/* Right Column: Sunlit Mill Frame + Telemetry Plaque */}
          <div className="heritage-visual-col">
            <div
              ref={frameRef}
              className="heritage-frame-wrap"
              onMouseMove={handleFrameMove}
              onMouseLeave={handleFrameLeave}
            >
              <div className="heritage-photo-box">
                {!imgError ? (
                  <img
                    src={HERITAGE_IMAGE}
                    alt="Uma Yarns and Fibres sunlit ring-spinning unit in Coimbatore"
                    className="heritage-photo"
                    loading="lazy"
                    decoding="async"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="heritage-photo-fallback">
                    <strong>Coimbatore Ring-Spinning Unit</strong>
                    <span>Save heritage-mill.png inside uma-yarns/public/</span>
                  </div>
                )}
                <div className="heritage-photo-sheen" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}