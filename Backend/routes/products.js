import express from 'express';
import Product from '../models/product.js';

const router = express.Router();

// Get products by category and budget
router.get('/search', async (req, res) => {
  try {
    const { category, maxPrice, minPrice = 0 } = req.query;
    
    let query = {
      price: { $gte: parseInt(minPrice), $lte: parseInt(maxPrice) }
    };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    const products = await Product.find(query).limit(10);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;