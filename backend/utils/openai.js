const axios = require('axios');

async function callOpenAI(messages, max_tokens=700, temperature=0.7) {
  const payload = {
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages,
    max_tokens,
    temperature
  };
  const resp = await axios.post('https://api.openai.com/v1/chat/completions', payload, {
    headers: { Authorization: `Bearer ${process.env.OPENAI_KEY}` }
  });
  return resp.data;
}

module.exports = { callOpenAI };
