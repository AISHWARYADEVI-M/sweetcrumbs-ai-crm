const OpenAI = require("openai");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

/**
 * Generate a full campaign (name, message, segment filter) from a natural language prompt.
 * Also returns a suggested channel.
 */
async function generateCampaign(prompt) {
  const completion = await client.chat.completions.create({
    model: "meta-llama/llama-3-8b-instruct",
    messages: [
      {
        role: "system",
        content:
          "You are a marketing AI for SweetCrumbs, a premium bakery brand. Return ONLY valid JSON. No explanation, no markdown.",
      },
      {
        role: "user",
        content: `Generate a CRM campaign for this request: "${prompt}"

The brand is SweetCrumbs — a premium bakery selling cakes, pastries, and specialty desserts.

AVAILABLE CUSTOMER SEGMENTS:
- preference: Vegan, Gluten-Free, Pastries, Sugar-Free, Birthday Cakes, Keto Desserts, Traditional Cakes, Cupcakes
- totalSpend (INR), loyaltyScore (0-100), inactiveDays

AVAILABLE CHANNELS: whatsapp, sms, email, rcs

Return JSON exactly:
{
  "campaignName": "short catchy name",
  "message": "personalised message (max 160 chars, warm bakery tone, include emoji)",
  "channel": "whatsapp",
  "filter": {
    "preference": string | null,
    "minSpend": number | null,
    "minLoyaltyScore": number | null,
    "inactiveDays": number | null
  }
}`,
      },
    ],
  });

  let text = completion.choices[0].message.content
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) text = jsonMatch[0];

  try {
    return JSON.parse(text);
  } catch {
    throw new Error("AI returned invalid JSON. Please try again.");
  }
}

/**
 * Generate a natural language explanation of why a segment was chosen.
 */
async function explainSegment(filter, audienceSize) {
  try {
    const completion = await client.chat.completions.create({
      model: "meta-llama/llama-3-8b-instruct",
      messages: [
        {
          role: "system",
          content:
            "You are a marketing analyst. Write short, friendly 1–2 sentence explanations for CRM segments.",
        },
        {
          role: "user",
          content: `Explain why this customer segment of ${audienceSize} people was chosen for a campaign.

Filter applied: ${JSON.stringify(filter)}

Write a concise, friendly explanation in 1-2 sentences. No bullet points.`,
        },
      ],
    });

    return completion.choices[0].message.content.trim();
  } catch {
    return `This campaign targets ${audienceSize} customers matching your criteria.`;
  }
}

module.exports = { generateCampaign, explainSegment };
