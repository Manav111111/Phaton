// services/geminiService.js
import axios from "axios";
import demoProducts from "../data/demoproducts.js";

export const processWithGemini = async (message, conversationHistory = [], userContext = {}) => {
  try {
    conversationHistory = Array.isArray(conversationHistory) ? conversationHistory : [];

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    // First, try smart local analysis with full context
    const localResult = analyzeWithContext(message, conversationHistory, userContext);
    
    // If we can confidently handle it locally, do so
    if (localResult.confident) {
      console.log("✅ Handled locally:", localResult);
      return localResult;
    }

    // Otherwise, use Gemini for complex understanding
    if (!GEMINI_API_KEY) {
      console.warn("⚠️ Missing Gemini API key — using local fallback");
      return localResult;
    }

    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

    // Build rich context
    const contextSummary = buildContextSummary(conversationHistory, userContext);
    const productList = demoProducts
      .map(p => `- ${p.name} (${p.category}): ₹${p.price.toLocaleString()}, ${Object.entries(p.specifications).slice(0, 2).map(([k,v]) => `${k}: ${v}`).join(', ')}`)
      .join('\n');

    const prompt = `You are Phaton AI - a smart shopping assistant. Analyze the conversation and extract shopping intent.

AVAILABLE PRODUCTS:
${productList}

CONVERSATION CONTEXT:
${contextSummary}

CURRENT USER MESSAGE: "${message}"

YOUR TASK:
1. Understand what the user wants to buy (category: phone/laptop/watch/accessory)
2. Extract budget (any format: 35k, 35000, thirty-five thousand, around 40k, under 50k, etc.)
3. Extract specifications (RAM, storage, camera, processor, display, battery, etc.)
4. Determine if you have enough info to show products or need clarification

RESPOND IN THIS EXACT JSON FORMAT (no markdown, just pure JSON):
{
  "category": "phone" | "laptop" | "watch" | "accessory" | null,
  "budget": {
    "min": number | null,
    "max": number | null
  },
  "specifications": {
    "ram": "8GB" | null,
    "storage": "128GB" | null,
    "camera": "50MP" | "good camera" | null,
    "processor": "Snapdragon" | null,
    "other": "any other requirement"
  },
  "hasEnoughInfo": true | false,
  "reply": "Conversational response to user",
  "action": "show_products" | "ask_specification" | "ask_budget" | "ask_category" | "clarify"
}

RULES:
- If user mentions BOTH category AND budget → hasEnoughInfo: true, action: "show_products"
- If user only mentions budget → remember it, action: "ask_category"
- If user only mentions category → remember it, action: "ask_budget" (ask about specifications too)
- If user mentions specifications → remember them and consider in search
- Budget formats: "35k"=35000, "forty thousand"=40000, "around 50k"=50000, "under 60k"=60000
- Be conversational and natural
- Don't ask the same question twice!

EXAMPLES:

User: "I want a phone"
Context: (empty)
Response: {"category":"phone","budget":{"min":null,"max":null},"specifications":{},"hasEnoughInfo":false,"reply":"Great choice! What's your budget? Also, any specific requirements like RAM, camera quality, or storage?","action":"ask_budget"}

User: "around 40000"
Context: User previously asked for "phone"
Response: {"category":"phone","budget":{"min":null,"max":40000},"specifications":{},"hasEnoughInfo":true,"reply":"Perfect! Let me show you the best phones under ₹40,000.","action":"show_products"}

User: "16GB RAM in 35k"
Context: (empty)
Response: {"category":"phone","budget":{"min":null,"max":35000},"specifications":{"ram":"16GB"},"hasEnoughInfo":false,"reply":"Looking for a phone with 16GB RAM under ₹35,000. Let me find the best options for you!","action":"show_products"}

User: "show me phones under 35k with good camera"
Context: (empty)
Response: {"category":"phone","budget":{"min":null,"max":35000},"specifications":{"camera":"good"},"hasEnoughInfo":true,"reply":"Here are the best camera phones under ₹35,000!","action":"show_products"}

Now analyze and respond with ONLY valid JSON:`;

    const response = await axios.post(
      GEMINI_API_URL,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 600,
        },
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 15000,
      }
    );

    const aiText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    if (!aiText) {
      return localResult;
    }

    // Parse Gemini response
    let geminiData;
    try {
      const cleanJson = aiText.replace(/```json\n?|\n?```/g, '').trim();
      geminiData = JSON.parse(cleanJson);
      console.log("🤖 Gemini understood:", geminiData);
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", aiText);
      return localResult;
    }

    // Merge with existing context
    const mergedContext = {
      category: geminiData.category || userContext.category || null,
      budget: geminiData.budget?.max || userContext.budget?.max || null,
      budgetMin: geminiData.budget?.min || userContext.budget?.min || null,
      specifications: { ...userContext.specifications, ...geminiData.specifications }
    };

    // If we have category and budget, show products
    if (mergedContext.category && mergedContext.budget && geminiData.hasEnoughInfo) {
      const products = findMatchingProducts(
        mergedContext.category,
        mergedContext.budget,
        mergedContext.budgetMin,
        mergedContext.specifications
      );

      return {
        reply: geminiData.reply,
        products: products.matched,
        alternatives: products.alternatives,
        needsMoreInfo: false,
        context: mergedContext,
        confident: true
      };
    }

    // Otherwise, return with updated context
    return {
      reply: geminiData.reply,
      products: [],
      needsMoreInfo: true,
      context: mergedContext,
      confident: true
    };

  } catch (error) {
    console.error("Gemini API Error:", error.response?.data ?? error.message);
    return analyzeWithContext(message, conversationHistory, userContext);
  }
};

// Smart local analysis with full conversation context
function analyzeWithContext(message, conversationHistory, userContext) {
  const lower = message.toLowerCase().trim();
  
  // Extract new information from current message
  const newCategory = extractCategory(lower);
  const newBudget = extractBudget(message);
  const newSpecs = extractSpecifications(lower);

  // Merge with existing context
  const category = newCategory || userContext.category || null;
  const budget = newBudget || userContext.budget?.max || null;
  const budgetMin = userContext.budget?.min || null;
  const specifications = { ...userContext.specifications, ...newSpecs };

  console.log("📊 Context Analysis:", { category, budget, specifications, userContext });

  // Decision logic based on available information
  if (category && budget) {
    // We have both - show products!
    const products = findMatchingProducts(category, budget, budgetMin, specifications);
    
    const specText = Object.keys(specifications).length > 0 
      ? ` with ${Object.entries(specifications).map(([k,v]) => `${k}: ${v}`).join(', ')}`
      : '';

    return {
      reply: products.matched.length > 0
        ? `Here are the best ${category}s under ₹${budget.toLocaleString()}${specText}:`
        : `I found some great ${category}s for you (closest matches):`,
      products: products.matched.length > 0 ? products.matched : products.alternatives,
      alternatives: products.alternatives,
      needsMoreInfo: false,
      context: { category, budget: { max: budget, min: budgetMin }, specifications },
      confident: true
    };
  } else if (category && !budget) {
    // Has category, needs budget
    return {
      reply: `Great! What's your budget for a ${category}? Also, any specific requirements like RAM, storage, or camera?`,
      products: [],
      needsMoreInfo: true,
      context: { category, budget: { max: null, min: null }, specifications },
      confident: true
    };
  } else if (budget && !category) {
    // Has budget, needs category
    return {
      reply: `Got it, ₹${budget.toLocaleString()} budget. What would you like - a phone, laptop, watch, or accessories?`,
      products: [],
      needsMoreInfo: true,
      context: { category: null, budget: { max: budget, min: budgetMin }, specifications },
      confident: true
    };
  } else {
    // Need both
    return {
      reply: "Hi! I can help you find phones, laptops, watches, and accessories. What are you looking for and what's your budget?",
      products: [],
      needsMoreInfo: true,
      context: { category: null, budget: { max: null, min: null }, specifications: {} },
      confident: false
    };
  }
}

// Extract category from message
function extractCategory(lower) {
  if (lower.includes("phone") || lower.includes("mobile") || lower.includes("smartphone")) {
    return "phone";
  } else if (lower.includes("laptop") || lower.includes("computer") || lower.includes("notebook")) {
    return "laptop";
  } else if (lower.includes("watch") || lower.includes("smartwatch")) {
    return "watch";
  } else if (lower.includes("headphone") || lower.includes("earbud") || lower.includes("airpod")) {
    return "accessory";
  }
  return null;
}

// Extract budget with multiple patterns
function extractBudget(message) {
  const lower = message.toLowerCase();
  
  // Pattern: "35k" or "35K"
  const kMatch = lower.match(/(\d+)\s*k\b/);
  if (kMatch) return parseInt(kMatch[1]) * 1000;
  
  // Pattern: "35000" or "35,000"
  const numMatch = message.match(/\d{4,}/);
  if (numMatch) return parseInt(numMatch[0].replace(/,/g, ''));
  
  // Word numbers
  const wordMap = {
    'twenty': 20000, 'thirty': 30000, 'forty': 40000, 'fifty': 50000,
    'sixty': 60000, 'seventy': 70000, 'eighty': 80000, 'ninety': 90000,
    'hundred': 100000, 'thousand': 1000, 'lakh': 100000
  };
  
  for (const [word, value] of Object.entries(wordMap)) {
    if (lower.includes(word)) return value;
  }
  
  return null;
}

// Extract specifications
function extractSpecifications(lower) {
  const specs = {};
  
  // RAM detection
  const ramMatch = lower.match(/(\d+)\s*gb\s*ram|ram\s*(\d+)\s*gb/i);
  if (ramMatch) specs.ram = `${ramMatch[1] || ramMatch[2]}GB`;
  
  // Storage detection
  const storageMatch = lower.match(/(\d+)\s*gb\s*storage|storage\s*(\d+)\s*gb/i);
  if (storageMatch) specs.storage = `${storageMatch[1] || storageMatch[2]}GB`;
  
  // Camera detection
  if (lower.includes("good camera") || lower.includes("best camera") || lower.includes("camera quality")) {
    specs.camera = "good";
  }
  const cameraMatch = lower.match(/(\d+)\s*mp/i);
  if (cameraMatch) specs.camera = `${cameraMatch[1]}MP`;
  
  // Gaming, battery life, etc.
  if (lower.includes("gaming")) specs.usage = "gaming";
  if (lower.includes("long battery") || lower.includes("battery life")) specs.battery = "long";
  if (lower.includes("5g")) specs.network = "5G";
  
  return specs;
}

// Smart product matching with fallback
function findMatchingProducts(category, maxBudget, minBudget = null, specifications = {}) {
  // Filter by category and budget
  let exactMatch = demoProducts.filter(p => {
    const categoryMatch = p.category === category;
    const budgetMatch = p.price <= maxBudget && (!minBudget || p.price >= minBudget);
    return categoryMatch && budgetMatch;
  });

  // Apply specification filters
  if (Object.keys(specifications).length > 0 && exactMatch.length > 0) {
    const specFiltered = exactMatch.filter(p => {
      return Object.entries(specifications).every(([key, value]) => {
        const spec = p.specifications || {};
        if (key === 'ram' && spec.RAM) {
          return spec.RAM.includes(value.replace('GB', ''));
        }
        if (key === 'storage' && spec.Storage) {
          return spec.Storage.includes(value.replace('GB', ''));
        }
        if (key === 'camera' && spec.Camera) {
          return value === 'good' || spec.Camera.includes(value.replace('MP', ''));
        }
        return true;
      });
    });

    // If spec filtering gave results, use them
    if (specFiltered.length > 0) {
      exactMatch = specFiltered;
    }
  }

  // Sort by price (best value on top)
  exactMatch.sort((a, b) => b.price - a.price);

  // Get alternatives (same category, slightly over budget or without exact specs)
  const alternatives = demoProducts
    .filter(p => p.category === category && !exactMatch.includes(p))
    .sort((a, b) => Math.abs(a.price - maxBudget) - Math.abs(b.price - maxBudget))
    .slice(0, 3);

  return {
    matched: exactMatch.slice(0, 5),
    alternatives: alternatives
  };
}

// Build context summary for Gemini
function buildContextSummary(conversationHistory, userContext) {
  const recent = conversationHistory.slice(-6);
  let summary = recent
    .map(c => `${c.role === 'user' ? 'User' : 'Assistant'}: ${c.message}`)
    .join('\n');

  if (userContext.category || userContext.budget || Object.keys(userContext.specifications || {}).length > 0) {
    summary += `\n\nREMEMBERED CONTEXT:\n`;
    if (userContext.category) summary += `- Category: ${userContext.category}\n`;
    if (userContext.budget?.max) summary += `- Budget: up to ₹${userContext.budget.max.toLocaleString()}\n`;
    if (userContext.specifications && Object.keys(userContext.specifications).length > 0) {
      summary += `- Specifications: ${JSON.stringify(userContext.specifications)}\n`;
    }
  }

  return summary || "(No previous conversation)";
}