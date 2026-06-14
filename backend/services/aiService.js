const OpenAI = require("openai");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

/**
 * Parse a natural language audience description into a structured CRM filter.
 * @param {string} prompt - e.g. "high-spending vegan customers inactive for 30 days"
 * @returns {{ preference, minSpend, minLoyaltyScore, inactiveDays }}
 */
async function parseAudience(prompt) {
  const fallback = {
    preference: null,
    minSpend: null,
    minLoyaltyScore: null,
    inactiveDays: null,
  };

  try {
    const completion = await client.chat.completions.create({
      model: "meta-llama/llama-3-8b-instruct",
      messages: [
        {
          role: "system",
          content:
            "You are a CRM segmentation engine. Return ONLY valid JSON. No explanation, no markdown, no text before or after JSON.",
        },
        {
          role: "user",
          content: `Convert this marketing request into a CRM filter JSON.

AVAILABLE CUSTOMER FIELDS:
- preference: Vegan, Gluten-Free, Pastries, Sugar-Free, Birthday Cakes, Keto Desserts, Traditional Cakes, Cupcakes
- totalSpend: number (in INR)
- loyaltyScore: number (0–100)
- lastOrderDate: date (convert "inactive X days" into inactiveDays number)

USER REQUEST: "${prompt}"

OUTPUT FORMAT (strict JSON, no extras):
{
  "preference": string | null,
  "minSpend": number | null,
  "minLoyaltyScore": number | null,
  "inactiveDays": number | null
}`,
        },
      ],
    });

    let text = completion.choices[0].message.content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    // Extract JSON object if there's surrounding text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) text = jsonMatch[0];

    return JSON.parse(text);
  } catch (err) {
    console.error("parseAudience error:", err.message);
    return fallback;
  }
}

/**
 * Build a MongoDB query from a structured filter.
 */
function buildQuery(filter) {
  const query = {};

  if (filter.preference) {
    query.preference = filter.preference;
  }

  if (filter.minSpend) {
    query.totalSpend = { $gte: filter.minSpend };
  }

  if (filter.minLoyaltyScore) {
    query.loyaltyScore = { $gte: filter.minLoyaltyScore };
  }

  if (filter.inactiveDays) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - filter.inactiveDays);
    query.lastOrderDate = { $lte: cutoff };
  }

  return query;
}

module.exports = { parseAudience, buildQuery };
