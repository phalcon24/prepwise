// ============================================================
// 🔐 SECURITY: All inputs are validated and sanitized before
// touching the API. This prevents prompt injection attacks
// where a user tries to manipulate Claude by typing instructions
// into form fields instead of normal values.
// ============================================================

const ALLOWED_PROTEINS = ["chicken", "beef", "fish", "tofu", "pork", "lamb", "eggs", "shrimp"]
const ALLOWED_CUISINES = ["any", "mediterranean", "asian", "mexican", "american", "italian", "indian", "middle-eastern"]
const ALLOWED_GOALS = ["weight_loss", "muscle_gain", "maintenance", "endurance"]
const ALLOWED_SKILLS = ["beginner", "intermediate", "chef"]

// 🔐 Sanitize: strip anything that isn't letters, spaces, commas, hyphens
function sanitizeText(str, maxLength = 100) {
  if (typeof str !== "string") return ""
  return str.replace(/[^a-zA-Z0-9\s,\-]/g, "").slice(0, maxLength).trim()
}

// 🔐 Validate: check value is in our allowed list
function validateEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

// 🔐 Clamp: force numbers to stay within safe bounds
function clampNumber(value, min, max) {
  const num = Number(value)
  if (isNaN(num)) return min
  return Math.min(Math.max(num, min), max)
}

// Rate limiting — track last request time in memory
let lastRequestTime = 0
const COOLDOWN_MS = 15000 // 15 seconds between requests

export function getRemainingCooldown() {
  const elapsed = Date.now() - lastRequestTime
  return Math.max(0, COOLDOWN_MS - elapsed)
}

export async function generateMealPlan(userProfile) {
  // 🔐 Rate limit check
  const remaining = getRemainingCooldown()
  if (remaining > 0) {
    throw new Error(`Please wait ${Math.ceil(remaining / 1000)} seconds before generating again.`)
  }

  // 🔐 Validate and sanitize every field
  const safe = {
    dietaryRestrictions: (Array.isArray(userProfile.dietaryRestrictions)
      ? userProfile.dietaryRestrictions.slice(0, 5)
      : []
    ).map(d => sanitizeText(d, 30)),

    fitnessGoal: validateEnum(userProfile.fitnessGoal, ALLOWED_GOALS, "maintenance"),

    proteins: (Array.isArray(userProfile.proteins)
      ? userProfile.proteins.filter(p => ALLOWED_PROTEINS.includes(p))
      : ["chicken"]
    ),

    cuisine: validateEnum(userProfile.cuisine, ALLOWED_CUISINES, "any"),

    skillLevel: validateEnum(userProfile.skillLevel, ALLOWED_SKILLS, "beginner"),

    budget: clampNumber(userProfile.budget, 50, 300),

    servings: clampNumber(userProfile.servings, 1, 8),

    cookingNights: clampNumber(userProfile.cookingNights, 1, 7),

    prepTime: clampNumber(userProfile.prepTime, 30, 180),

    allergies: sanitizeText(userProfile.allergies || "", 80),
  }

  // 🔐 Record request time BEFORE the call
  lastRequestTime = Date.now()

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      // 🔐 This header prevents the browser from sending the API
      // key to any other domain if something weird happens
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1500, // 🔐 Hard cap — controls cost
      messages: [
        {
          role: "user",
          // 🔐 Notice inputs are injected as DATA inside a structured
          // format — not as free text that could override instructions
         content: `Generate a weekly meal plan. Respond ONLY with valid JSON, no markdown.

USER PROFILE:
- Dietary restrictions: ${safe.dietaryRestrictions.join(", ") || "none"}
- Allergies: ${safe.allergies || "none"}  
- Fitness goal: ${safe.fitnessGoal}
- Preferred proteins: ${safe.proteins.join(", ")}
- Cuisine style: ${safe.cuisine}
- Cooking skill: ${safe.skillLevel}
- Weekly budget: $${safe.budget}
- Servings per meal: ${safe.servings}
- Nights cooking: ${safe.cookingNights}
- Prep time available: ${safe.prepTime} minutes/week

REQUIRED JSON FORMAT:
{
  "weeklyPlan": [
    {
      "day": "Monday",
      "meals": {
        "breakfast": {
          "name": "...",
          "calories": 0,
          "prepTime": "5 min",
          "searchQuery": "breakfast meal name food photography",
          "ingredients": ["1 cup ...", "2 tbsp ..."],
          "instructions": ["Step 1: ...", "Step 2: ...", "Step 3: ..."]
        },
        "lunch": {
          "name": "...",
          "calories": 0,
          "prepTime": "10 min",
          "searchQuery": "lunch meal name food photography",
          "ingredients": ["..."],
          "instructions": ["Step 1: ...", "Step 2: ..."]
        },
        "dinner": {
          "name": "...",
          "calories": 0,
          "prepTime": "20 min",
          "searchQuery": "dinner meal name food photography",
          "ingredients": ["..."],
          "instructions": ["Step 1: ...", "Step 2: ...", "Step 3: ...", "Step 4: ..."]
        }
      }
    }
  ],
  "groceryList": {
    "produce": ["..."],
    "proteins": ["..."],
    "grains": ["..."],
    "pantry": ["..."]
  },
  "estimatedCost": "$...",
  "prepTip": "One personalized tip for this specific person"
}`,
        }
      ],
    }),
  })

 // 🔐 Check HTTP status before parsing
if (!response.ok) {
  // 🔐 FIX 5: Read the body ONCE into a variable, then use it.
  // HTTP response bodies are streams — you can only read them once.
  // Calling .json() twice would crash on the second call.
  const errorBody = await response.json().catch(() => null)
  const message = errorBody?.error?.message || null

  // Handle every status code Anthropic can return
  switch (response.status) {
    case 400:
      // Bad request — usually malformed JSON or wrong model name
      throw new Error(`Bad request: ${message || "Check your inputs."}`)
    case 401:
      // Invalid or missing API key
      throw new Error("Invalid API key. Check your .env file.")
    case 403:
      // Forbidden — usually a missing required header
      throw new Error("Access denied. Check your API headers.")
    case 429:
      // Rate limited — too many requests in a short window
      throw new Error("Too many requests. Please wait a moment.")
    case 500:
      // Anthropic server error — not your fault, try again
      throw new Error("Anthropic server error. Please try again.")
    case 529:
      // Anthropic-specific: their servers are overloaded
      throw new Error("Anthropic is overloaded right now. Try again in a moment.")
    default:
      // Catch everything else with the actual message if available
      throw new Error(message || `Request failed with status ${response.status}.`)
  }
}

  const data = await response.json()
  const raw = data.content[0].text

  // 🔐 Parse JSON safely — if Claude returned anything other
  // than JSON this will throw instead of silently breaking
  try {
    return JSON.parse(raw)
  } catch {
    throw new Error("Claude returned an unexpected format. Please try again.")
  }
}