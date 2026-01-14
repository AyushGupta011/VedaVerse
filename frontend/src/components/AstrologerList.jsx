import React, { useEffect, useState } from "react";
import AstrologyCard from "./AstrologyCard";
import astrologers from "../data/astrologers"; // your JSON

const AstrologerList = ({ category }) => {
  const [filtered, setFiltered] = useState([]);

  useEffect(() => {
    if (!category || category === "All") {
      setFiltered(astrologers);
    } else {
      setFiltered(
        astrologers.filter((a) =>
          a.category.toLowerCase().includes(category.toLowerCase())
        )
      );
    }
  }, [category]);

  return (
    <div className="grid grid-cols-1 card-list sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4 py-4 w-full mx-auto">
      {filtered.map((astro) => (
        <AstrologyCard  key={astro.id}
  name={astro.name}
  image={astro.image}
  rating={astro.rating}
  tagline={astro.tagline}
  language={astro.language}
  href={astro.link}
  onChat={() => {
    setSelectedAstrologer(astro);
    navigate(`/chat/${astro.category}/${astro.id}`);
  }} />
      ))}
    </div>
  );
};

export default AstrologerList;
