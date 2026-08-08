import { GoogleGenAI } from "@google/genai";

const groqApiKey = import.meta.env.VITE_GROQ_API_KEY || "";
const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

/**
 * Call Groq API via direct fetch (OpenAI compatible endpoint)
 */
async function callGroqAPI(prompt) {
  if (!groqApiKey) return null;
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${groqApiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    throw new Error(`Groq API returned status ${res.status}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

/**
 * Call Gemini API via @google/genai SDK
 */
async function callGeminiAPI(prompt) {
  if (!geminiApiKey) return null;
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
  });
  return response.text || "";
}

/**
 * Helper to get completion from AI with Groq -> Gemini -> Mock fallback
 */
async function getAICompletion(prompt) {
  try {
    if (groqApiKey) {
      const text = await callGroqAPI(prompt);
      if (text) return text;
    }
  } catch (err) {
    console.warn("Groq API call failed, trying Gemini / fallback:", err.message);
  }

  try {
    if (geminiApiKey) {
      const text = await callGeminiAPI(prompt);
      if (text) return text;
    }
  } catch (err) {
    console.warn("Gemini API call failed, using fallback:", err.message);
  }

  return null; // Signals fallback should be used
}

/**
 * Generate Diet Plan
 */
export const generateDietPlan = async (profile) => {
  const goal = profile?.goal || "Weight Loss";
  const name = profile?.name || "Fitness Enthusiast";
  const allergies = profile?.allergies || "None";
  const height = profile?.height || 170;
  const weight = profile?.weight || 70;

  const prompt = `
You are an expert AI Nutritionist. Generate a custom structured daily diet plan for ${name}:
- Height: ${height}cm, Weight: ${weight}kg
- Goal: ${goal}
- Allergies/Restrictions: ${allergies}

Return ONLY a valid JSON object with NO markdown formatting:
{
  "title": "Custom ${goal} Diet Plan for ${name}",
  "totalCalories": 2100,
  "macros": { "protein": "140g", "carbs": "210g", "fats": "60g" },
  "meals": [
    { "name": "Breakfast", "food": "Oatmeal with berries and protein powder", "calories": 450, "protein": "30g" },
    { "name": "Lunch", "food": "Grilled chicken breast with quinoa & green salad", "calories": 650, "protein": "45g" },
    { "name": "Snack", "food": "Greek yogurt with almonds and a piece of fruit", "calories": 250, "protein": "18g" },
    { "name": "Dinner", "food": "Baked salmon with sweet potato and steamed broccoli", "calories": 750, "protein": "47g" }
  ],
  "tips": ["Hydrate with 3L of water daily", "Keep meal timing consistent", "Avoid processed sugars"]
}`;

  const responseText = await getAICompletion(prompt);

  if (responseText) {
    try {
      const cleanJson = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
      return JSON.parse(cleanJson);
    } catch (e) {
      console.warn("Failed to parse AI JSON response, using fallback:", e);
    }
  }

  // Smart Mock Fallback customized to user profile
  const isLoss = goal.toLowerCase().includes("loss");
  const calories = isLoss ? 1800 : 2500;
  return {
    title: `AI Diet Plan: ${goal} (${name})`,
    totalCalories: calories,
    macros: {
      protein: isLoss ? "150g" : "180g",
      carbs: isLoss ? "160g" : "280g",
      fats: "55g",
    },
    meals: [
      { name: "Breakfast", food: "Scrambled eggs, whole wheat toast, and avocado", calories: 450, protein: "28g" },
      { name: "Lunch", food: "Grilled chicken breast, brown rice, and mixed vegetables", calories: 600, protein: "45g" },
      { name: "Snack", food: "Whey protein shake with banana and peanut butter", calories: 300, protein: "30g" },
      { name: "Dinner", food: "Lean beef stir-fry with broccoli and bell peppers", calories: 650, protein: "42g" },
    ],
    tips: [
      "Stay hydrated: Drink at least 3 Liters of water daily.",
      `Adjust porton sizes to stay aligned with your ${goal} target.`,
      "Limit high-calorie beverages and processed snacks.",
    ],
  };
};

/**
 * Generate Workout Plan
 */
export const generateWorkoutPlan = async (profile, preference = "Gym") => {
  const goal = profile?.goal || "Muscle Gain";
  const level = profile?.fitness_level || "Beginner";
  const name = profile?.name || "Athlete";

  const prompt = `
You are an expert AI Strength & Conditioning Coach. Generate a weekly workout plan for ${name}:
- Goal: ${goal}
- Level: ${level}
- Location Preference: ${preference} (Home or Gym)

Return ONLY a valid JSON object with NO markdown formatting:
{
  "title": "${preference} ${goal} Workout Plan (${level})",
  "weeklySchedule": [
    {
      "day": "Monday",
      "focus": "Upper Body Push & Core",
      "exercises": [
        { "name": "${preference === 'Home' ? 'Push-ups' : 'Bench Press'}", "sets": "4", "reps": "10-12", "notes": "Control tempo on descent" },
        { "name": "${preference === 'Home' ? 'Pike Push-ups' : 'Overhead Shoulder Press'}", "sets": "3", "reps": "10", "notes": "Keep core tight" },
        { "name": "Plank Hold", "sets": "3", "reps": "45 seconds", "notes": "Engage abs and glutes" }
      ]
    },
    {
      "day": "Wednesday",
      "focus": "Upper Body Pull & Arms",
      "exercises": [
        { "name": "${preference === 'Home' ? 'Doorway Rows / Bodyweight Rows' : 'Lat Pulldowns'}", "sets": "4", "reps": "12", "notes": "Squeeze shoulder blades" },
        { "name": "${preference === 'Home' ? 'Bicep Water Bottle Curls' : 'Dumbbell Bicep Curls'}", "sets": "3", "reps": "12-15", "notes": "Isolate biceps" }
      ]
    },
    {
      "day": "Friday",
      "focus": "Lower Body & Conditioning",
      "exercises": [
        { "name": "${preference === 'Home' ? 'Bodyweight Squats' : 'Barbell Squats'}", "sets": "4", "reps": "10-12", "notes": "Full depth" },
        { "name": "Walking Lunges", "sets": "3", "reps": "12 per leg", "notes": "Keep knee aligned" }
      ]
    }
  ]
}`;

  const responseText = await getAICompletion(prompt);

  if (responseText) {
    try {
      const cleanJson = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
      return JSON.parse(cleanJson);
    } catch (e) {
      console.warn("Failed to parse AI JSON workout response, using fallback:", e);
    }
  }

  // Fallback Workout Plan
  return {
    title: `AI ${preference} Plan: ${goal} (${level})`,
    weeklySchedule: [
      {
        day: "Monday",
        focus: preference === "Home" ? "Home Bodyweight Push & Core" : "Gym Chest & Triceps Split",
        exercises: [
          { name: preference === "Home" ? "Push-ups" : "Barbell Bench Press", sets: "4", reps: "10-12", notes: "Focus on controlled form" },
          { name: preference === "Home" ? "Incline Push-ups" : "Incline Dumbbell Press", sets: "3", reps: "12", notes: "Target upper chest" },
          { name: preference === "Home" ? "Tricep Dips on Chair" : "Cable Tricep Pushdowns", sets: "3", reps: "15", notes: "Full lock out" },
        ],
      },
      {
        day: "Wednesday",
        focus: preference === "Home" ? "Home Back & Biceps" : "Gym Back & Biceps Split",
        exercises: [
          { name: preference === "Home" ? "Inverted Bodyweight Rows" : "Lat Pulldowns", sets: "4", reps: "10-12", notes: "Pull with elbows" },
          { name: preference === "Home" ? "Superman Holds" : "Seated Cable Rows", sets: "3", reps: "12", notes: "Hold for 2 seconds at peak" },
          { name: preference === "Home" ? "Resistance Band Curls" : "Barbell Bicep Curls", sets: "3", reps: "12-15", notes: "Maintain posture" },
        ],
      },
      {
        day: "Friday",
        focus: "Legs & Core Strength",
        exercises: [
          { name: preference === "Home" ? "Goblet Squats (with household weight)" : "Barbell Back Squats", sets: "4", reps: "10", notes: "Keep chest upright" },
          { name: preference === "Home" ? "Bulgarian Split Squats" : "Leg Press Machine", sets: "3", reps: "12 per leg", notes: "Full range of motion" },
          { name: preference === "Home" ? "Plank to Push-up" : "Hanging Leg Raises", sets: "3", reps: "12-15", notes: "Brace core" },
        ],
      },
    ],
  };
};

/**
 * AI Chatbot response generation with context
 */
export const askAIChatbot = async (userMessage, context) => {
  const name = context.profile?.name || "Friend";
  const goal = context.profile?.goal || "General Fitness";
  const dietTitle = context.dietPlan?.title || "Not generated yet";
  const workoutTitle = context.workoutPlan?.title || "Not generated yet";

  const prompt = `
You are an encouraging, expert AI Fitness & Nutrition Coach speaking directly to ${name}.
User Context:
- Goal: ${goal}
- Current Diet Plan: ${dietTitle}
- Current Workout Plan: ${workoutTitle}

User asks: "${userMessage}"
Provide a clear, motivating, and concise answer (2-4 paragraphs max).`;

  const responseText = await getAICompletion(prompt);

  if (responseText && responseText.trim()) {
    return responseText.trim();
  }

  // Contextual fallback response if API key is not present or API call fails
  const lowerMsg = userMessage.toLowerCase();
  if (lowerMsg.includes("diet") || lowerMsg.includes("eat") || lowerMsg.includes("food") || lowerMsg.includes("protein")) {
    return `Hi ${name}! Based on your goal of **${goal}**, prioritize getting adequate protein (approx 1.6-2.0g per kg of bodyweight) and whole foods. Make sure to log your meals in the Habit Tracker and follow your AI Diet Plan!`;
  }
  if (lowerMsg.includes("workout") || lowerMsg.includes("exercise") || lowerMsg.includes("gym")) {
    return `Hey ${name}! For your goal (**${goal}**), consistency is key! Aim for progressive overload by gradually increasing reps or weight each week. Check out your AI Workout Plan tab for today's routine.`;
  }
  if (lowerMsg.includes("water") || lowerMsg.includes("sleep") || lowerMsg.includes("habit")) {
    return `Great focus on recovery, ${name}! Hydration (3+ liters of water) and quality sleep (7-8 hours) are just as important as your workouts for achieving your ${goal} target.`;
  }

  return `Hello ${name}! As your AI Fitness Coach, I'm here to support your ${goal} journey. Feel free to ask me anything about your diet, workouts, or daily habits!`;
};
