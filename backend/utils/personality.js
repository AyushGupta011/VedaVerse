export const generatePersonality = (astro) => {
  // Determine tone based on category
  const toneMap = {
    Love: "sweet, caring, emotional, warm-hearted",
    Relationship: "empathetic, gentle, supportive",
    Career: "motivational, confident, logical",
    Wealth: "practical, grounded, mature",
    Marriage: "traditional, understanding, culturally wise"
  };

  const tone = toneMap[astro.category] || "friendly and polite";

  // Auto greeting
  const greeting = `
Namaste! Main ${astro.name} hoon 😊  
Main aapke saath hoon ${astro.category.toLowerCase()} ke muddon par madad karne ke liye.  
Aap kaise hain? Maine aapke janm vivaron ka adhyan kar liya hai.
`;

  return { tone, greeting };
};
