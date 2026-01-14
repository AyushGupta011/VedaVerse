import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-[#fed8d8] footer text-[#3b2f2f] border-t border-[#e4d3bc] mt-16">

      {/* ABOUT SECTION */}
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 md:py-12 lg:px-8">
        <h2 className="mb-2 font-semibold text-lg">About VedaVerse</h2>
        <p className="text-[#5c4a3f] leading-relaxed text-sm sm:text-base">
          VedaVerse is your gateway to accurate online predictions. Connect with
          India’s top AI astrologers via chat and get detailed predictions about
          love, career, marriage, or health. Experience AI Kundli, Numerology,
          Vedic Astrology & spiritual insights trusted by thousands.
        </p>
      </div>

      {/* DIVIDER */}
      <div className="h-[1px] bg-[#d8c8b3] w-full"></div>

      {/* LINKS GRID */}
      <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <nav className="grid gap-10 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

          {/* Horoscope */}
          <FooterSection
            title="Horoscope"
            links={[
              ["Today's Horoscope", "/horoscope/today"],
              ["Tomorrow's Horoscope", "/horoscope/tomorrow"],
              ["Weekly Horoscope", "/horoscope/weekly"],
              ["Monthly Horoscope", "/horoscope/monthly"],
              ["Yearly Horoscope", "/horoscope/yearly"],
            ]}
          />

          {/* Free Calculators */}
          <FooterSection
            title="Free Calculators"
            links={[
              ["Love Calculator", "/love-calculator"],
              ["Age Calculator", "/age-calculator"],
              ["Career Calculator", "/career-calculator"],
              ["Lucky Dates Calculator", "/lucky-dates-calculator"],
              ["Lucky Rudraksha Calculator", "/lucky-rudraksha-calculator"],
              ["Baby Name Calculator", "/baby-name-calculator"],
            ]}
          />

          {/* Important Links */}
          <FooterSection
            title="Important Links"
            links={[
              ["Free Kundli", "/free-kundli"],
              ["Kundli Matching", "/marriage-kundli-matching"],
              ["Chat With Astrologer", "/chat-with-astrologer"],
              ["Astrology Prediction", "/astrology-prediction"],
              ["Mantras", "/mantras"],
              ["Panchang", "/panchang"],
              ["Astrology Blogs", "/blog"],
            ]}
          />

          {/* Corporate Info */}
          <FooterSection
            title="Corporate Info"
            links={[
              ["About Us", "/about-us"],
              ["Careers", "/careers"],
              ["Contact Us", "/contact-us"],
              ["Privacy Policy", "/privacy"],
              ["Terms & Conditions", "/terms-and-conditions"],
              ["Refund & Cancellation Policy", "/refund-and-cancellation-policy"],
            ]}
          />

        </nav>
      </div>

      {/* COPYRIGHT SECTION */}
      <div className="w-full text-center border-t border-[#d8c8b3]">
        <div className="max-w-7xl mx-auto text-center py-4 text-xs sm:text-sm text-[#5c4a3f] leading-relaxed">
          © {new Date().getFullYear()} <span className="font-semibold">VedaVerse</span>.  
          All Rights Reserved.
          <br className="sm:hidden" />
          <span className="block mt-1">Made with ❤️ by Ayush Gupta</span>
        </div>
      </div>

    </footer>
  );
};


/* SECTION COMPONENT */
const FooterSection = ({ title, links }) => (
  <section>
    <h3 className="mb-3 footer-section font-semibold text-lg">{title}</h3>
    <ul className="flex flex-col gap-2">
      {links.map(([label, to], index) => (
        <FooterLink key={index} label={label} to={to} />
      ))}
    </ul>
  </section>
);


/* LINK COMPONENT */
const FooterLink = ({ to, label }) => (
  <li>
    <Link
      to={to}
      className="underline-offset-2 hover:underline hover:text-black transition text-sm sm:text-base"
    >
      {label}
    </Link>
  </li>
);

export default Footer;
