import React, { useEffect, useRef, useState } from "react";

const categories = [
  { name: "All",      slug: "all",        image: "all-category-img.webp" },
  { name: "Love",     slug: "love",       image: "love-category-img.webp" },
  { name: "Marriage", slug: "marriage",   image: "marriage-category-img.webp" },
  { name: "Career",   slug: "career",     image: "career-category-img.webp" },
  { name: "Life Coach", slug: "life-coach", image: "life-coach-category-img.webp" },
  { name: "Wealth",   slug: "wealth",     image: "wealth-category-img.webp" },
  { name: "General",  slug: "general",    image: "general-category-img.webp" },
];

const CategorySlider3D = ({ onCategoryChange, selectedCategory }) => {
  const scrollRef = useRef(null);

  // 🔥 active must store slug always
  const [active, setActive] = useState("all");

  // When user clicks inside slider
  const selectCategory = (cat) => {
    setActive(cat.slug);
    if (onCategoryChange) onCategoryChange(cat.slug);
  };

  // 🔥 Sync slider highlight with Navbar selection
  useEffect(() => {
    if (!selectedCategory) return;
    setActive(selectedCategory);
  }, [selectedCategory]);

  const scrollLeft = () =>
    scrollRef.current?.scrollBy({ left: -200, behavior: "smooth" });

  const scrollRight = () =>
    scrollRef.current?.scrollBy({ left: 200, behavior: "smooth" });

  return (
    <div className="flex items-center gap-4 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:justify-center">

      {/* LEFT ARROW */}
      <button onClick={scrollLeft} className="shrink-0 hidden sm:flex lg:hidden">
        <img width="40" src="/images/header-images/left-arrow-icon.svg" alt="left" />
      </button>

      {/* SLIDER */}
      <div ref={scrollRef} className="flex items-center overflow-x-auto no-scrollbar">
        <div className="flex items-center sm:gap-8 gap-6">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              aria-label={cat.name}
              onClick={() => selectCategory(cat)}
              className={`relative z-50 shrink-0 transition-colors w-24 border-b-2 pb-1
                ${
                  active === cat.slug
                    ? "border-orange-500"
                    : "border-white"
                }`}
            >
              <div className="flex flex-col items-center gap-1 px-2 py-3">

                <img
                  width="60"
                  height="60"
                  className="object-cover h-16 w-16 rounded-full"
                  src={cat.image}
                  alt={cat.name}
                />

                <span
                  className={`text-sm text-nowrap transition-colors ${
                    active === cat.slug
                      ? "text-gray-900 font-medium"
                      : "text-gray-500"
                  }`}
                >
                  {cat.name}
                </span>

              </div>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT ARROW */}
      <button onClick={scrollRight} className="shrink-0 hidden sm:flex lg:hidden">
        <img width="40" src="/images/header-images/right-arrow-icon.svg" alt="right" />
      </button>
    </div>
  );
};

export default CategorySlider3D;
