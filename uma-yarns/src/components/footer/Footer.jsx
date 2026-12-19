import React, { useState } from 'react';
import { ArrowUp, Clock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { MILL_CERTIFICATIONS, MILL_HOURS_DISPLAY } from '../../data/millFacts';
import './Footer.css';

const CERTIFICATIONS = MILL_CERTIFICATIONS;

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ onOpenEnquiry }) {
  const [activeCert, setActiveCert] = useState(CERTIFICATIONS[0].code);

  const selectedCert =
    CERTIFICATIONS.find((c) => c.code === activeCert) || CERTIFICATIONS[0];

  const handleEnquireClick = () => {
    if (typeof onOpenEnquiry === 'function') {
      onOpenEnquiry();
      return;
    }
    window.dispatchEvent(new CustomEvent('uma:open-enquiry'));
  };

  const handleBackToTop = () => {
    const topEl = document.getElementById('top');
    if (topEl) {
      topEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer
      id="contact"
      className="uma-footer"
      aria-label="Uma Yarns and Fibres Footer and Trade Desk"
    >
      <div className="uma-footer-weave" aria-hidden="true" />

      <div className="uma-footer-inner">
        {/* Main Compact 2-Column Structural Grid */}
        <div className="uma-footer-grid">
          {/* Col 1: Brand Colophon & Certifications */}
          <div className="uma-footer-col uma-footer-brand-col">
            <div className="uma-footer-brand-lockup">
              <span className="uma-rlogo-orbit" aria-hidden="true">
        <svg
          className="uma-rlogo-mark"
          viewBox="0 0 120 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Red outer cotton boll arcs */}
          <path
            d="M36 33C42 15 58 8 72 15C78 18 82 23 85 30C77 20 64 17 52 22C45 25 40 29 36 33Z"
            fill="#C4161C"
          />
          <path
            d="M16 61C12 43 22 27 38 26C44 26 49 28 53 32C44 29 34 32 27 40C21 46 18 53 16 61Z"
            fill="#C4161C"
          />
          <path
            d="M104 61C108 43 98 27 82 26C76 26 71 28 67 32C76 29 86 32 93 40C99 46 102 53 104 61Z"
            fill="#C4161C"
          />

          {/* Soft grey inner cotton boll arcs */}
          <path
            d="M40 36C46 23 60 18 72 24C77 27 80 31 82 36C74 28 62 26 51 30C46 32 42 34 40 36Z"
            fill="#C5C5C5"
          />
          <path
            d="M18 65C16 49 25 36 39 36C44 36 48 38 51 41C43 38 34 41 28 48C23 53 20 59 18 65Z"
            fill="#C5C5C5"
          />
          <path
            d="M102 65C104 49 95 36 81 36C76 36 72 38 69 41C77 38 86 41 92 48C97 53 100 59 102 65Z"
            fill="#C5C5C5"
          />

          {/* Calyx base shadow wings */}
          <path
            d="M55 83C45 83 35 80 28 74C38 76 47 77 56 77L55 83Z"
            fill="#C5C5C5"
          />
          <path
            d="M65 83C75 83 85 80 92 74C82 76 73 77 64 77L65 83Z"
            fill="#C5C5C5"
          />

          {/* Green 3-lobed cotton calyx leaf & stem */}
          <path
            d="M60 32C65 44 66 56 63 66C71 58 80 54 89 55C83 66 74 74 63 77V89H57V77C46 74 37 66 31 55C40 54 49 58 57 66C54 56 55 44 60 32Z"
            fill="#0B8A2B"
          />
        </svg>
      </span>
              <div>
                <div className="uma-footer-brand-name">UMA Yarns &amp; Fibres</div>
                <div className="uma-footer-brand-tag">
                  Rooted in the Thread of India
                </div>
              </div>
            </div>

            <p className="uma-footer-brand-desc">
              Over 45 years of textile manufacturing heritage across 5 integrated
              verticals—engineered under controlled 65% RH mill conditions and
              Uster laboratory testing.
            </p>

            <div className="uma-footer-certs">
              <div className="uma-footer-col-label">
                <ShieldCheck size={13} aria-hidden="true" />
                <span>Verified Compliance</span>
              </div>
              <div
                className="uma-footer-cert-pills"
                role="tablist"
                aria-label="Textile Certifications"
              >
                {CERTIFICATIONS.map((cert) => {
                  const isActive = cert.code === activeCert;
                  return (
                    <button
                      key={cert.code}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`uma-footer-cert-pill ${
                        isActive ? 'is-active' : ''
                      }`}
                      onClick={() => setActiveCert(cert.code)}
                    >
                      {cert.code}
                    </button>
                  );
                })}
              </div>
              <p className="uma-footer-cert-note" aria-live="polite">
                {selectedCert.detail}
              </p>
            </div>
          </div>

          {/* Col 2: Contact Details */}
          <div className="uma-footer-col">
            <h3 className="uma-footer-col-heading">Contact Us</h3>
            <dl className="uma-footer-desk-list">
              <div className="uma-footer-desk-item">
                <dt>
                  <Phone size={14} aria-hidden="true" />
                  <span>Phone</span>
                </dt>
                <dd>
                  <a href="tel:+919600718522" className="uma-footer-contact-link">
                    +91 96007 18522
                  </a>
                </dd>
              </div>

              <div className="uma-footer-desk-item">
                <dt>
                  <Mail size={14} aria-hidden="true" />
                  <span>Email</span>
                </dt>
                <dd className="uma-footer-mail-list">
                  <a
                    href="mailto:Gautham@umayarnsandfibres.com"
                    className="uma-footer-contact-link"
                  >
                    gautham@umayarnsandfibres.com
                  </a>
                  <a
                    href="mailto:Umayarnsandfibres@gmail.com"
                    className="uma-footer-contact-link"
                  >
                    umayarnsandfibres@gmail.com
                  </a>
                </dd>
              </div>

              <div className="uma-footer-desk-item">
                <dt>
                  <Clock size={14} aria-hidden="true" />
                  <span>Mill &amp; Trade Desk Hours</span>
                </dt>
                <dd>{MILL_HOURS_DISPLAY}</dd>
              </div>

              <div className="uma-footer-desk-item">
                
                <dd>
                  <div className="uma-footer-map-wrap">
                    <iframe
                      title="Uma Yarns and Fibres Unit Location"
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3915.4117359649063!2d76.93680177498204!3d11.082659953470731!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba8f7bcf7e529f9%3A0x378c886336e41f26!2sUma%20Yarns%20and%20Fibres!5e0!3m2!1sen!2sin!4v1796914957414!5m2!1sen!2sin"
                      className="uma-footer-map"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                  <a
                    href="https://maps.app.goo.gl/tybVJ3AzRNeucAmh8"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="uma-footer-map-link"
                  >
                    Open in Google Maps →
                  </a>
                </dd>
              </div>
            </dl>

            <button
              type="button"
              className="uma-footer-swatch-cta"
              onClick={handleEnquireClick}
            >
              Enquire →
            </button>
          </div>
        </div>

        {/* Bottom Selvedge Bar */}
        <div className="uma-footer-bottom">
          <p className="uma-footer-copy">
            &copy; {CURRENT_YEAR} Uma Yarns &amp; Fibres. All rights reserved.
          </p>

          <button
            type="button"
            className="uma-footer-top-link"
            onClick={handleBackToTop}
            aria-label="Scroll back to top"
          >
            <span>Back to Top</span>
            <ArrowUp size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
