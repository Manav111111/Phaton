import React from 'react';
import VoiceAssistant from './components/VoiceAssistant';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🚀 Phaton AI
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your Intelligent Voice Shopping Assistant. Speak naturally to find the perfect products.
          </p>
        </div>
        
        {/* Voice Assistant Component */}
        <VoiceAssistant />
        
        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>Powered by AI • Built with React & Node.js</p>
        </div>
      </div>
    </div>
  );
}

export default App;
