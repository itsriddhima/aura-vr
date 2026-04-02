// FILE: routes/products.js
const express = require('express');
const router = express.Router();

const PRODUCTS = [
  { id: '1', name: 'Nordic Chair', price: 12499, category: 'chair', emoji: '🪑', badge: 'NEW', color: '#8b7355', rating: 4.8, reviews: 124 },
  { id: '2', name: 'Marble Coffee Table', price: 28999, category: 'table', emoji: '🪵', badge: null, color: '#d4a76a', rating: 4.9, reviews: 89 },
  { id: '3', name: 'Velvet Sofa', price: 54999, category: 'sofa', emoji: '🛋️', badge: 'HOT', color: '#5c6bc0', rating: 4.7, reviews: 312 },
  { id: '4', name: 'Arc Floor Lamp', price: 8499, category: 'lamp', emoji: '💡', badge: null, color: '#ffd54f', rating: 4.6, reviews: 67 },
  { id: '5', name: 'Rattan Lounger', price: 19999, category: 'chair', emoji: '🪑', badge: null, color: '#a1887f', rating: 4.5, reviews: 45 },
  { id: '6', name: 'Glass Dining Table', price: 34999, category: 'table', emoji: '🪵', badge: 'SALE', color: '#90caf9', rating: 4.8, reviews: 201 },
  { id: '7', name: 'L-Shape Sofa', price: 74999, category: 'sofa', emoji: '🛋️', badge: null, color: '#4db6ac', rating: 4.9, reviews: 178 },
  { id: '8', name: 'Pendant Lamp', price: 5999, category: 'lamp', emoji: '💡', badge: null, color: '#ffcc80', rating: 4.4, reviews: 92 },
  { id: '9', name: 'Ergonomic Office Chair', price: 22999, category: 'chair', emoji: '🪑', badge: 'NEW', color: '#546e7a', rating: 4.7, reviews: 156 },
  { id: '10', name: 'Extendable Dining Table', price: 42999, category: 'table', emoji: '🪵', badge: null, color: '#8d6e63', rating: 4.6, reviews: 88 },
];

// GET /products — with optional filter
router.get('/products', (req, res) => {
  const { category, minPrice, maxPrice, sort } = req.query;
  let products = [...PRODUCTS];

  if (category && category !== 'all') {
    products = products.filter(p => p.category === category);
  }
  if (minPrice) products = products.filter(p => p.price >= Number(minPrice));
  if (maxPrice) products = products.filter(p => p.price <= Number(maxPrice));
  if (sort === 'price_asc') products.sort((a, b) => a.price - b.price);
  if (sort === 'price_desc') products.sort((a, b) => b.price - a.price);
  if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);

  res.json(products);
});

// GET /products/:id
router.get('/products/:id', (req, res) => {
  const product = PRODUCTS.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

module.exports = router;
