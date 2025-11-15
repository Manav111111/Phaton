import express from 'express';
import axios from 'axios';
import Product from '../models/product.js';

const router = express.Router();

// Process user message with Gemini AI
router.post('/process', async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    const aiResponse = await processWithGemini(message, conversationHistory);
    const searchCriteria = extractSearchCriteria(message, aiResponse);

    let products = [];
    if (searchCriteria.shouldSearch) {
      products = await Product.find({
        category: searchCriteria.category,
        price: {
          $gte: searchCriteria.minPrice,
          $lte: searchCriteria.maxPrice
        }
      }).limit(3);
    }

    res.json({
      response: aiResponse,
      products: products,
      needsMoreInfo: searchCriteria.needsMoreInfo
    });

  } catch (error) {
    console.error('Chat processing error:', error);
    res.status(500).json({
      error: 'Sorry, I am having trouble processing your request. Please try again.',
      response: "I'm sorry, I'm having trouble right now. Could you please repeat your request?"
    });
  }
});

// ✅ Convert to ES module syntax
export default router;

// --- keep all helper functions below unchanged ---

async function processWithGemini(message, conversationHistory) {
  try {
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

    const conversationContext = conversationHistory
      .slice(-5)
      .map(chat => `${chat.role === 'user' ? 'User' : 'Assistant'}: ${chat.message}`)
      .join('\n');

    const prompt = `You are a friendly shopping assistant for an e-commerce website.
Your name is Phaton AI. Help users find products by understanding their needs and asking relevant questions.

Guidelines:
- Be conversational and helpful
- Ask about budget, specifications, use case when needed
- Keep responses concise but friendly
- If user mentions products, ask follow-up questions to narrow down
- Always be polite and enthusiastic about helping

Recent conversation:
${conversationContext}

Current User Message: "${message}"

Your response:`;

    const response = await axios.post(GEMINI_API_URL, {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 150 },
    }, { headers: { 'Content-Type': 'application/json' }, timeout: 10000 });

    return response.data.candidates[0].content.parts[0].text;

  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    return generateFallbackResponse(message);
  }
}

function generateFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('phone') || lowerMessage.includes('mobile'))
    return "I'd be happy to help you find a phone! What's your budget range?";
  else if (lowerMessage.includes('laptop'))
    return "Great choice! What's your budget for the laptop and what will you mainly use it for?";
  else if (lowerMessage.includes('thank'))
    return "You're welcome! Is there anything else I can help you find today?";
  else
    return "Could you tell me what type of product you need and your budget?";
}

function extractSearchCriteria(userMessage, aiResponse) {
  const lowerMessage = userMessage.toLowerCase();

  let category = 'all', minPrice = 0, maxPrice = 100000;
  let needsMoreInfo = true, shouldSearch = false;

  const categories = {
    'phone': ['phone', 'mobile', 'smartphone'],
    'laptop': ['laptop', 'notebook', 'macbook'],
    'tablet': ['tablet', 'ipad'],
    'camera': ['camera', 'dslr'],
    'headphone': ['headphone', 'earphone', 'earpod', 'airpod']
  };

  for (const [cat, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => lowerMessage.includes(keyword))) {
      category = cat;
      shouldSearch = true;
      break;
    }
  }

  const pattern = /(\d+)\s*(k|thousand)/i;
  const match = userMessage.match(pattern);
  if (match) {
    const amount = parseInt(match[1]);
    const unit = match[2]?.toLowerCase();
    maxPrice = unit === 'k' ? amount * 1000 : amount;
    minPrice = Math.max(0, maxPrice - 15000);
    needsMoreInfo = false;
    shouldSearch = true;
  }

  return { category, minPrice, maxPrice, needsMoreInfo, shouldSearch };
}
