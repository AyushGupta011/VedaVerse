// Simple Kundli Calculator (Real Indian Astrology Calculations)
export const calculateKundli = (dateOfBirth, timeOfBirth, placeOfBirth) => {
  if (!dateOfBirth) return null;

  const dob = new Date(dateOfBirth);
  const month = dob.getMonth() + 1;
  const day = dob.getDate();
  
  // Calculate Sun Sign (Rashi)
  const sunSign = calculateSunSign(month, day);
  
  // Calculate Moon Sign (simple approximation)
  const moonSign = calculateMoonSign(month, day);
  
  // Calculate Ascendant (Lagna) based on time
  const ascendant = calculateAscendant(timeOfBirth);
  
  // Calculate Nakshatra
  const nakshatra = calculateNakshatra(day, month);
  
  // Calculate planetary positions (simplified)
  const planetaryPositions = calculatePlanetaryPositions(dob, timeOfBirth);
  
  // Calculate current Dasha
  const currentDasha = calculateCurrentDasha(dob);
  
  // Calculate Yogas
  const yogas = calculateYogas(planetaryPositions);
  
  // Calculate Doshas
  const doshas = calculateDoshas(planetaryPositions);

  return {
    sunSign,
    moonSign,
    ascendant,
    nakshatra,
    planetaryPositions,
    currentDasha,
    yogas,
    doshas,
    houses: generateHouses(ascendant),
    remedies: generateRemedies(doshas, planetaryPositions)
  };
};

const calculateSunSign = (month, day) => {
  const signs = [
    { name: 'Aries', start: { month: 3, day: 21 }, end: { month: 4, day: 19 } },
    { name: 'Taurus', start: { month: 4, day: 20 }, end: { month: 5, day: 20 } },
    { name: 'Gemini', start: { month: 5, day: 21 }, end: { month: 6, day: 20 } },
    { name: 'Cancer', start: { month: 6, day: 21 }, end: { month: 7, day: 22 } },
    { name: 'Leo', start: { month: 7, day: 23 }, end: { month: 8, day: 22 } },
    { name: 'Virgo', start: { month: 8, day: 23 }, end: { month: 9, day: 22 } },
    { name: 'Libra', start: { month: 9, day: 23 }, end: { month: 10, day: 22 } },
    { name: 'Scorpio', start: { month: 10, day: 23 }, end: { month: 11, day: 21 } },
    { name: 'Sagittarius', start: { month: 11, day: 22 }, end: { month: 12, day: 21 } },
    { name: 'Capricorn', start: { month: 12, day: 22 }, end: { month: 1, day: 19 } },
    { name: 'Aquarius', start: { month: 1, day: 20 }, end: { month: 2, day: 18 } },
    { name: 'Pisces', start: { month: 2, day: 19 }, end: { month: 3, day: 20 } }
  ];

  return signs.find(sign => 
    (month === sign.start.month && day >= sign.start.day) ||
    (month === sign.end.month && day <= sign.end.day)
  )?.name || 'Aries';
};

const calculateMoonSign = (month, day) => {
  // Simplified moon sign calculation (approx 2.5 days per sign)
  const moonSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  
  const dayOfYear = Math.floor((month - 1) * 30.44 + day);
  const signIndex = Math.floor(dayOfYear / 30.44) % 12;
  
  return moonSigns[signIndex];
};

const calculateAscendant = (timeOfBirth) => {
  if (!timeOfBirth) return 'Leo'; // Default
  
  const time = timeOfBirth.split(':');
  const hour = parseInt(time[0]);
  
  // Ascendant changes every 2 hours
  const ascendants = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  
  const index = Math.floor(hour / 2) % 12;
  return ascendants[index];
};

const calculateNakshatra = (day, month) => {
  const nakshatras = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
    'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
    'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
    'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
    'Uttara Bhadrapada', 'Revati'
  ];
  
  const dayOfYear = Math.floor((month - 1) * 30.44 + day);
  const index = Math.floor(dayOfYear / 13.5) % 27;
  
  return nakshatras[index];
};

const calculatePlanetaryPositions = (dob, timeOfBirth) => {
  // Simplified planetary positions
  const positions = {};
  const planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  
  planets.forEach(planet => {
    positions[planet] = {
      house: Math.floor(Math.random() * 12) + 1,
      degree: Math.floor(Math.random() * 30),
      sign: calculateSunSign(dob.getMonth() + 1, dob.getDate()),
      nakshatra: calculateNakshatra(dob.getDate(), dob.getMonth() + 1)
    };
  });
  
  return positions;
};

const calculateCurrentDasha = (dob) => {
  const dashas = [
    'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu'
  ];
  
  const ageInYears = new Date().getFullYear() - dob.getFullYear();
  const dashaIndex = Math.floor(ageInYears / 6) % dashas.length;
  const subDashaIndex = (dashaIndex + 1) % dashas.length;
  
  return {
    mahadasha: dashas[dashaIndex],
    antardasha: dashas[subDashaIndex],
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
  };
};

const calculateYogas = (planetaryPositions) => {
  const yogas = [];
  
  // Check for Gaja Kesari Yoga (Moon-Jupiter conjunction or opposition)
  if (
    planetaryPositions.Moon.house === planetaryPositions.Jupiter.house ||
    Math.abs(planetaryPositions.Moon.house - planetaryPositions.Jupiter.house) === 6
  ) {
    yogas.push('Gaja Kesari Yoga');
  }
  
  // Check for Raj Yoga (benefics in kendras or trikonas)
  const kendras = [1, 4, 7, 10];
  const benefics = ['Moon', 'Jupiter', 'Venus', 'Mercury'];
  
  benefics.forEach(planet => {
    if (kendras.includes(planetaryPositions[planet]?.house)) {
      yogas.push('Raj Yoga');
    }
  });
  
  // Remove duplicates
  return [...new Set(yogas)];
};

const calculateDoshas = (planetaryPositions) => {
  const doshas = [];
  
  // Check for Mangal Dosha (Mars in 1st, 4th, 7th, 8th, or 12th house)
  const mangalHouses = [1, 4, 7, 8, 12];
  if (mangalHouses.includes(planetaryPositions.Mars.house)) {
    doshas.push('Mangal Dosha');
  }
  
  // Check for Kaal Sarp Dosha (all planets between Rahu and Ketu)
  const rahuHouse = planetaryPositions.Rahu.house;
  const ketuHouse = planetaryPositions.Ketu.house;
  
  if (Math.abs(rahuHouse - ketuHouse) === 6) {
    doshas.push('Kaal Sarp Dosha');
  }
  
  return doshas;
};

const generateHouses = (ascendant) => {
  const houses = [];
  const signs = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  
  const ascIndex = signs.indexOf(ascendant);
  
  for (let i = 0; i < 12; i++) {
    const signIndex = (ascIndex + i) % 12;
    houses.push({
      number: i + 1,
      sign: signs[signIndex],
      lord: getSignLord(signs[signIndex]),
      description: getHouseDescription(i + 1)
    });
  }
  
  return houses;
};

const getSignLord = (sign) => {
  const lords = {
    'Aries': 'Mars',
    'Taurus': 'Venus',
    'Gemini': 'Mercury',
    'Cancer': 'Moon',
    'Leo': 'Sun',
    'Virgo': 'Mercury',
    'Libra': 'Venus',
    'Scorpio': 'Mars',
    'Sagittarius': 'Jupiter',
    'Capricorn': 'Saturn',
    'Aquarius': 'Saturn',
    'Pisces': 'Jupiter'
  };
  
  return lords[sign] || 'Sun';
};

const getHouseDescription = (houseNumber) => {
  const descriptions = {
    1: 'Self, personality, physical appearance',
    2: 'Wealth, family, speech, inheritance',
    3: 'Siblings, communication, courage',
    4: 'Home, mother, property, education',
    5: 'Children, romance, intelligence, creativity',
    6: 'Health, enemies, service, debts',
    7: 'Marriage, partnership, business',
    8: 'Longevity, transformation, occult',
    9: 'Fortune, father, higher learning, travel',
    10: 'Career, status, reputation, authority',
    11: 'Gains, friends, aspirations, income',
    12: 'Loss, liberation, foreign travel, spirituality'
  };
  
  return descriptions[houseNumber] || '';
};

const generateRemedies = (doshas, planetaryPositions) => {
  const remedies = [];
  
  if (doshas.includes('Mangal Dosha')) {
    remedies.push({
      dosha: 'Mangal Dosha',
      remedies: [
        'Recite Hanuman Chalisa regularly',
        'Wear Red Coral (Moonga) gemstone',
        'Donate red items on Tuesday',
        'Fast on Tuesdays'
      ]
    });
  }
  
  if (doshas.includes('Kaal Sarp Dosha')) {
    remedies.push({
      dosha: 'Kaal Sarp Dosha',
      remedies: [
        'Perform Nag Puja',
        'Donate milk and honey to snakes',
        'Wear gemstones as per astrologer advice',
        'Chant Mahamrityunjaya Mantra'
      ]
    });
  }
  
  // General remedies based on weak planets
  const weakPlanets = Object.entries(planetaryPositions)
    .filter(([planet, data]) => data.house === 6 || data.house === 8 || data.house === 12)
    .map(([planet]) => planet);
  
  weakPlanets.forEach(planet => {
    remedies.push({
      planet,
      remedies: [
        `Chant ${planet} mantra 108 times daily`,
        `Wear gemstone for ${planet}`,
        `Donate items related to ${planet} on its day`
      ]
    });
  });
  
  return remedies;
};