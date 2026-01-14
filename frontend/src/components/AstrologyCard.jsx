import React from "react";
import { Link } from "react-router-dom";

const AstrologyCard = ({
  name,
  image,
  rating,
  tagline,
  language,
  href,
  onChat
}) => {
  return (
    <Link to={href} aria-label={`chat with ${name}`} className="block">
      <div className="
        rounded-2xl overflow-hidden
        border border-[#E3E8EF]
        shadow-[0_4px_12px_rgba(0,0,0,0.08)]
        hover:shadow-[0_6px_16px_rgba(0,0,0,0.12)]
        transition-all duration-300
        bg-white
      ">

        {/* IMAGE */}
        <div className="relative w-full aspect-[1790/1000] bg-white">
          <img
            src={image}
            alt={name}
            className="object-cover absolute inset-0 w-full h-full"
          />
        </div>

        {/* CONTENT */}
        <div className="bg-white ">
          <div className="px-4 py-3 card-content">

            {/* NAME + RATING */}
            <div className="flex mb-1.5  items-center">
              <h2 className="text-lg font-medium flex-1 text-ellipsis overflow-hidden">
                {name}
              </h2>

              <div className="flex items-center gap-0.5">
              <svg
  width="14"
  height="14"
  viewBox="0 0 16 16"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  {/* BASE STAR OUTLINE (grey) */}
  <path
    d="M7.63067 1.288c.13664-.32852.60202-.32852.73866 0l1.65293 3.97398c.0576.13849.18785.23312.33736.24511l4.29025.34395c.35468.02843.49849.47103.22828.70249l-3.26872 2.79999c-.11392.09757-.16367.25068-.12887.39658l.99865 4.18656c.08255.34615-.294.61965-.59764.43425L8.2085 12.1274a.44997.44997 0 00-.41799 0l-3.67305 2.2435c-.30364.1854-.68015-.0881-.5976-.43425l.99865-4.18656a.44991.44991 0 00-.12887-.39658L1.12192 6.55355c-.27021-.23146-.1264-.67406.22828-.70249l4.29025-.34395c.14951-.01199.27976-.10662.33736-.24511L7.63067 1.288z"
    fill="#E3E8EF"
  ></path>

  {/* FILLED STAR PORTION */}
  <mask id="starMask">
    <path
      d="M7.63067 1.288c.13664-.32852.60202-.32852.73866 0l1.65293 3.97398c.0576.13849.18785.23312.33736.24511l4.29025.34395c.35468.02843.49849.47103.22828.70249l-3.26872 2.79999c-.11392.09757-.16367.25068-.12887.39658l.99865 4.18656c.08255.34615-.294.61965-.59764.43425L8.2085 12.1274a.44997.44997 0 00-.41799 0l-3.67305 2.2435c-.30364.1854-.68015-.0881-.5976-.43425l.99865-4.18656a.44991.44991 0 00-.12887-.39658L1.12192 6.55355c-.27021-.23146-.1264-.67406.22828-.70249l4.29025-.34395c.14951-.01199.27976-.10662.33736-.24511L7.63067 1.288z"
      fill="white"
    />
  </mask>

  {/* GREEN FILLED PART */}
  <rect
    width="92%"  // <— how much of the star should be filled  
    height="16"
    fill="#fed8d8"
    mask="url(#starMask)"
  />
</svg>

                <span className="text-sm font-medium text-[#fed8d8]">
                  {rating}
                </span>
              </div>
            </div>

            {/* DESCRIPTION */}
            <p className="text-sm text-[#697586]  line-clamp-1">
              {tagline}
            </p>
          </div>

          {/* FOOTER */}
          <div className="flex card-footer card-content items-center px-4 py-2 border-t">
            
            {/* Language */}
            <span className="flex items-center gap-1 flex-1">
              <img
                src="language-icon.svg"
                width="20"
                height="20"
                alt="language"
              />
              <span className="text-sm text-[#4B5565]">
                {language}
              </span>
            </span>

            {/* Chat Button */}
            <button onClick={(e) => {
    e.preventDefault();   // stop link
    onChat();             // send astrologer data
  }} className=" card-button
              text-[#4B5565] font-medium px-3 py-1
              border border-[#E3E8EF]
              rounded-lg hover:bg-[#F7F7F7]
              w-[6rem] h-[2.5rem]
              transition
            ">
              Chat Now
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AstrologyCard;
