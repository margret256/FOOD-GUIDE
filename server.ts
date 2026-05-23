import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Helper to determine if we have a valid key
const hasValidAPIKey = (): boolean => {
  const key = process.env.GEMINI_API_KEY;
  return !!key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "";
};

// Lazy initialization function for safety
let aiClient: GoogleGenAI | null = null;
const getAIClient = (): GoogleGenAI => {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured. Please set it up in the Secrets menu.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
};

// API: Personalized Food Recommendations
app.post("/api/food/recommend", async (req, res) => {
  const { fatigueLevel, preference, selectedIngredients = [], dietary = "none" } = req.body;

  // Let's create a healthy backup in case Gemini key is missing or fails
  const localFallbackResponses = () => {
    // Generate a response based on preferences or ingredients
    const selectedText = selectedIngredients.length > 0 
      ? `using ${selectedIngredients.join(", ")}` 
      : "with simple pantry items";

    const headline = fatigueLevel === "barely-awake" 
      ? `Shhh, let's keep it simple. Here are zero-effort ways to replenish your body right now.`
      : fatigueLevel === "dragging"
      ? `A little boost is on its way. Let's make a quick, cozy bowl of comfort.`
      : `Let's recharge your battery. Here are some quick recipes to build up sustained energy.`;

    const meals = [
      {
        title: "The Ultimate Warm Comfort Scramble",
        description: `A warm, soothing breakfast-for-dinner dish that comes together instantly ${selectedText}.`,
        ingredientsNeeded: ["Eggs", "Bread", "Butter", ...selectedIngredients].slice(0, 4),
        easySteps: [
          "Crack eggs into a mug, beat, and microwave for 90 seconds (stirring halfway).",
          "Toast bread and spread a little butter or healthy fats.",
          "Assemble and eat immediately while warm."
        ],
        energyFactor: "Rich in protein and Omega-3 fats to lift foggy mental exhaustion.",
        macronutrients: {
          protein: 14,
          fats: 11,
          carbs: 24,
          calories: 250
        }
      },
      {
        title: "Lazy Sustained Energy Snack Plate",
        description: `No stove required, no heavy pots to clean. Simple snack-style grazing plate.`,
        ingredientsNeeded: ["Cheese", "Crackers", "Bananas", "Apples", "Nuts / Seeds"].slice(0, 4),
        easySteps: [
          "Lay crackers, sliced cheese, and nuts on a plate.",
          "Slice fruit on the side.",
          "Graze slowly to avoid a sudden insulin spike."
        ],
        energyFactor: "Perfect balance of healthy fats, clean complex fibers, and minerals to soothe active physical fatigue.",
        macronutrients: {
          protein: 9,
          fats: 14,
          carbs: 32,
          calories: 280
        }
      }
    ];

    return {
      headline,
      comfortRating: 95,
      prepTimeRequired: "3-5 minutes",
      nutritionalInsight: "When we are fatigued, our brain craves high-calorie junk foods, but healthy fats (nuts, eggs) and complex fibers (oats, whole wheat) are what truly restore physical ATP stores without a crashing aftermath.",
      recommendedMeals: meals
    };
  };

  if (!hasValidAPIKey()) {
    console.warn("Using local recipe helper fallback. GEMINI_API_KEY is not configured.");
    return res.json({
      ...localFallbackResponses(),
      isFallback: true
    });
  }

  try {
    const ai = getAIClient();

    const ingredientsString = selectedIngredients.length > 0 
      ? `The user has these ingredients on hand: ${selectedIngredients.join(", ")}. Build the recipes using elements of this list primarily, plus extremely basic pantry additions (like salt, water, butter, cheese, milk).`
      : "The user has generic simple pantry items. Focus on classic, ultra-accessible items.";

    const prompt = `Adapt food suggestions for someone who is exhausted.
      Fatigue Level: ${fatigueLevel} (${
        fatigueLevel === "barely-awake" ? "Zombie/barely-awake, needs <= 3 minutes, absolutely minimal steps, zero heavy thinking, preferably no stove" : 
        fatigueLevel === "dragging" ? "Dragging/exhausted, can do basic microwave or single-pot, <= 7 minutes" : 
        "Low Battery/slow, can handle basic frying pan or assembly, <= 12 minutes"
      })
      Taste Preference: ${preference} (comfort, revitalizing, sweet-salty, or any)
      Dietary Restrictions: ${dietary}
      
      ${ingredientsString}
      
      Suggest exactly 2 highly customized, super simple recipes. Focus excessively on low-effort, low-stress, zero-cognitive-load, comforting foods.
      Explain the exact nutritional science of why these foods help them beat fatigue in an easy-to-digest, reassuring human sentence.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a warm, gentle culinary nutritionist who cares deeply about making eating effortless and comforting for tired, low-energy souls. You always focus on warm, soft, easily digestable food that heals fatigue and avoids sugar spikes/crashes.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING, description: "A highly affectionate, gentle, comforting title or greeting for the tired user." },
            comfortRating: { type: Type.INTEGER, description: "Rating of the coziness/comfort of these meals from 1 to 100" },
            prepTimeRequired: { type: Type.STRING, description: "E.g., 3 mins, 5 mins, 10 mins" },
            nutritionalInsight: { type: Type.STRING, description: "Warm, easy-to-read explanation of why this combo heals fatigue and restores raw energy." },
            recommendedMeals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Comforting name of the dish." },
                  description: { type: Type.STRING, description: "Brief overview of what makes this cozy and easy." },
                  ingredientsNeeded: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific easy ingredients needed." },
                  easySteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Super simple, short steps." },
                  energyFactor: { type: Type.STRING, description: "The fatigue-fighting secret in this meal." },
                  macronutrients: {
                    type: Type.OBJECT,
                    description: "Estimated carbohydrate, protein, fats, and calories counts.",
                    properties: {
                      protein: { type: Type.INTEGER, description: "Estimated grams of protein." },
                      fats: { type: Type.INTEGER, description: "Estimated grams of fats." },
                      carbs: { type: Type.INTEGER, description: "Estimated grams of carbohydrates." },
                      calories: { type: Type.INTEGER, description: "Total calories." }
                    },
                    required: ["protein", "fats", "carbs", "calories"]
                  }
                },
                required: ["title", "description", "ingredientsNeeded", "easySteps", "energyFactor", "macronutrients"]
              }
            }
          },
          required: ["headline", "comfortRating", "prepTimeRequired", "nutritionalInsight", "recommendedMeals"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json({
      ...parsedData,
      isFallback: false
    });
  } catch (error: any) {
    console.error("Gemini API Error in recommend endpoint:", error);
    return res.json({
      ...localFallbackResponses(),
      isFallback: true,
      errorMsg: error.message
    });
  }
});

// API: Cozy Culinary Coach Conversation Chat
app.post("/api/food/coach", async (req, res) => {
  const { message, chatHistory = [] } = req.body;

  if (!hasValidAPIKey()) {
    // Elegant warm local simulation of the Cozy Culinary Coach
    const localResponses = [
      "I hear you, sweetheart. When you're this tired, even deciding what to chew is a chore. Take a deep breath. Do you have any eggs, bread, or oats? Or maybe some simple crackers? Let's find something that requires almost zero washing up.",
      "Mmm, warm food is like a soft hug for your tummy right now. If boiling water sounds like a mountain, let's just make a little munching plate of cheese, crackers, and fruit. No stove, no risk, pure recharge.",
      "Oh, I completely understand that heavy feeling. Go drink a tall glass of cool water first—sometimes dehydration masks itself as deeper fatigue. Once you've had a sip, let's assemble something soft and warm, like a quick microwave quesadilla or warm oats.",
      "Take it easy on yourself today, friend. Food doesn't have to be a masterclass to nourish you. Just a slice of peanut butter toast or a simple Greek yogurt with a drizzle of honey will do. Tell me what's within arms reach!"
    ];
    const ranChoice = localResponses[Math.floor(Math.random() * localResponses.length)];
    return res.json({
      reply: ranChoice,
      isFallback: true
    });
  }

  try {
    const ai = getAIClient();

    // Map history to official structures or pass simple chat context
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: "You are a warm, sweet, companionable Cozy Food Guide and Culinary Coach. Your name is 'Nonna' or simply 'your Caring Cozy Buddy'. Your person is extremely tired, exhausted, and hungry. Speak in a gentle, highly soothing, empathetic voice. Avoid long essays. Keep paragraphs short (1-2 sentences), highly comforting, and filled with easy-to-execute food ideas (like spreading butter on toast, grabbing a banana, eating a yogurt). Suggest hydration first, Warn against heavy greasy burgers that trigger insulin crashes. Always validate how hard it is to think when exhausted."
      }
    });

    // Send the current message to the chat
    const response = await chat.sendMessage({ message });
    return res.json({
      reply: response.text || "I am right here with you. Take a soft breath. Let's find some easy, warm fuel.",
      isFallback: false
    });
  } catch (error: any) {
    console.error("Gemini API Error in coach endpoint:", error);
    return res.json({
      reply: "Oh dear, my sweet connection is a bit slow, but I'm still right here with you! Take a slow breath. If cooking feels impossible, let's just grab a comforting spoonful of peanut butter or a piece of soft cheese. You are in safe hands, lay down for a moment.",
      isFallback: true,
      errorMsg: error.message
    });
  }
});

// Configure Vite or Static Assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite Development Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving Production Static Assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Dev Server fully running on http://localhost:${PORT}`);
  });
}

startServer();
