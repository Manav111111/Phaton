import Product from '../models/product.js';
import { processWithGemini } from '../services/geminiService.js';

export const processChatMessage = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    
    if (!message) {
      return res.status(400).json({ 
        error: 'Message is required' 
      });
    }

    // Process with Gemini AI
    const aiResponse = await processWithGemini(message, conversationHistory);
    
    // Extract product search criteria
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
};

// Helper function to extract search criteria
const extractSearchCriteria = (userMessage, aiResponse) => {
  const lowerMessage = userMessage.toLowerCase();
  
  // Default values
  let category = 'all';
  let minPrice = 0;
  let maxPrice = 100000;
  let needsMoreInfo = true;
  let shouldSearch = false;
  
  // Extract category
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
  
  // Extract budget
  const budgetPatterns = [
    /(?:around|about|approximately|under|upto|max|maximum)\s*₹?\s*(\d+)\s*(k|thousand)/i,
    /(?:budget|price)\s*₹?\s*(\d+)\s*(k|thousand)/i,
    /₹?\s*(\d+)\s*(k|thousand)/i,
    /(\d+)\s*(k|thousand)\s*(?:budget|price)/i
  ];
  
  for (const pattern of budgetPatterns) {
    const match = userMessage.match(pattern);
    if (match) {
      const amount = parseInt(match[1]);
      const unit = match[2]?.toLowerCase();
      maxPrice = unit === 'k' ? amount * 1000 : amount;
      minPrice = Math.max(0, maxPrice - 15000);
      needsMoreInfo = false;
      shouldSearch = true;
      break;
    }
  }
  
  return { category, minPrice, maxPrice, needsMoreInfo, shouldSearch };
};