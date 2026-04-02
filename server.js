// FILE: server.js
const express = require('express');
const cors = require('cors');
const productRoutes = require('./routes/products');
const layoutRoutes = require('./routes/layout');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.static('public'));

// Routes
app.use('/', productRoutes);
app.use('/', layoutRoutes);

// Health
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'AURA API', timestamp: new Date() }));

app.listen(PORT, () => {
  console.log(`\n🟣 AURA API running → http://localhost:${PORT}\n`);
});
