import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[#0a0908] border-t border-[rgba(237,227,206,0.09)] text-[#b7aea0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3.5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#1b1916] border border-[rgba(200,162,95,0.4)] flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4b06c" strokeWidth="1.5" aria-hidden="true">
                  <polygon points="12,4 20,12 12,20 4,12" />
                  <circle cx="12" cy="12" r="2" fill="#d4b06c" stroke="none" />
                </svg>
              </div>
              <span className="vv-serif text-xl font-medium text-[#f5efe6]">VedaVerse</span>
            </Link>
            <p className="text-sm text-[#7d7468] leading-relaxed max-w-xs">
              Classical Vedic astrology paired with birth-chart computation, retrieval-grounded knowledge, and voice consultations.
            </p>
          </div>

          <div>
            <h3 className="vv-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#c8a25f] mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-[#f5efe6] transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link to="/astrologers" className="hover:text-[#f5efe6] transition-colors">
                  Astrologers
                </Link>
              </li>
              <li>
                <Link to="/kundli" className="hover:text-[#f5efe6] transition-colors">
                  Kundli Analysis
                </Link>
              </li>
              <li>
                <Link to="/chat" className="hover:text-[#f5efe6] transition-colors">
                  Consultations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="vv-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#c8a25f] mb-4">
              Disciplines
            </h3>
            <ul className="space-y-2.5 text-sm text-[#7d7468]">
              <li>Vedic Birth Charts</li>
              <li>Career &amp; Dasha Timing</li>
              <li>Marriage &amp; Compatibility</li>
              <li>Remedies &amp; Transits</li>
            </ul>
          </div>

          <div>
            <h3 className="vv-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#c8a25f] mb-4">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-[#7d7468]">
              <li>support@vedaverse.com</li>
              <li className="vv-mono text-xs">+91 9336-837889</li>
              <li>Ghaziabad, India</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[rgba(237,227,206,0.07)] mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7d7468]">
          <p>© {new Date().getFullYear()} VedaVerse. All rights reserved.</p>
          <p>Astrological consultations are intended for personal reflection.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
