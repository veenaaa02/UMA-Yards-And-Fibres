import React from 'react';
import './ProductShowcase.css';

const DIVISIONS = [
  {
    id: 'fiber',
    title: 'FIBER',
    stage: 'Stage 1',
    image: '/cat-olive-fiber.webp',
  },
  {
    id: 'yarns',
    title: 'YARNS',
    stage: 'Stage 2',
    image: '/cat-olive-yarns.webp',
  },
  {
    id: 'fabrics',
    title: 'FABRICS',
    stage: 'Stage 3',
    image: '/cat-olive-fabrics.webp',
  },
  {
    id: 'garments',
    title: 'GARMENTS',
    stage: 'Stage 4',
    image: '/cat-olive-garments.webp',
  },
];

function shouldInterceptNavClick(e) {
  return (
    !e.defaultPrevented &&
    e.button === 0 &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey &&
    !e.altKey
  );
}

export default function ProductShowcase({ onOpenCategory }) {
  const handleSelectDivision = (divisionId) => {
    if (typeof onOpenCategory === 'function') {
      onOpenCategory(divisionId);
    } else if (typeof window !== 'undefined') {
      window.location.href = `/products/${divisionId}`;
    }
  };

  return (
    <section
      id="collection"
      className="showcase-section"
      aria-label="Product Divisions Showcase"
    >
      <div className="showcase-inner">
        <header className="showcase-header">
          <div>
            <h2 className="showcase-headline">
              Four Divisions,
              <br />
              <em>Mill Direct.</em>
            </h2>
          </div>

          <div className="showcase-right">
            <p className="showcase-intro">
              Explore our four core manufacturing divisions—from raw &amp; recycled
              fibres to ring-spun yarns, loomstate fabrics, and finished OEM garments.
              Select any stage to view technical specifications.
            </p>
          </div>
        </header>

        <div className="showcase-diagonal-strip">
          {DIVISIONS.map((item, idx) => (
            <a
              key={item.id}
              href={`/products/${item.id}`}
              className={`showcase-panel showcase-panel-${idx + 1}`}
              aria-label={`Explore ${item.title} division (${item.stage})`}
              onClick={(e) => {
                if (shouldInterceptNavClick(e)) {
                  e.preventDefault();
                  handleSelectDivision(item.id);
                }
              }}
            >
              <img
                src={item.image}
                alt={`${item.title} — ${item.stage} | Uma Yarns & Fibres Coimbatore`}
                className="showcase-panel-img"
                loading="lazy"
                decoding="async"
              />
              <span className="showcase-panel-scrim" aria-hidden="true" />

              <span className="showcase-panel-content">
                <span className="showcase-panel-title">{item.title}</span>
                <span className="showcase-panel-stage">{item.stage}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
