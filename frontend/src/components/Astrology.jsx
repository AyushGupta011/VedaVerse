import React from 'react'
import AstrologerCard from './AstrologyCard';
import astrologers from '../data/astrologers';
import ChromaGrid from './ChromaGrid';

const mapAstrologerToChroma = (astro) => ({
  image: astro.image,
  title: astro.name,
  subtitle: astro.specialization || astro.tagline,
  handle: `${astro.pricePerMin} ₹/min`,
  url: astro.link,

  borderColor:
    astro.status === "online"
      ? "#10B981"
      : astro.status === "busy"
      ? "#F59E0B"
      : "#6B7280",

  gradient:
    astro.status === "online"
      ? "linear-gradient(145deg,#10B981,#000)"
      : astro.status === "busy"
      ? "linear-gradient(145deg,#F59E0B,#000)"
      : "linear-gradient(145deg,#6B7280,#000)"
});

const Astrology = () => {
  const chromaItems = astrologers.map(mapAstrologerToChroma);

  return (
    <div className="min-h-screen bg-[#0A071A] px-6 py-10">
      <h1 className="text-3xl font-bold text-[#FFD36B] mb-8 text-center">
        Chat with AI Astrologers
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">

        {/* OPTIONAL: Chroma Grid */}
        {/* <ChromaGrid items={chromaItems} /> */}

        {/* REAL ASTROLOGER CARDS */}
        {astrologers.map((astro) => (
          <AstrologerCard
            key={astro.id}
            name={astro.name}
            image={astro.image}
            rating={astro.rating}
            language={astro.language}
            tagline={astro.tagline}
            link={astro.link}
          />
        ))}

      </div>
    </div>
  );
};

export default Astrology;
