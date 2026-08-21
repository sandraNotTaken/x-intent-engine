const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is not set in backend/.env!");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const schema = {
  type: "object",
  properties: {
    should_execute: { type: "boolean" },
    reasoning: { type: "string" },
    confidence_score: { type: "number" }
  },
  required: ["should_execute", "reasoning", "confidence_score"]
};

async function test() {
  console.log("Testing with gemini-3.6-flash...");
  try {
    const res = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: "Hello, evaluate if 5 is greater than 3.",
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    console.log("Success with gemini-3.6-flash!");
    console.log(res.text);
  } catch (err) {
    console.error("Failed with gemini-3.6-flash:", err.message || err);
  }

  console.log("\nTesting with gemini-2.5-flash...");
  try {
    const res = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Hello, evaluate if 5 is greater than 3.",
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    console.log("Success with gemini-2.5-flash!");
    console.log(res.text);
  } catch (err) {
    console.error("Failed with gemini-2.5-flash:", err.message || err);
  }
}

test();
