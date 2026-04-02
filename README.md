# AURA — AR Shopping Web App

> Place furniture in your space. Visualize before you buy.

## Stack
- **Frontend**: HTML, TailwindCSS CDN, Vanilla JS, Three.js
- **Backend**: Node.js + Express
- **DB**: Firebase Firestore (optional) / in-memory fallback

## Quick Start

### Frontend (open directly)
```bash
open index.html
# or use live-server for best results:
npx live-server --port=8080
```

### Backend
```bash
npm install
npm start         # production
npm run dev       # dev with nodemon
```
API runs on `http://localhost:3001`

## API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/products` | All products (supports `?category=chair&sort=price_asc`) |
| GET | `/products/:id` | Single product |
| POST | `/save-layout` | Save AR layout `{ userId, layout[] }` |
| GET | `/layout/:userId` | Fetch saved layout |
| GET | `/layouts` | All layouts (admin) |
| GET | `/health` | Health check |

## Firebase Setup (optional)
1. Create project at console.firebase.google.com
2. Copy config into `firebase.js` or set env vars:
```
FIREBASE_API_KEY=...
FIREBASE_PROJECT_ID=...
```
3. Enable Firestore in Firebase Console

## AR Features
- **Camera**: Real camera feed via `getUserMedia`
- **Place**: Tap "Place in Room" → drops 3D model into scene
- **Drag**: Single touch/pointer drag to reposition
- **Scale**: Two-finger pinch to resize
- **Save**: Saves layout positions to backend
- **Cart**: Auto-adds placed items; view & remove

## File Structure
```
├── index.html          # App shell + markup
├── style.css           # Design system + animations
├── app.js              # Three.js AR + product logic
├── server.js           # Express server
├── firebase.js         # Firestore integration
├── routes/
│   ├── products.js     # Product catalog API
│   └── layout.js       # Layout save/load API
└── package.json
```
