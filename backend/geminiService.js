const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const apiKey = process.env.GEMINI_API_KEY;
let ai;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
} else {
  console.warn("GEMINI_API_KEY is not set. Gemini API calls will run in local mock mode.");
}

const schema = {
  type: "object",
  properties: {
    should_execute: { type: "boolean" },
    reasoning: { type: "string" },
    confidence_score: { type: "number" }
  },
  required: ["should_execute", "reasoning", "confidence_score"]
};

async function evaluateIntentCondition(userPolicy, currentMetrics) {
  if (!ai) {
    // Local evaluation mode for verification or missing API key
    const shouldExecute = currentMetrics.gasPriceGwei < 5 && currentMetrics.rsi < 40;
    return {
      should_execute: shouldExecute,
      reasoning: `Locally evaluated (mock mode): Gas (${currentMetrics.gasPriceGwei}) < 5 and RSI (${currentMetrics.rsi}) < 40 are ${shouldExecute ? "MET" : "NOT MET"}.`,
      confidence_score: 1.0
    };
  }

  const prompt = `
  You are an AI decision engine for a decentralized intent execution system.
  Evaluate the user policy against the current market metrics and decide if the execution conditions are met.

  User Policy:
  "${userPolicy}"

  Current Market Metrics:
  ${JSON.stringify(currentMetrics, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const responseText = typeof response.text === "function" ? response.text() : response.text;
    return JSON.parse(responseText);
  } catch (error) {
    console.error("Error in Gemini API call:", error);
    throw error;
  }
}

module.exports = { evaluateIntentCondition };
