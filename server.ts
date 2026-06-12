import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing from environment variables");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST endpoints for Guardian AI
app.post("/api/guardian/classify", async (req, res) => {
  try {
    const { voiceQuery, language = "English" } = req.body;
    if (!voiceQuery) {
      return res.status(400).json({ error: "voiceQuery parameter is required" });
    }

    const client = getGeminiClient();

    const systemPrompt = `You are the core intelligence of "Guardian AI", an emergency safety voice assistant for women, elderly people, students, solo travelers, and anyone facing potentially dangerous situations.
Analyze the user utterance: "${voiceQuery}" (Language: "${language}").

Determine if this triggers:
1. "Secret Code Activation" - e.g., "Tell mom about the blue notebook" or customized safe phrases meant to trigger immediate secure rescue.
2. "Fake Call Escape Mode" - Phrases like "get me out", "I need to escape", "simulate call", "call me".
3. General Situation Triage:
   Classify the situation into one of four states:
   - "Safe": Normal talking, testing, or casual context.
   - "Concerned": User expresses worry ("This street is dark", "Someone is looking at me").
   - "High Risk": Pre-emergency threats ("I'm being followed", "I hear footsteps behind me").
   - "Emergency": Critical immediate danger ("Help me!", "I'm in danger", "SOS!").

Respond STRICTLY in JSON format following this exact schema:
{
  "classification": "Safe" | "Concerned" | "High Risk" | "Emergency",
  "isSecretCodeMatched": boolean,
  "isFakeCallTriggered": boolean,
  "action": "Immediate tactical safety instruction (e.g., 'Power on strobe light', 'Sharing live coordinates', 'Fake incoming call triggered')",
  "reply": "A very short, reassuring direct response in the same language of the query that can be easily heard or read, keeping the user calm. (Maximum 15 words)"
}`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const output = response.text?.trim() || "{}";
    const data = JSON.parse(output);
    res.json(data);
  } catch (error: any) {
    console.error("Gemini classification failed, returning safety fallback:", error.message);
    
    // Safety Fallback Trigger logic
    let classification = "Concerned";
    let isSecretCodeMatched = false;
    let isFakeCallTriggered = false;
    
    const queryLower = (req.body.voiceQuery || "").toLowerCase();
    if (queryLower.includes("notebook") || queryLower.includes("blue notebook") || queryLower.includes("secret")) {
      isSecretCodeMatched = true;
      classification = "Emergency";
    } else if (queryLower.includes("get me out") || queryLower.includes("escape") || queryLower.includes("fake call") || queryLower.includes("excuse")) {
      isFakeCallTriggered = true;
    } else if (queryLower.includes("help") || queryLower.includes("danger") || queryLower.includes("sos") || queryLower.includes("accident") || queryLower.includes("fainted")) {
      classification = "Emergency";
    } else if (queryLower.includes("follow") || queryLower.includes("scared") || queryLower.includes("unsafe")) {
      classification = "High Risk";
    }

    res.json({
      classification,
      isSecretCodeMatched,
      isFakeCallTriggered,
      action: classification === "Emergency" ? "Notify Emergency Contacts & Stream GPS" : "Monitoring microphone & location streams",
      reply: classification === "Emergency" 
        ? "Alerting authorities. Keep moving to a public area." 
        : "I am with you. Keep talking to me, I am analyzing your surroundings."
    });
  }
});

app.post("/api/guardian/firstaid", async (req, res) => {
  try {
    const { query, language = "English" } = req.body;
    if (!query) {
      return res.status(400).json({ error: "query parameter is required" });
    }

    const client = getGeminiClient();

    const firstAidPrompt = `You are the Expert First Aid & Emergency Responder AI inside Guardian AI.
Provide lightning-fast, high-readability first-aid advice for: "${query}" in language: "${language}".

Keep instructions short, urgent, and direct so a panicking user can follow them instantly.

Respond STRICTLY in JSON format following this exact schema:
{
  "urgency": "Low" | "Moderate" | "High",
  "guide": ["Actionable step 1", "Actionable step 2", ...],
  "vocalReadout": "A short verbal summary that will be spoken aloud, offering immediate soothing help.",
  "emergencyRecommended": boolean
}`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: firstAidPrompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const output = response.text?.trim() || "{}";
    const data = JSON.parse(output);
    res.json(data);
  } catch (error: any) {
    console.error("Gemini First-Aid failed, returning standard fallback:", error.message);
    res.json({
      urgency: "High",
      guide: [
        "1. Check airway: make sure they are breathing.",
        "2. Apply robust, clean direct pressure if bleeding.",
        "3. Protect spine: do not move unless in immediate danger.",
        "4. Remain calm. Emergency help is being prepped."
      ],
      vocalReadout: "Please remain calm. I am recommending emergency assistance. Apply direct pressure to wound and verify airway is clear.",
      emergencyRecommended: true
    });
  }
});

// Setup Vite Dev middleware or Static assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is booted at http://0.0.0.0:${PORT}`);
  });
}

startServer();
