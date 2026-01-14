import React, { useState } from 'react'
import {Link} from 'react-router-dom'
import BirthDetailsBar from '../components/BirthDetailBar'
import CategorySlider3D from '../components/CategorySlider3D'

import AstrologerList from '../components/AstrologerList'

const HomePage = ({ onCategorySelect, selectedCategory, onChat }) => {
    const navigate = useNavigate();

  const handleChat = (astro) => {
    onChat(astro);  // store astrologer in App.jsx
    navigate(`/chat/${astro.category}/${astro.id}`);
  };


  return (
    <div className=" homepage-container flex gap-5 flex-col bg-gradient-to-br from-[#F7EDE6] via-[#EADCF2] via-70% via-[#C7E8F4] to-[#D4F1E9]">
        <div className="birthbar top">
            <BirthDetailsBar date="01/01/2000" time="12:00 PM" location="New York" onEdit={() => {}} />
        </div>
        <div className="category ">
          <CategorySlider3D onCategoryChange={onCategorySelect} selectedCategory={selectedCategory} />
        </div>
        <div className="astrology-cards">
    <div className="flex section-header items-center gap-2 mb-3 px-4">
    <h1 className="shrink-0 text-gray-500 whitespace-nowrap font-medium text-xs tracking-wider">
      CHAT WITH AI ASTROLOGERS
    </h1>
    <hr className="border-gray-500 flex-grow" />
  </div>
      <div className="cards-container flex gap-4 overflow-x-auto px-4 py-2">
     <AstrologerList  onChat={onChat}  category={selectedCategory} />
        </div>

        </div>

        
    </div>
  )
}

export default HomePage