import User from '../models/User.js';

// Calculate and get kundali for a user
export const getKundali = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user has birth details
    if (!user.dateOfBirth || !user.timeOfBirth || !user.placeOfBirth) {
      return res.status(400).json({ 
        message: 'Incomplete birth details. Please add dateOfBirth, timeOfBirth, and placeOfBirth.' 
      });
    }

    // Calculate Kundali data based on birth details
    const kundaliData = calculateKundali(
      user.dateOfBirth,
      user.timeOfBirth,
      user.placeOfBirth
    );

    return res.status(200).json({
      message: 'Kundali calculated successfully',
      kundaliData,
      userDetails: {
        name: user.name,
        dateOfBirth: user.dateOfBirth,
        timeOfBirth: user.timeOfBirth,
        placeOfBirth: user.placeOfBirth
      }
    });
  } catch (error) {
    console.error("Kundali calculation error:", error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Save or update kundali data for a user
export const saveKundaliData = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { dateOfBirth, timeOfBirth, placeOfBirth } = req.body;

    if (!dateOfBirth || !timeOfBirth || !placeOfBirth) {
      return res.status(400).json({ 
        message: 'Please provide dateOfBirth, timeOfBirth, and placeOfBirth.' 
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user with birth details
    user.dateOfBirth = new Date(dateOfBirth);
    user.timeOfBirth = timeOfBirth;
    user.placeOfBirth = placeOfBirth;

    await user.save();

    // Calculate Kundali data
    const kundaliData = calculateKundali(
      user.dateOfBirth,
      user.timeOfBirth,
      user.placeOfBirth
    );

    return res.status(200).json({
      message: 'Birth details and Kundali calculated successfully',
      kundaliData,
      userDetails: {
        name: user.name,
        dateOfBirth: user.dateOfBirth,
        timeOfBirth: user.timeOfBirth,
        placeOfBirth: user.placeOfBirth
      }
    });
  } catch (error) {
    console.error("Kundali save error:", error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Helper function to calculate Kundali
function calculateKundali(dateOfBirth, timeOfBirth, placeOfBirth) {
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
}

function calculateSunSign(month, day) {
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
}

function calculateMoonSign(month, day) {
  const moonSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];

  const dayOfYear = Math.floor((month - 1) * 30.44 + day);
  const signIndex = Math.floor(dayOfYear / 30.44) % 12;

  return moonSigns[signIndex];
}

function calculateAscendant(timeOfBirth) {
  if (!timeOfBirth) return 'Leo';

  const time = timeOfBirth.split(':');
  const hour = parseInt(time[0]);

  const ascendants = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];

  const index = Math.floor(hour / 2) % 12;
  return ascendants[index];
}

function calculateNakshatra(day, month) {
  const nakshatras = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
    'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
    'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
    'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
    'Uttara Bhadrapada', 'Revati'
  ];

  const dayOfYear = Math.floor((month - 1) * 30.44 + day);
  const nakshatraIndex = Math.floor(dayOfYear / 1.07) % 27;

  return nakshatras[nakshatraIndex];
}

function calculatePlanetaryPositions(dob, timeOfBirth) {
  // Simplified planetary positions based on date and time
  const planets = [
    { name: 'Sun', color: '#FFD700', size: 0.3, house: 1 },
    { name: 'Moon', color: '#C0C0C0', size: 0.25, house: 4 },
    { name: 'Mars', color: '#FF4500', size: 0.2, house: 3 },
    { name: 'Mercury', color: '#32CD32', size: 0.22, house: 2 },
    { name: 'Jupiter', color: '#FFA500', size: 0.35, house: 5 },
    { name: 'Venus', color: '#FF69B4', size: 0.28, house: 7 },
    { name: 'Saturn', color: '#708090', size: 0.3, house: 10 },
    { name: 'Rahu', color: '#8B0000', size: 0.18, house: 8 },
    { name: 'Ketu', color: '#2F4F4F', size: 0.18, house: 11 }
  ];

  // Add degree calculation (simplified)
  return planets.map(planet => ({
    ...planet,
    degree: Math.random() * 360,
    sign: calculateSunSign((new Date(dob).getMonth() + 1), new Date(dob).getDate())
  }));
}

function calculateCurrentDasha(dob) {
  // Simplified dasha calculation
  const dashas = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const daysDiff = Math.floor((Date.now() - new Date(dob).getTime()) / (1000 * 60 * 60 * 24));
  const dashaIndex = Math.floor((daysDiff / 365.25) / 6) % dashas.length;

  return {
    name: dashas[dashaIndex],
    startDate: new Date(dob.getTime() + dashaIndex * 6 * 365.25 * 24 * 60 * 60 * 1000),
    endDate: new Date(dob.getTime() + (dashaIndex + 1) * 6 * 365.25 * 24 * 60 * 60 * 1000),
    yearsRemaining: Math.floor(((dashaIndex + 1) * 6 * 365.25 * 24 * 60 * 60 * 1000 - (Date.now() - new Date(dob).getTime())) / (365.25 * 24 * 60 * 60 * 1000))
  };
}

function calculateYogas(planetaryPositions) {
  // Simplified yoga calculation
  const yogas = [
    { name: 'Gaj Kesari Yoga', description: 'Jupiter and Moon are in mutual kendras', strength: 'medium' },
    { name: 'Raj Yoga', description: 'Lords of kendras and konas are strong', strength: 'high' },
    { name: 'Vipreet Raj Yoga', description: 'Positive effects despite unfavorable placements', strength: 'medium' }
  ];

  return yogas;
}

function calculateDoshas(planetaryPositions) {
  // Simplified dosha calculation
  const doshas = [
    { name: 'Mangal Dosha', severity: 'high', remedies: ['Perform Mangal Puja', 'Chant Hanuman Chalisa'] },
    { name: 'Kaal Sarp Dosha', severity: 'medium', remedies: ['Nag Puja', 'Meditate on Ketu'] }
  ];

  return doshas;
}

function generateHouses(ascendant) {
  const ascendants = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const ascendantIndex = ascendants.indexOf(ascendant);

  const houses = [];
  for (let i = 0; i < 12; i++) {
    const houseSignIndex = (ascendantIndex + i) % 12;
    houses.push({
      number: i + 1,
      sign: ascendants[houseSignIndex],
      degree: Math.random() * 30
    });
  }

  return houses;
}

function generateRemedies(doshas, planetaryPositions) {
  const remedies = [];

  doshas.forEach(dosha => {
    remedies.push(...dosha.remedies);
  });

  return [
    ...remedies,
    'Meditate regularly',
    'Perform charity on auspicious days',
    'Wear recommended gemstones',
    'Perform puja on Mondays and Saturdays'
  ];
}
