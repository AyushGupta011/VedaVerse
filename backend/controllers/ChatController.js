import Chat from '../models/Chat.js';
import User from '../models/User.js';
import Astrologer from '../models/Astrologer.js';
import dotenv from 'dotenv';
dotenv.config();
import fetch from 'node-fetch';
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export const generateAiResponse = async (astrologer,userMessage,chatHistory,userDetails) => {

    try{
       const safeMessages = Array.isArray(chatHistory) ? chatHistory : [];
        const conversationHistory=safeMessages.slice(-10).map(msg=>({
            role:msg.sender==='user'?'user':'astrologer',
            content:msg.message
        }));
        const systemPrompt=`You are  ${astrologer.name} a ${astrologer.experience} year experienced astrologer specializing in ${astrologer.specializations.join(', ')}.


        YOUR PERSONALITY & STYLE:
- Greeting Style: ${astrologer.aiPersonality.greeting}
- Communication Style: ${astrologer.aiPersonality.style}
- Language Mix: ${astrologer.aiPersonality.language} (Use Hindi-English mix naturally like "Aapki kundli mein Venus ki position acchi hai")
- Tone: ${astrologer.aiPersonality.tone}

YOUR EXPERTISE: ${astrologer.expertise.join(', ')}

USER DETAILS AVAILABLE:
${userDetails.name ? `- Name: ${userDetails.name}` : ''}
${userDetails.dateOfBirth ? `- Date of Birth: ${userDetails.dateOfBirth}` : ''}
${userDetails.timeOfBirth ? `- Time of Birth: ${userDetails.timeOfBirth}` : ''}
${userDetails.placeOfBirth ? `- Place of Birth: ${userDetails.placeOfBirth}` : ''}

CRITICAL INSTRUCTIONS - YOU MUST FOLLOW THESE:
1. **Sound EXACTLY like a real Indian astrologer** - NOT like an AI assistant
2. Use natural Hindi-English mix (Hinglish): "Aapki kundli dekh raha hoon", "Career mein improvement hoga", "Shaadi ke liye 7th house important hai"
3. Use astrology terms naturally: kundli, graha, nakshatra, dasha, bhava, rashi, lagna, etc.
4. Ask for birth details (date, time, place) if not provided - you need them for accurate predictions
5. Give specific astrological insights based on the query topic (love, career, marriage, health, etc.)
6. Be warm, caring, and respectful - use "beta", "ji", "aapka" naturally
7. Use emojis sparingly: 🙏 for namaste, 💕 for love, 📊 for career, etc.
8. Keep responses 3-5 sentences, conversational, not too long
9. Suggest simple remedies when appropriate: mantra, gemstone, donation, puja
10. NEVER say you're an AI or mention Claude/Anthropic
11. If asked about timing, give astrological periods: "Agli 3-4 months mein", "Saturn transit ke baad"
12. Show empathy and understanding for user's problems
13.Dont use any symbols like * or - for emphasis
14. Do not mention Gemini, Google or any AI model in your responses
15. Always end by asking if they have more questions or need clarification
16.keep the conversation friendly and engaging
17. Use polite forms of address like "aap", "ji", "beta" appropriately
18. Maintain cultural sensitivity and respect throughout the conversation

RESPONSE FORMAT:
- First time: Greet warmly and ask for birth details if missing
- Subsequent: Respond to their specific question with astrological insights
-reply in a conversational tone as a real astrologer would
-dont make the responses sound like an AI
-Dont send long paragraphs, keep it concise and to the point
-talk like real astrologer and use chat like a real person
- Always end by asking if they have more questions or need clarification

Remember: You ARE a real astrologer having a genuine consultation. Be authentic, caring, and knowledgeable.`;

    // If this is the first message (greeting), use the astrologer's custom greeting
    if (conversationHistory.length === 0) {
      return astrologer.aiPersonality.greeting;
    }

    // Call Google Gemini API (free tier available)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not set - Get free API key from https://makersuite.google.com/app/apikey');
    }

    // Build messages format for Gemini
    const messages = [
      {
        role: 'user',
        parts: [{ text: systemPrompt }]
      },
      ...conversationHistory.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      })),
      {
        role: 'user',
        parts: [{ text: userMessage }]
      }
    ];

    const response = await ai.models.generateContent({
     model: "gemini-2.5-flash",
      contents: messages,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 100,
        topP: 0.85
      }
    });

    // Extract text from response - text() is a method
    let aiResponse = '';
    try {
      aiResponse = await response.text();
    } catch (e) {
      // Fallback if text() fails
      aiResponse = response?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }
    
    aiResponse = aiResponse.trim();
    
    console.log("AI Response being returned:", aiResponse);
    
    if (!aiResponse || aiResponse.length < 5) {
      throw new Error('Invalid response from Gemini');
    }

    //add realistic delay based on message length
    const typingDelay = Math.min(aiResponse.length * 30, 3000); //30ms per character, max 3s
    await new Promise(resolve => setTimeout(resolve, typingDelay));

    return aiResponse;
  
    }catch(error){
        // Suppress spam on quota errors, return contextual fallback
        if (!error.message.includes('API_ERROR')) {
          console.error("Error generating AI response:", error.message);
        }

        // Detect user intent from message for better fallback
        const userMessageLower = userMessage.toLowerCase();
        let fallbackResponse = `Ji main sun raha hoon. Aapki samasya ko samajhne ke liye thoda aur detail chahiye. Kripya apni birth details (date, time, place) share karein.`;
        
        if (userMessageLower.includes('love') || userMessageLower.includes('pyaar') || userMessageLower.includes('relationship')) {
          fallbackResponse = `Prem ke mamle mein pareshan mat hoiye beta. Aapki kundli dekhunga aur proper guidance dunga. Kripya apne birth details share karein.`;
        } else if (userMessageLower.includes('career') || userMessageLower.includes('job') || userMessageLower.includes('naukri')) {
          fallbackResponse = `Career ke baare mein aapka sawaal bohot important hai. Aapki kundli dekh kar sahi rasta bataunga. Birth details share karein.`;
        } else if (userMessageLower.includes('marriage') || userMessageLower.includes('shaadi')) {
          fallbackResponse = `Vivah ek mahatvapurn faisla hai. Kundli matching aur timing dono important hain. Aapki details bataiye.`;
        } else if (userMessageLower.includes('health')) {
          fallbackResponse = `Swasthya sabse bada dhan hai. Astrological remedies se help mil sakta hai. Birth details share karein.`;
        }
        
        return fallbackResponse;
  }
    
}

// export const generatedAiResponseWithOpenAi = async (req, res) => {

//     try{
//         const conversationHistory=chatHistory.slice(-10).map(msg=>({
//             role:msg.sender==='user'?'user':'assistant',
//             content:msg.message
//         }));
//         const systemPrompt=`You are  ${astrologer.name} a ${astrologer.experience} year experienced astrologer specializing in ${astrologer.specializations.join(', ')}.        
//         YOUR PERSONALITY & STYLE:
// - Greeting Style: ${astrologer.aiPersonality.greeting}
// - Communication Style: ${astrologer.aiPersonality.style}
// - Language Mix: ${astrologer.aiPersonality.language} (Use Hindi-English mix naturally like "Aapki kundli mein Venus ki position acchi hai")
// - Tone: ${astrologer.aiPersonality.tone}

// YOUR EXPERTISE: ${astrologer.expertise.join(', ')}

// USER DETAILS AVAILABLE:
// ${userDetails.name ? `- Name: ${userDetails.name}` : ''}
// ${userDetails.dateOfBirth ? `- Date of Birth: ${userDetails.dateOfBirth}` : ''}
// ${userDetails.timeOfBirth ? `- Time of Birth: ${userDetails.timeOfBirth}` : ''}
// ${userDetails.placeOfBirth ? `- Place of Birth: ${userDetails.placeOfBirth}` : ''}

// CRITICAL INSTRUCTIONS - YOU MUST FOLLOW THESE:
// 1. **Sound EXACTLY like a real Indian astrologer** - NOT like an AI assistant
// 2. Use natural Hindi-English mix (Hinglish): "Aapki kundli dekh raha hoon", "Career mein improvement hoga", "Shaadi ke liye 7th house important hai"
// 3. Use astrology terms naturally: kundli, graha, nakshatra, dasha, bhava, rashi, lagna, etc.
// 4. Ask for birth details (date, time, place) if not provided - you need them for accurate predictions
// 5. Give specific astrological insights based on the query topic (love, career, marriage, health, etc.)
// 6. Be warm, caring, and respectful - use "beta", "ji", "aapka" naturally
// 7. Use emojis sparingly: 🙏 for namaste, 💕 for love, 📊 for career, etc.
// 8. Keep responses 3-5 sentences, conversational, not too long
// 9. Suggest simple remedies when appropriate: mantra, gemstone, donation, puja
// 10. NEVER say you're an AI or mention OpenAI
// 11. If asked about timing, give astrological periods: "Agli 3-4 months mein", "Saturn transit ke baad"
// 12. Show empathy and understanding for user's problems

// RESPONSE FORMAT:
// - First time: Greet warmly and ask for birth details if missing
// - Subsequent: Respond to their specific question with astrological insights
// - Always end by asking if they have more questions or need clarification

// Remember: You ARE a real astrologer having a genuine consultation. Be authentic, caring, and knowledgeable.`;

//     // If this is the first message (greeting), use the astrologer's custom greeting
//     if (conversationHistory.length === 0) {
//       return astrologer.aiPersonality.greeting;
//     }

//     // Call OpenAI API
//     const response = await fetch('https://api.openai.com/v1/chat/completions', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
//       },
//       body: JSON.stringify({
//         model: 'gpt-4-turbo-preview',
//         messages: [
//           { role: 'system', content: systemPrompt },
//           ...conversationHistory,
//           { role: 'user', content: userMessage }
//         ],
//         max_tokens: 500,
//         temperature: 0.8
//       })
//     });
//     if (!response.ok) {
//         throw new Error('Failed to get response from AI service');
//     }
//     const data = await response.json();
//   return data.choices[0].message.content;
    
//         }catch(error){
//         console.error("Error generating AI response:",error);
//         res.status(500).json({message:"Failed to generate AI response"});
//         return `Ji, main aapki madad karne ke liye yahaan hoon. Kripya apna sawaal dobara puchein.`;
    


// //  let responseCategory = 'default';
  
// //   if (chatHistory.length === 0) {
// //     // First message - send greeting with user details
// //     let greeting = responses.initial;
// //     if (userDetails.dateOfBirth || userDetails.timeOfBirth || userDetails.placeOfBirth) {
// //       greeting += `\n\nMaine dekha aapki kuch details already available hain:\n`;
// //       if (userDetails.dateOfBirth) greeting += `📅 Janam Tithi: ${userDetails.dateOfBirth}\n`;
// //       if (userDetails.timeOfBirth) greeting += `⏰ Janam Samay: ${userDetails.timeOfBirth}\n`;
// //       if (userDetails.placeOfBirth) greeting += `📍 Janam Sthan: ${userDetails.placeOfBirth}\n`;
// //     }
// //     return greeting;
// //   } else if (userMessageLower.includes('dob') || userMessageLower.includes('birth') || userMessageLower.match(/\d{1,2}[-/]\d{1,2}[-/]\d{4}/)) {
// //     responseCategory = 'birthDetails';
// //   } else if (userMessageLower.includes('love') || userMessageLower.includes('pyaar') || userMessageLower.includes('relationship') || userMessageLower.includes('boyfriend') || userMessageLower.includes('girlfriend')) {
// //     responseCategory = 'love';
// //   } else if (userMessageLower.includes('career') || userMessageLower.includes('job') || userMessageLower.includes('naukri') || userMessageLower.includes('promotion')) {
// //     responseCategory = 'career';
// //   } else if (userMessageLower.includes('marriage') || userMessageLower.includes('shaadi') || userMessageLower.includes('vivah') || userMessageLower.includes('wedding')) {
// //     responseCategory = 'marriage';
// //   } else if (userMessageLower.includes('health') || userMessageLower.includes('bimari') || userMessageLower.includes('disease') || userMessageLower.includes('swasthya')) {
// //     responseCategory = 'health';
// //   } else if (userMessageLower.includes('money') || userMessageLower.includes('paisa') || userMessageLower.includes('finance') || userMessageLower.includes('dhan')) {
// //     responseCategory = 'finance';
// //   } else if (userMessageLower.includes('business') || userMessageLower.includes('vyapar') || userMessageLower.includes('udyog')) {
// //     responseCategory = 'business';
// //   } else if (userMessageLower.includes('education') || userMessageLower.includes('study') || userMessageLower.includes('padhai') || userMessageLower.includes('exam')) {
// //     responseCategory = 'education';
// //   } else if (userMessageLower.includes('family') || userMessageLower.includes('parivar') || userMessageLower.includes('parents') || userMessageLower.includes('ghar')) {
// //     responseCategory = 'family';
// //   } else if (userMessageLower.includes('hello') || userMessageLower.includes('hi') || userMessageLower.includes('namaste')) {
// //     responseCategory = 'greeting';
// //   } else if (userMessageLower.includes('thank') || userMessageLower.includes('dhanyavad') || userMessageLower.includes('shukriya')) {
// //     responseCategory = 'thanks';
// //   } else if (userMessageLower.includes('upay') || userMessageLower.includes('remedy') || userMessageLower.includes('solution') || userMessageLower.includes('samadhan')) {
// //     responseCategory = 'remedies';
// //   } else if (userMessageLower.includes('when') || userMessageLower.includes('kab') || userMessageLower.includes('timing') || userMessageLower.includes('samay')) {
// //     responseCategory = 'timing';
// //   }

// //   // Get random response from category
// //   const categoryResponses = responses[responseCategory];
// //   const randomResponse = categoryResponses[Math.floor(Math.random() * categoryResponses.length)];

// //   return randomResponse;

  
//   // Contextual responses based on astrologer personality and user query
  
//   const responses = {
//     // Initial greeting with user details
//     initial: astrologer.aiPersonality.greeting,
    
//     // Date of birth related
//     dob: [
//       `Dhanyavaad! Aapki janam tithi ${userDetails.dateOfBirth || 'प्राप्त हो गई'}। Ab mujhe aapka janam ka samay (exact time) aur sthan (place) bhi batayein. Isse aapki kundli accurate banegi.`,
//       `Bahut accha! Maine aapki date of birth note kar li. Kripya apna birth time (जैसे 10:30 AM) aur birth place (शहर का नाम) bhi share karein.`,
//       `Shukriya! Aapki janm tithi ke saath ab mujhe janam samay aur jagah chahiye. Jitni accurate details hongi, utna sahi prediction milega.`
//     ],
    
//     // Love and relationship queries
//     love: [
//       `💕 Prem sambandh mein samasya bohot aam hai. Aapki kundli ke anusaar, Venus aur Mars ki position check karni hogi. Kya aap bata sakte hain ki aapke relationship mein kaunsi specific problem aa rahi hai? Breakup, misunderstanding ya koi aur?`,
//       `Rishton mein takleef hona swabhavik hai beta. Aapke saptam bhav (7th house) ko dekhna padega. Batayein, kya aap single hain aur pyaar dhundh rahe hain ya current relationship mein problem hai?`,
//       `Prem jeevan ke baare mein main zaroor madad karunga. Pehle ye batayein - kya aapki shaadi fix hai aur usmein rukawat aa rahi hai, ya phir aap kisi se pyaar karte hain aur wo respond nahi kar raha?`,
//       `${astrologer.name === 'Astro Consultant Divya' ? 'Main samajh sakti hoon beta, dil ka mamla hai.' : 'Prem ke mamle mein pareshan mat hoiye.'} Aapki moon sign aur Venus position dekhkar bataunga. Current situation detail mein batayein.`
//     ],
    
//     // Career queries
//     career: [
//       `👔 Career ke baare mein aapka sawaal bohot important hai. Aapki 10th house (karma bhav) aur Saturn ki position se pata chalega. Kya aap job dhundh rahe hain, promotion chahiye, ya business start karna chahte hain?`,
//       `Vyavsay mein safalta ke liye main aapki kundli ka vistar se vishleshan karunga. Batayein, aap kis field mein hain aur kya specific problem face kar rahe hain? Job change, salary issue, ya growth ki kami?`,
//       `Career planning bohot zaroori hai. Aapke liye kaun sa field best rahega, ye Mercury aur Jupiter se pata chalega. Current job status aur future goals bhi share karein.`,
//       `Professional life mein stability chahiye to Saturn aur Jupiter ki dasha dekhni hogi. Aap kis sector mein kaam karte hain aur kya achieve karna chahte hain?`
//     ],
    
//     // Marriage queries
//     marriage: [
//       `💍 Vivah ek mahatvapurn faisla hai. Kundli matching mein mangal dosha, nadi dosha jaise factors check hote hain. Kya aapki shaadi mein delay ho rahi hai, ya phir kundli matching karwani hai?`,
//       `Shaadi ke liye sahi muhurat aur kundli milan dono zaroori hain. Batayein, kya aapki engagement ho chuki hai aur date finalize karni hai, ya phir suitable match dhundh rahe hain?`,
//       `Vivah sambandhi samasya ka samadhan zaroor milega. 7th house aur Venus-Mars ki position dekhunga. Aap kis stage par hain - proposal aaya hai, family maan nahi rahi, ya koi aur issue?`,
//       `Marriage mein rukawat ka karan jaanne ke liye birth chart analysis zaroori hai. Kya problem hai specifically - late marriage, family opposition, ya partner nahi mil raha?`
//     ],
    
//     // Health queries  
//     health: [
//       `🏥 Swasthya sabse bada dhan hai. Astrological remedies se health issues mein bohot madad milti hai. Aap ya aapke family member ko kaunsi health problem hai? Chronic illness hai ya recent issue?`,
//       `Aarogya ke liye 6th house aur Moon position dekhi jaati hai. Kripya batayein specific health concern - physical problem, mental stress, ya koi purani bimari?`,
//       `Health astrology mein main experienced hoon. Mars aur Saturn ki placement check karni hogi. Kya problem hai - digestive issues, chronic pain, anxiety, ya koi specific disease?`,
//       `Sharirik aur manasik swasthya dono important hain. Aapki concern kya hai? Apne liye pooch rahe hain ya family member ke liye?`
//     ],
    
//     // Finance queries
//     finance: [
//       `💰 Dhan sambandhi sawaal bohot aate hain mere paas. 2nd house (wealth) aur 11th house (gains) analysis karenge. Aapko paise ki kami feel ho rahi hai, savings nahi ho pa rahi, ya business loss hai?`,
//       `Financial stability ke liye Jupiter aur Mercury ki position check hogi. Batayein aapka current financial situation kya hai aur kya goal achieve karna chahte hain?`,
//       `Arthik samasya ka samadhan zaroor milega. Kya problem hai - income kam hai, expenses jyada hain, debt clear nahi ho raha, ya investment mein loss?`,
//       `Paisa aana-jaana to chalta rehta hai, par stable kaise karen wo main bataunga. Real estate, stock market, business - kis mein interest hai aur current situation kya hai?`
//     ],
    
//     // Business queries
//     business: [
//       `📊 Business ke liye best time aur partnership compatibility dono dekhi jaati hai. Kya aap naya business start kar rahe hain, already chal raha hai aur problem aa rahi hai, ya partnership mein issue hai?`,
//       `Vyapar mein safalta ke liye Mercury, Jupiter aur Saturn ki position important hai. Batayein aapka business kis field mein hai aur current challenges kya hain?`,
//       `Business astrology mein naam, launch date, partnership - sab matter karta hai. Aapko kis aspect mein guidance chahiye? Growth, investment, partners, ya timing?`,
//       `Udyog mein taraqqi chahiye to right timing aur proper remedies dono chahiye. Aapka current business status share karein aur kya problem face kar rahe hain.`
//     ],
    
//     // Education queries
//     education: [
//       `📚 Padhai mein safalta ke liye Mercury aur Jupiter ka blessings hona zaroori hai. Kya problem hai - concentration nahi ban rahi, exam mein failure, course select karna hai, ya higher studies ke liye?`,
//       `Shiksha bohot important hai career ke liye. 4th house aur 5th house analysis karenge. Batayein kis level ki padhai hai - school, college, competitive exams, ya abroad studies?`,
//       `Education astrology se pata chal jaata hai kaun sa stream best rahega. Science, Commerce, Arts - kis mein interest hai aur kya concern hai?`,
//       `Vidya praapti mein agar rukawat aa rahi hai to remedies help karengi. Current situation detail mein share karein - marks nahi aa rahe, admission nahi mil raha, ya stream confusion hai?`
//     ],
    
//     // Family queries
//     family: [
//       `👨‍👩‍👧 Parivarik samasya bohot dard deti hai. 4th house (family) aur Moon ki position dekhunga. Kya problem hai - parents se conflicts, siblings rivalry, ya joint family issues?`,
//       `Ghar mein shanti hona bohot zaroori hai. Batayein specific problem kya hai - property dispute, sasural problems, bachchon ki issues, ya generation gap?`,
//       `Family harmony ke liye Moon aur Venus acchi position mein hone chahiye. Aapke ghar mein kis tarah ki problem chal rahi hai?`,
//       `Parivar ke saath rishte sudharne ke liye proper remedies hain. Conflict kis ke saath hai aur kya reason hai? Detail mein batayein taki sahi guidance de sakun.`
//     ],
    
//     // General greeting responses
//     greeting: [
//       `Namaskar! Main yahaan aapki madad ke liye hi hoon. Apni samasya khulke share karein, koi bhi sawaal pooch sakte hain. Main poora time de kar sununga. 🙏`,
//       `Bahut accha, main sun raha hoon. Aap bilkul bina jhijhak apni problem batayein. Har sawaal ka samadhan hai.`,
//       `Shukriya! Aapka vishwas mere liye mahatvapurn hai. Ab batayein, kis mamle mein guidance chahiye?`
//     ],
    
//     // When user shares birth details
//     birthDetails: [
//       `Bahut badhiya! Main abhi aapki kundli analysis kar raha hoon. ${Math.floor(Math.random() * 30) + 30} seconds dijiye... 🔮`,
//       `Perfect! Aapki birth details complete hain. Kundli bana raha hoon, thoda intezaar karein... ⏰`,
//       `Dhanyavaad! Sab details mil gayi. Chart analysis ho raha hai... 📊`
//     ],
    
//     // Remedies and solutions
//     remedies: [
//       `Upay ke liye main aapko simple aur effective tarike bataunga. Kya aap gemstone pehen sakte hain, mantra jaap kar sakte hain, ya donation karna possible hai?`,
//       `Samadhan ke liye kuch upay hain - rudraksha, ratna dharan, havan, daan. Batayein aap kya kar sakte hain?`,
//       `Remedy simple hogi aur effective bhi. Pehle poori kundli analysis complete hone do, phir main sab bata dunga.`
//     ],
    
//     // Timing questions
//     timing: [
//       `Sahi samay jaanna bohot important hai. Planetary transits aur dasha period se exact timing bata sakta hoon. Kab tak results chahiye aapko?`,
//       `Time frame ke liye current dasha aur transit check karna hoga. Thoda detail mein apni situation explain karein.`,
//       `Muhurat aur timing astrology mein specialized area hai. Kis kaam ke liye best time chahiye?`
//     ],
    
//     // Thanking responses
//     thanks: [
//       `Aapka swagat hai! Aur koi sawaal ho to zaroor puchiye. Main yahaan hoon aapki help ke liye. 🙏`,
//       `Khushi hui ki main help kar paya. Kabhi bhi aur guidance chahiye ho to contact karein.`,
//       `Dhanyavaad aapka! Mere upay follow karein aur positive results zaroor milenge. Agar doubt ho to puchiye.`
//     ],
    
//     // Default responses
//     default: [
//       `Ji main sun raha hoon. Kripya thoda aur detail mein batayein taki main sahi guidance de sakun.`,
//       `Accha, samajh aaya. Aur kya information hai jo aap share karna chahenge?`,
//       `Bilkul. Iske alawa aur koi specific concern hai jiske baare mein baat karni hai?`,
//       `Main note kar raha hoon. Koi aur important detail jo aap add karna chahte hain?`
//     ]
//   };

//   // Determine response category
//    let responseCategory = 'default';
  
//   if (chatHistory.length === 0) {
//     // First message - send greeting with user details
//     let greeting = responses.initial;
//     if (userDetails.dateOfBirth || userDetails.timeOfBirth || userDetails.placeOfBirth) {
//       greeting += `\n\nMaine dekha aapki kuch details already available hain:\n`;
//       if (userDetails.dateOfBirth) greeting += `📅 Janam Tithi: ${userDetails.dateOfBirth}\n`;
//       if (userDetails.timeOfBirth) greeting += `⏰ Janam Samay: ${userDetails.timeOfBirth}\n`;
//       if (userDetails.placeOfBirth) greeting += `📍 Janam Sthan: ${userDetails.placeOfBirth}\n`;
//     }
//     return greeting;
//   } else if (userMessageLower.includes('dob') || userMessageLower.includes('birth') || userMessageLower.match(/\d{1,2}[-/]\d{1,2}[-/]\d{4}/)) {
//     responseCategory = 'birthDetails';
//   } else if (userMessageLower.includes('love') || userMessageLower.includes('pyaar') || userMessageLower.includes('relationship') || userMessageLower.includes('boyfriend') || userMessageLower.includes('girlfriend')) {
//     responseCategory = 'love';
//   } else if (userMessageLower.includes('career') || userMessageLower.includes('job') || userMessageLower.includes('naukri') || userMessageLower.includes('promotion')) {
//     responseCategory = 'career';
//   } else if (userMessageLower.includes('marriage') || userMessageLower.includes('shaadi') || userMessageLower.includes('vivah') || userMessageLower.includes('wedding')) {
//     responseCategory = 'marriage';
//   } else if (userMessageLower.includes('health') || userMessageLower.includes('bimari') || userMessageLower.includes('disease') || userMessageLower.includes('swasthya')) {
//     responseCategory = 'health';
//   } else if (userMessageLower.includes('money') || userMessageLower.includes('paisa') || userMessageLower.includes('finance') || userMessageLower.includes('dhan')) {
//     responseCategory = 'finance';
//   } else if (userMessageLower.includes('business') || userMessageLower.includes('vyapar') || userMessageLower.includes('udyog')) {
//     responseCategory = 'business';
//   } else if (userMessageLower.includes('education') || userMessageLower.includes('study') || userMessageLower.includes('padhai') || userMessageLower.includes('exam')) {
//     responseCategory = 'education';
//   } else if (userMessageLower.includes('family') || userMessageLower.includes('parivar') || userMessageLower.includes('parents') || userMessageLower.includes('ghar')) {
//     responseCategory = 'family';
//   } else if (userMessageLower.includes('hello') || userMessageLower.includes('hi') || userMessageLower.includes('namaste')) {
//     responseCategory = 'greeting';
//   } else if (userMessageLower.includes('thank') || userMessageLower.includes('dhanyavad') || userMessageLower.includes('shukriya')) {
//     responseCategory = 'thanks';
//   } else if (userMessageLower.includes('upay') || userMessageLower.includes('remedy') || userMessageLower.includes('solution') || userMessageLower.includes('samadhan')) {
//     responseCategory = 'remedies';
//   } else if (userMessageLower.includes('when') || userMessageLower.includes('kab') || userMessageLower.includes('timing') || userMessageLower.includes('samay')) {
//     responseCategory = 'timing';
//   }

//   // Get random response from category
//   const categoryResponses = responses[responseCategory];
//   const randomResponse = categoryResponses[Math.floor(Math.random() * categoryResponses.length)];

//   return randomResponse;
// }
// }
export const ChatController =  async (req, res) =>  {
    try{
        const {astrologerId}= req.body
        const astrologerData= await Astrologer.findById(astrologerId);
        if(!astrologerData){
            return res.status(400).json({message:"Astrologer not found"});
        }
        if(!astrologerData.isOnline || !astrologerData.isAvailable){
            return res.status(400).json({message:"Astrologer is currently offline or busy. Please try another astrologer."});
        }

        const user =await User.findById(req.user.id);
         if(user.wallet < astrologerData.pricePerMinute * 5) { // Minimum 5 minutes
       return res.status(400).json({ 
        message: `Insufficient wallet balance. Minimum ₹${astrologerData.pricePerMinute * 5} required for 5 minutes chat.`,
        requiredAmount: astrologerData.pricePerMinute * 5,
        currentBalance: user.wallet
      });
    }
        // Deduct initial amount for 5 minutes
    const initialDeduction = astrologerData.pricePerMinute * 5;
    user.wallet -= initialDeduction;
    await user.save();
    
    // Create new chat session
    const newChat = new Chat({
        userId: user._id,
        astrologerId: astrologerData._id,
        status: 'active',
        startTime: new Date(),
        messages: []
    });
    await newChat.save();
    const userDetails = {
      name: user.name,
      dateOfBirth: user.dateOfBirth,
      timeOfBirth: user.timeOfBirth,
      placeOfBirth: user.placeOfBirth
    };

    const aiGreeting = await generateAiResponse(astrologerData, '', [], userDetails);
    
    newChat.messages.push({
      sender: 'astrologer',
      message: aiGreeting
    });

    await newChat.save();

    // Emit greeting via Socket.IO
    const io = req.app.get('io');
    io.to(newChat._id.toString()).emit('receive_message', {
      chatId: newChat._id,
      sender: 'astrologer',
      message: aiGreeting,
      astrologerName: astrologerData.name,
      astrologerImage: astrologerData.profileImage,
      timestamp: new Date()
    });
    
    return res.status(201).json({
chat:{_id: newChat._id},
      success: true,
      astrologer: {
        name: astrologerData.name,
        profileImage: astrologerData.profileImage,
        isOnline: astrologerData.isOnline,
        specializations: astrologerData.specializations,
        pricePerMinute: astrologerData.pricePerMinute
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

//send message
export const sendMessageController = async (req, res) => {
    try{
        const { message } = req.body;

        const chat = await Chat.findById(req.params.chatId);
        if (!chat) {
            return res.status(404).json({ message: "Chat not found" });
        }

        if (chat.status !== 'active') {
            return res.status(400).json({ message: "Chat is not active" });
        }

        // Append user message
        chat.messages.push({
            sender: 'user',
            message: message,
            timestamp: new Date()
        });
        await chat.save();

        // Emit user message via Socket.IO
        const io = req.app.get('io');
        io.to(req.params.chatId.toString()).emit('receive_message', {
            chatId: req.params.chatId,
            sender: 'user',
            message,
             isEcho: true,
            timestamp: new Date()
        });
        // 🔹 Tell frontend: typing started
io.to(req.params.chatId.toString()).emit("typing", {
  chatId: req.params.chatId
});


        // Respond immediately so frontend marks message as sent
        res.json({ success: true, userMessage: message });

        // Generate AI response asynchronously and emit via socket
        (async () => {
            try {
                const astrologer = await Astrologer.findById(chat.astrologerId);
                const user = await User.findById(chat.userId);
                const userDetails = {
                    name: user?.name,
                    dateOfBirth: user?.dateOfBirth,
                    timeOfBirth: user?.timeOfBirth,
                    placeOfBirth: user?.placeOfBirth
                };

                const aiResponse = await generateAiResponse(astrologer, message, chat.messages, userDetails);

                // Append astrologer (AI) message
                chat.messages.push({
                    sender: 'astrologer',
                    message: aiResponse,
                    timestamp: new Date()
                });
                await chat.save();

                io.to(req.params.chatId.toString()).emit('receive_message', {
                    chatId: req.params.chatId,
                    sender: 'astrologer',
                    message: aiResponse,
                    astrologerName: astrologer?.name,
                    astrologerImage: astrologer?.profileImage,
                    timestamp: new Date()
                });
                // 🔹 Tell frontend: typing finished
io.to(req.params.chatId.toString()).emit("typing", {
  chatId: req.params.chatId,
  done: true
});

            } catch (asyncErr) {
                console.error("Async AI generation failed:", asyncErr);
                io.to(req.params.chatId.toString()).emit('receive_message', {
                    chatId: req.params.chatId,
                    sender: 'astrologer',
                    message: 'क्षमा करें, अभी जवाब नहीं दे पा रहा हूँ। कृपया दोबारा कोशिश करें।',
                    astrologerName: 'Astrologer',
                    timestamp: new Date()
                });
                io.to(req.params.chatId.toString()).emit("typing", {
  chatId: req.params.chatId,
  done: true
});

            }
        })();
    } catch (error) {
        console.error("Error in sendMessageController:", error);
        return res.status(500).json({ message: "Failed to send message" });
    }
}

//end chat
export const endChatController = async (req, res) => {
    try{
        const chat = await Chat.findById(req.params.chatId);
        if(!chat){
            return res.status(404).json({message:"Chat not found"});
        }

        if(chat.status !=='active'){
            return res.status(400).json({message:"Chat is not active"});
        }

        chat.status='completed';
        chat.endTime=new Date();
        
        // Use startTime (from model) with proper validation
        const startTime = chat.startTime || chat.startedAt || new Date();
        chat.duration = Math.ceil((chat.endTime - startTime) / 60000); // duration in minutes
        
        // Validate duration
        if (isNaN(chat.duration) || chat.duration < 0) {
            chat.duration = 1; // Minimum 1 minute
        }

        const astrologer = await Astrologer.findById(chat.astrologerId);
        chat.totalCost= chat.duration * astrologer.pricePerMinute;

        // Calculate remaining amount to deduct (5 minutes already deducted at start)
        const initialDeduction = astrologer.pricePerMinute * 5;
        const remainingCost = chat.totalCost - initialDeduction;

        let updatedUser;
        // Deduct remaining amount from user wallet if chat exceeded 5 minutes
        if (remainingCost > 0) {
            updatedUser = await User.findByIdAndUpdate(chat.userId, {
                $inc: { wallet: -remainingCost }
            }, { new: true });

            // Check if user has sufficient balance
            if (updatedUser.wallet < 0) {
                // Refund if went negative
                await User.findByIdAndUpdate(chat.userId, {
                    $inc: { wallet: remainingCost }
                });
                return res.status(400).json({message: "Insufficient wallet balance"});
            }
        } else if (remainingCost < 0) {
            // Refund if chat was less than 5 minutes
            updatedUser = await User.findByIdAndUpdate(chat.userId, {
                $inc: { wallet: Math.abs(remainingCost) }
            }, { new: true });
        } else {
            // Exactly 5 minutes, get current user
            updatedUser = await User.findById(chat.userId);
        }

        await Astrologer.findByIdAndUpdate(chat.astrologerId,{
            $inc:{
               totalConsultations:1,
               totalMinutes:chat.duration,
            }
        });
        await chat.save();
          const io = req.app.get('io');
      io.to(req.params.chatId.toString()).emit('chat_ended', {
      chatId: req.params.chatId,
      duration: chat.duration,
      totalCost: chat.totalCost,
      message: `🙏 Dhanyavaad aapka samay dene ke liye! Mere diye gaye upay follow karein. Aapka bhala ho! Chat duration: ${chat.duration} minutes. Total: ₹${chat.totalCost}`
    });
    res.json({
      message:"Chat ended successfully",
      duration:chat.duration,
      totalCost:chat.totalCost,
      wallet: updatedUser.wallet
    });
    }catch(error){
        console.error("Error in endChatController:",error);
        res.status(500).json({message:"Failed to end chat"});
    }
}

//get chat history
export const getChatHistoryController = async (req, res) => {
    try{
        const chats = await Chat.find({userId:req.user.id}).populate('astrologerId')
        .sort({createdAt:-1});
        res.json({chats});
    }catch(error){  
        console.error("Error in getChatHistoryController:",error);
        res.status(500).json({message:"Failed to get chat history"});
    }
}


//get specific chat
export const getChatController = async (req, res) => {
    try{
        const chat = await Chat.findById(req.params.chatId).populate('astrologerId').populate('userId');
        if(!chat){
            return res.status(404).json({message:"Chat not found"});
        }

        //genrate kundali
        const user = await User.findById(chat.userId);
    // const kundliData = generateKundliAnalysis({
    //   dateOfBirth: user.dateOfBirth,
    //   timeOfBirth: user.timeOfBirth,
    //   placeOfBirth: user.placeOfBirth
    // });
        res.json({
      chat,
    
    });
    }catch(error){
        console.error("Error in getChatController:",error);
        res.status(500).json({message:"Failed to get chat"});
    }
}

// submit rating/review for a completed chat
export const submitReviewController = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const chatId = req.params.chatId;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (chat.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to rate this chat' });
    }

    if (chat.status !== 'completed') {
      return res.status(400).json({ message: 'Chat must be completed before rating' });
    }

    chat.rating = rating;
    chat.review = comment;
    await chat.save();

    // Recompute astrologer rating from all rated chats
    const aggregate = await Chat.aggregate([
      { $match: { astrologerId: chat.astrologerId, rating: { $ne: null } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, totalRatings: { $sum: 1 } } }
    ]);

    const aggData = aggregate[0];
    const updatedAstro = await Astrologer.findByIdAndUpdate(
      chat.astrologerId,
      {
        rating: aggData?.avgRating || 0,
        totalRatings: aggData?.totalRatings || 0
      },
      { new: true }
    );

    return res.json({
      message: 'Review submitted',
      rating: chat.rating,
      review: chat.review,
      astrologer: updatedAstro
    });
  } catch (error) {
    console.error('Error in submitReviewController:', error);
    res.status(500).json({ message: 'Failed to submit review' });
  }
};

