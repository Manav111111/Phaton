// src/components/VoiceAssistant.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Send, ShoppingBag, Volume2, VolumeX } from 'lucide-react';
import api from '../services/api.js';

const VoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [products, setProducts] = useState([]);
  const [alternatives, setAlternatives] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentContext, setCurrentContext] = useState(null);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 🔊 Speak with browser TTS
  const speakText = (text) => {
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 1.05;
    utterance.pitch = 1.05;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // 🎤 Toggle speech recognition
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.lang = 'en-IN';
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log('🎤 Recognized:', transcript);
      handleSendMessage(transcript);
      setIsListening(false);
    };

    recognitionRef.current.onerror = (err) => {
      console.error('Speech recognition error:', err);
      setIsListening(false);
      if (err.error === 'no-speech') {
        alert('No speech detected. Please try again.');
      } else if (err.error === 'not-allowed') {
        alert('Microphone permission denied. Please allow microphone access.');
      }
    };

    recognitionRef.current.onend = () => setIsListening(false);
    recognitionRef.current.start();
    setIsListening(true);
  };

  // 💬 Send message to backend
  const handleSendMessage = async (customInput) => {
    const textToSend = (customInput ?? inputMessage).trim();
    if (!textToSend) return;

    const userMessage = {
      id: Date.now(),
      text: textToSend,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsProcessing(true);

    try {
      console.log('📤 Sending message:', textToSend);
      
      const res = await api.post('/voice-assistant', { 
        message: textToSend,
        sessionId: sessionId 
      });

      console.log('📥 Received response:', res.data);

      const botReply = res.data?.reply || "Sorry, I couldn't understand that.";

      const botMessage = {
        id: Date.now() + 1,
        text: botReply,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);

      // 🔊 Speak reply aloud
      speakText(botReply);

      // 🛒 Show matching products
      if (Array.isArray(res.data.products) && res.data.products.length > 0) {
        console.log('🛍️ Found products:', res.data.products.length);
        setProducts(res.data.products);
      } else {
        // Only clear products if we're not asking for more info
        if (!res.data.needsMoreInfo) {
          setProducts([]);
        }
      }
    } catch (err) {
      console.error('❌ Error sending message:', err);
      const errorMessage = {
        id: Date.now() + 1,
        text: "I'm having trouble connecting right now. Please check your internet connection and try again.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      speakText(errorMessage.text);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Phaton Voice Shopping Assistant</h2>
              <p className="text-blue-100 text-sm">
                {isListening ? '🎤 Listening... Speak now' : 'Click microphone or type your request'}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={isSpeaking ? stopSpeaking : () => speakText(messages[messages.length - 1]?.text)}
                disabled={!messages.length}
                className={`p-2 rounded-full ${
                  isSpeaking ? 'bg-red-500' : 'bg-white/20 hover:bg-white/30'
                } transition disabled:opacity-50`}
                title={isSpeaking ? 'Stop speaking' : 'Repeat last message'}
              >
                {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <div
                className={`w-3 h-3 rounded-full ${
                  isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-300'
                }`}
              ></div>
            </div>
          </div>
        </div>

        {/* Chat messages */}
        <div className="h-96 overflow-y-auto p-6 space-y-4 bg-gray-50">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-20">
              <ShoppingBag size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">Welcome to Phaton AI!</p>
              <p className="text-sm mt-2">Try saying: "I want a phone under 35k"</p>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.isUser ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                  m.isUser
                    ? 'bg-blue-500 text-white rounded-br-none'
                    : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                }`}
              >
                <p className="text-sm">{m.text}</p>
                <span className="text-xs opacity-70 block mt-1">
                  {new Date(m.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-white px-4 py-2 rounded-2xl rounded-bl-none shadow-sm">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                  <div
                    className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                    style={{ animationDelay: '0.2s' }}
                  />
                  <div
                    className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                    style={{ animationDelay: '0.4s' }}
                  />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 🛍️ Product Recommendations */}
        {products.length > 0 && (
          <div className="border-t border-gray-200 p-6 bg-gradient-to-b from-white to-gray-50">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <ShoppingBag className="w-5 h-5 mr-2 text-blue-500" /> 
              Recommended Products ({products.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {products.map((p, i) => (
                <div
                  key={i}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
                >
                  <div className="h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-md mb-3 flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8 text-blue-500" />
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-1">{p.name}</h4>
                  <p className="text-blue-600 font-bold text-lg mb-2">₹{p.price.toLocaleString()}</p>
                  
                  {p.specifications && Object.keys(p.specifications).length > 0 && (
                    <div className="space-y-1 mb-3">
                      {Object.entries(p.specifications)
                        .slice(0, 3)
                        .map(([k, v]) => (
                          <div key={k} className="flex justify-between text-xs text-gray-600">
                            <span className="font-medium">{k}:</span>
                            <span>{v}</span>
                          </div>
                        ))}
                    </div>
                  )}
                  
                  <button className="w-full mt-2 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 text-sm font-medium transition-colors">
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Input + Mic */}
        <div className="border-t border-gray-200 p-4 bg-white flex space-x-3">
          <button
            onClick={toggleListening}
            disabled={isProcessing}
            className={`flex items-center justify-center w-12 h-12 rounded-full ${
              isListening ? 'bg-red-500 animate-pulse' : 'bg-blue-500 hover:bg-blue-600'
            } text-white transition disabled:opacity-50 disabled:cursor-not-allowed`}
            title={isListening ? 'Stop listening' : 'Start voice input'}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Type or speak: 'I want a phone under 35k'"
            className="flex-1 border border-gray-300 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows="1"
            disabled={isProcessing}
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isProcessing}
            className="flex items-center justify-center w-12 h-12 bg-green-500 text-white rounded-full hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            title="Send message"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;

