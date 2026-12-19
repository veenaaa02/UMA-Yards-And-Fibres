import React, { useEffect, useRef, useState } from 'react';
import { PROCESS_STAGES as STAGES } from './makingProcessData';
import './MakingProcess.css';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function MakingProcess() {
  const timelineRef = useRef(null);
  const spineFillRef = useRef(null);
  const rowRefs = useRef([]);
  const videoRefs = useRef([]);
  const [revealed, setRevealed] = useState(() => STAGES.map((_, i) => i === 0));

  // Scroll-drawn vertical thread spine
  useEffect(() => {
    let raf = null;

    const updateSpine = () => {
      raf = null;
      const el = timelineRef.current;
      const fill = spineFillRef.current;
      if (!el || !fill) return;

      const rect = el.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.6;
      const p = clamp((triggerY - rect.top) / Math.max(rect.height, 1), 0, 1);
      fill.style.transform = `scaleY(${p.toFixed(4)})`;
    };

    const onScroll = () => {
      if (raf === null) raf = requestAnimationFrame(updateSpine);
    };

    updateSpine();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Scroll reveal + viewport-synced video playback
  useEffect(() => {
    const rows = rowRefs.current.filter(Boolean);
    if (!rows.length) return undefined;

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = Number(entry.target.dataset.index);
          setRevealed((prev) => {
            if (prev[idx]) return prev;
            const next = [...prev];
            next[idx] = true;
            return next;
          });
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -6% 0px' }
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.dataset.index);
          const vid = videoRefs.current[idx];
          if (!vid) return;
          if (entry.isIntersecting) {
            const p = vid.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } else {
            vid.pause();
          }
        });
      },
      { threshold: 0.25 }
    );

    rows.forEach((row) => {
      revealObserver.observe(row);
      playObserver.observe(row);
    });

    return () => {
      revealObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

  return (
    <section
      id="process"
      className="making-section"
      aria-label="Manufacturing and Spinning Process"
    >
      <div className="making-container">
        <header className="making-section-header">
          <div className="making-kicker">
            <span className="making-kicker-line" />
            <span>Five-Stage Mill Process</span>
          </div>
          <h2 className="making-headline">
            From Raw Bale <em>to Dyed Finish.</em>
          </h2>
        </header>

        <div ref={timelineRef} className="making-timeline">
          <div className="making-spine" aria-hidden="true">
            <div ref={spineFillRef} className="making-spine-fill" />
          </div>

          {STAGES.map((stage, idx) => {
            const isRevealed = revealed[idx];
            const isReversed = idx % 2 === 1;

            return (
              <article
                key={stage.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                data-index={idx}
                className={`making-row ${isReversed ? 'is-reversed' : ''} ${
                  isRevealed ? 'is-revealed' : ''
                }`}
              >
                <div className="making-node" aria-hidden="true">
                  <span>{stage.step}</span>
                </div>

                <div className="making-media-col">
                  <div className="making-video-frame">
                    <video
                      ref={(el) => {
                        videoRefs.current[idx] = el;
                      }}
                      className="making-video"
                      src={stage.video}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-label={`${stage.title} process video`}
                    />
                  </div>
                </div>

                <div className="making-copy-col">
                  <div className="making-stage-meta">
                    
                  </div>

                  <h3 className="making-stage-title">{stage.title}</h3>
                  <p className="making-stage-sub">{stage.subtitle}</p>

                  
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
