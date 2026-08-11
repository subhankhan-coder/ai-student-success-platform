const OpenAI = require('openai');

const hasKey = !!process.env.OPENAI_API_KEY;
const client = hasKey ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

/**
 * Calls OpenAI chat completions when a key is configured; otherwise returns a
 * deterministic, clearly-labeled mock response so every AI feature keeps working
 * out of the box in local development / demos without requiring a paid API key.
 */
const complete = async ({ system, prompt, mockFallback }) => {
  if (!client) {
    return { text: mockFallback(), source: 'mock' };
  }

  try {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      temperature: 0.6,
    });
    return { text: response.choices[0].message.content, source: 'openai' };
  } catch (err) {
    console.error('[aiService] OpenAI call failed, falling back to mock:', err.message);
    return { text: mockFallback(), source: 'mock' };
  }
};

module.exports = { complete, hasKey };
