// FILE: routes/layout.js
const express = require('express');
const router = express.Router();

// In-memory store (replace with Firestore in production)
const layouts = new Map();

// POST /save-layout
router.post('/save-layout', (req, res) => {
  const { userId, layout } = req.body;
  if (!userId || !Array.isArray(layout)) {
    return res.status(400).json({ error: 'userId and layout[] required' });
  }

  const record = {
    userId,
    layout,
    savedAt: new Date().toISOString(),
    itemCount: layout.length,
  };

  layouts.set(userId, record);
  console.log(`💾 Layout saved for ${userId} — ${layout.length} items`);
  res.json({ success: true, record });
});

// GET /layout/:userId
router.get('/layout/:userId', (req, res) => {
  const record = layouts.get(req.params.userId);
  if (!record) return res.status(404).json({ error: 'No layout found for this user' });
  res.json(record);
});

// GET /layouts — admin overview
router.get('/layouts', (req, res) => {
  const all = [...layouts.values()].map(({ userId, savedAt, itemCount }) => ({
    userId, savedAt, itemCount
  }));
  res.json({ count: all.length, layouts: all });
});

module.exports = router;
