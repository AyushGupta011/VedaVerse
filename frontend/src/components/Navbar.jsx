import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

const Navbar = ({ onCategorySelect }) => {

  const [open, setOpen] = useState(false);
  const [horoscopeOpen, setHoroscopeOpen] = useState(false);
  const [predictionOpen, setPredictionOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const hoverTimer = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Desktop hover menu open
  const openMenu = (fn) => {
    clearTimeout(hoverTimer.current);
    fn(true);
  };

  // Desktop hover close
  const closeMenu = (fn) => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => fn(false), 150);
  };

  // Desktop on click toggle
  const toggleMenu = (fn1, fn2) => {
    fn1((prev) => !prev);
    fn2(false);
  };

  return (
    <>
      {/* NAV */}
      <nav
        className={`
          fixed top-4 left-1/2 -translate-x-1/2
          w-[95%] md:w-[95%] lg:w-[82%] h-[5rem]

          rounded-3xl px-6 py-4
          transition-all duration-500 z-[5000]
          ${scrolled ? "scale-[1.02] shadow-lg" : "scale-100 shadow-md"}
        `}
        style={{
          background: "#fed8d8",
          padding: "0.75rem 1.5rem",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(230,210,185,0.7)",
        }}
      >
        <div className="flex items-center justify-between">

          {/* LOGO */}
          <Link to="/" className="flex items-center gap-3">
            <img src="logo2.jpeg" alt="VedaVerse" className="h-10 w-10 rounded-full" />
            <h2 className="text-2xl font-bold tracking-wide text-[#3a2d24]">
              VedaVerse
            </h2>
          </Link>

          {/* DESKTOP MENU */}
          <div className="hidden md:flex items-center gap-8 font-medium text-[#3b2f2f]">

            {/* Single Links */}
            {[
              ["Free Kundali", "/free-kundali"],
              ["Kundali Matching", "/kundali-matching"],
              ["About", "/about"],
            ].map(([label, path], i) => (
              <Link
                key={i}
                to={path}
                className="relative group cursor-pointer"
              >
                <span className="group-hover:text-black transition">{label}</span>
                <span className="absolute left-0 bottom-[-3px] w-0 h-[2px] bg-[#3b2f2f] transition-all group-hover:w-full"></span>
              </Link>
            ))}

            {/* HOROSCOPE DESKTOP */}
            <div
              className="relative select-none"
              onMouseEnter={() => openMenu(setHoroscopeOpen)}
              onMouseLeave={() => closeMenu(setHoroscopeOpen)}
              onClick={() => toggleMenu(setHoroscopeOpen, setPredictionOpen)}
            >
              <h4 className="cursor-pointer flex items-center gap-1 hover:text-black transition relative group">
                Horoscope <span>▼</span>
                <span className="absolute left-0 bottom-[-3px] w-0 h-[2px] bg-[#3b2f2f] transition-all group-hover:w-full"></span>
              </h4>

              {horoscopeOpen && (
                <div className="
                  absolute top-9 left-0 w-56 bg-[#fed8d8] 
                  border border-[#e4d3bc] rounded-xl p-4
                  shadow-[0_5px_20px_rgba(0,0,0,0.12)]
                  animate-fadeIn z-[999]
                  text-center
                ">
                  <div className="flex flex-col gap-2 text-[#3b2f2f]">
                    {[
                      "Daily Horoscope",
                      "Tomorrow Horoscope",
                      "Weekly Horoscope",
                      "Monthly Horoscope",
                      "Yearly Horoscope",
                    ].map((x, i) => (
                      <Link
                        key={i}
                        to={"/" + x.toLowerCase().replace(/ /g, "-")}
                        className="px-3 py-2 rounded-md hover:bg-[#e8dcc4] transition"
                      >
                        {x}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ASTRO PREDICTION DESKTOP */}
            <div
              className="relative select-none"
              onMouseEnter={() => openMenu(setPredictionOpen)}
              onMouseLeave={() => closeMenu(setPredictionOpen)}
              onClick={() => toggleMenu(setPredictionOpen, setHoroscopeOpen)}
            >
              <h4 className="cursor-pointer flex items-center gap-1 hover:text-black transition relative group">
                Astrology Prediction <span>▼</span>
                <span className="absolute left-0 bottom-[-3px] w-0 h-[2px] bg-[#3b2f2f] transition-all group-hover:w-full"></span>
              </h4>

              {predictionOpen && (
                <div className="
                  absolute top-9 left-0 w-56 bg-[#fed8d8]
                  border border-[#e4d3bc] rounded-xl p-4
                  shadow-[0_5px_20px_rgba(0,0,0,0.12)]
                  animate-fadeIn z-[999] text-center
                ">
          <div className="flex flex-col text-center gap-2 text-[#3b2f2f]">
      {[
        "Love",
        "Marriage",
        "Career",
        "Wealth",
        "Life Coach",
        "General",
      ].map((x, i) => (
        <button
          key={i}
          onClick={() =>
            onCategorySelect(x.toLowerCase().replace(/ /g, "-"))
          }
          className="px-3 py-2 text-left rounded-md text-center hover:bg-[#e8dcc4] transition"
        >
          {x}
        </button>
      ))}
    </div>
                </div>
              )}
            </div>

          </div>

          {/* MOBILE TOGGLE */}
          <div className="md:hidden cursor-pointer" onClick={() => setOpen(!open)}>
            {open ? <X size={28} color="#3b2f2f" /> : <Menu size={28} color="#3b2f2f" />}
          </div>
        </div>
      </nav>

      {/* MOBILE DROPDOWN PANEL */}
      <div
        className={`
          md:hidden absolute top-[100px] left-0 w-full bg-[#f5e8d2]
          border-t border-[#e4d3bc] shadow-md backdrop-blur-xl
          transition-all duration-300 z-[999]
          ${open ? "opacity-100 max-h-[600px]" : "opacity-0 max-h-0 overflow-hidden"}
        `}
      >
        <div className="flex flex-col gap-4 px-6 py-6 text-[#3b2f2f] text-lg">

          {/* Normal links */}
          <Link to="/free-kundali" className="hover:text-black">Free Kundali</Link>
          <Link to="/kundali-matching" className="hover:text-black">Kundali Matching</Link>
          <Link to="/about" className="hover:text-black">About</Link>

          {/* Mobile Accordion Horoscope */}
          <div>
            <button
              onClick={() => setHoroscopeOpen(!horoscopeOpen)}
              className="flex justify-between w-full text-left font-medium my-2 hover:text-black"
            >
              Horoscope
              <span>{horoscopeOpen ? "▲" : "▼"}</span>
            </button>

            {horoscopeOpen && (
              <div className="pl-4 flex flex-col gap-2">
                {[
                  "Daily Horoscope",
                  "Tomorrow Horoscope",
                  "Weekly Horoscope",
                  "Monthly Horoscope",
                  "Yearly Horoscope",
                ].map((x, i) => (
                  <Link
                    key={i}
                    to={"/" + x.toLowerCase().replace(/ /g, "-")}
                    className="hover:text-black py-1"
                  >
                    {x}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Accordion Predictions */}
          <div>
            <button
              onClick={() => setPredictionOpen(!predictionOpen)}
              className="flex justify-between w-full text-left font-medium my-2 hover:text-black"
            >
              Astrology Prediction
              <span>{predictionOpen ? "▲" : "▼"}</span>
            </button>

            {predictionOpen && (
              <div className="pl-4 flex  flex-col gap-2">
                {[
                  "Love",
                  "Marriage",
                  "Career",
                  "Wealth",
                  "Life Coach",
                  "General",
                ].map((x, i) => (
                  <button
          key={i}
          onClick={() =>
            onCategorySelect(x.toLowerCase().replace(/ /g, "-"))
          }
          className="px-3 py-2 text-left rounded-md hover:bg-[#e8dcc4] transition"
        >
          {x}
        </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </>
  );
};

export default Navbar;
