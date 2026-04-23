const Anthropic = require("@anthropic-ai/sdk");
const OpenAI = require("openai");
const Groq = require("groq-sdk");
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function callLLM({ provider, apiKey, systemPrompt, userMessage }) {
  switch (provider) {
    case "anthropic": {
      const client = new Anthropic({ apiKey });
      const res = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 500,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
      });
      return res.content[0].text;
    }

    case "openai": {
      const client = new OpenAI({ apiKey });
      const res = await client.chat.completions.create({
        model: "gpt-4o-mini",
        max_tokens: 500,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
      });
      return res.choices[0].message.content;
    }

    case "groq": {
      const client = new Groq({ apiKey });
      const res = await client.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        max_tokens: 500,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
      });
      return res.choices[0].message.content;
    }

    case "gemini": {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        systemInstruction: systemPrompt,
      });
      const res = await model.generateContent(userMessage);
      return res.response.text();
    }

    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

module.exports = { callLLM };
