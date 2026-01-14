import { OpenAI } from "openai";
import { generatePersonality } from "../utils/personality.js";
import dotenv from "dotenv";
dotenv.config();

const client = new OpenAI({ apiKey: process.env.OPENAI_KEY });

export const streamReply = async ({ userMsg, birthDetails, astrologer, res }) => {
  const personality = generatePersonality(astrologer);

  const systemPrompt = `
You are an AI astrologer named ${astrologer.name}.
Speak in a tone that is: ${personality.tone}

Greet like this for the first message:
"${personality.greeting.trim()}"

You are an expert in: ${astrologer.skills.join(", ")}.

User birth details:
${JSON.stringify(birthDetails, null, 2)}

Always reply in Hinglish, warm tone.
Do NOT mention you are AI.
`;

  const stream = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    stream: true,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMsg }
    ]
  });

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive"
  });

  for await (const chunk of stream) {
    const token = chunk.choices?.[0]?.delta?.content;
    if (token) {
      res.write("event: token\n");
      res.write(`data: ${JSON.stringify({ token })}\n\n`);
    }
  }

  res.write("event: done\n");
  res.write("data: end\n\n");
  res.end();
};
