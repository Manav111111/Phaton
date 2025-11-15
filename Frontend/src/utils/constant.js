// Application constants

export const API_BASE_URL = 'http://localhost:5000/api';

export const PRODUCT_CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'phone', label: 'Phones' },
  { value: 'laptop', label: 'Laptops' },
  { value: 'tablet', label: 'Tablets' },
  { value: 'camera', label: 'Cameras' },
  { value: 'headphone', label: 'Headphones' }
];

export const PRICE_RANGES = [
  { label: 'Under ₹10,000', min: 0, max: 10000 },
  { label: '₹10,000 - ₹25,000', min: 10000, max: 25000 },
  { label: '₹25,000 - ₹50,000', min: 25000, max: 50000 },
  { label: '₹50,000 - ₹1,00,000', min: 50000, max: 100000 },
  { label: 'Over ₹1,00,000', min: 100000, max: 1000000 }
];

export const VOICE_COMMANDS = {
  SEARCH: ['find', 'search', 'look for', 'show me', 'I need', 'I want'],
  BUDGET: ['budget', 'price', 'cost', 'under', 'around', 'less than'],
  SPECIFICATIONS: ['specs', 'features', 'with', 'having', 'that has'],
  COMPARE: ['compare', 'difference between', 'vs', 'versus'],
  HELP: ['help', 'what can you do', 'commands', 'how to use']
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  MICROPHONE_ERROR: 'Microphone access denied. Please allow microphone permissions.',
  SPEECH_NOT_SUPPORTED: 'Speech recognition is not supported in your browser.',
  API_ERROR: 'Service temporarily unavailable. Please try again.',
  NO_PRODUCTS: 'No products found matching your criteria.'
};

export const SUCCESS_MESSAGES = {
  PRODUCTS_FOUND: 'Found some great options for you!',
  VOICE_START: 'Listening... Speak now',
  VOICE_STOP: 'Stopped listening'
};