// routes/voiceAssistant.js
import express from "express";
import { processWithGemini } from "../services/geminiService.js";

const router = express.Router();

// Store conversation history per session (in production, use Redis or DB)
const conversationStore = new Map();

router.post("/", async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({ 
        reply: "Please say something.",
        products: [] 
      });
    }

    console.log("🗣️ User said:", message);

    // Get or create conversation history for this session
    const sid = sessionId || 'default';
    let conversationHistory = conversationStore.get(sid) || [];

    // Add user message to history
    conversationHistory.push({
      role: 'user',
      message: message,
      timestamp: Date.now()
    });

    // Keep only last 10 messages
    if (conversationHistory.length > 10) {
      conversationHistory = conversationHistory.slice(-10);
    }

    // Process with Gemini
    const aiResponse = await processWithGemini(message, conversationHistory);

    // Add assistant response to history
    conversationHistory.push({
      role: 'assistant',
      message: aiResponse.reply,
      timestamp: Date.now()
    });

    // Save updated history
    conversationStore.set(sid, conversationHistory);

    // Clean up old sessions (older than 1 hour)
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    for (const [key, history] of conversationStore.entries()) {
      const lastMessage = history[history.length - 1];
      if (lastMessage && lastMessage.timestamp < oneHourAgo) {
        conversationStore.delete(key);
      }
    }

    // Send response
    res.json({
      reply: aiResponse.reply,
      products: aiResponse.products || [],
      needsMoreInfo: aiResponse.needsMoreInfo,
      category: aiResponse.category,
      budget: aiResponse.budget,
      sessionId: sid
    });

    console.log("✅ Response sent with", aiResponse.products?.length || 0, "products");

  } catch (error) {
    console.error("❌ Voice Assistant Error:", error);
    res.status(500).json({
      reply: "I'm having some trouble right now. Please try again in a moment.",
      products: []
    });
  }
});

// Optional: Clear session endpoint
router.post("/clear-session", (req, res) => {
  const { sessionId } = req.body;
  if (sessionId && conversationStore.has(sessionId)) {
    conversationStore.delete(sessionId);
    res.json({ message: "Session cleared" });
  } else {
    res.status(404).json({ message: "Session not found" });
  }
});

export default router;