import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../models/product.js';
import demoproducts from '../data/demoproducts.js';

dotenv.config();

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('✅ Cleared existing products');

    // Insert demo products
    await Product.insertMany(demoproducts);
    console.log(`✅ ${demoproducts.length} demo products inserted successfully`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedProducts();