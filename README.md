# 🍰 SweetCrumbs AI — Mini CRM

An AI-native Mini CRM for reaching shoppers, built for the Xeno Engineering take-home assignment.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React + Vite)            │
│  Dashboard · Customers · Campaigns · AI Assistant    │
└────────────────────────┬────────────────────────────┘
                         │ REST API
┌────────────────────────▼────────────────────────────┐
│              Backend (Express + MongoDB)             │
│  /api/customers · /api/campaign · /api/analytics    │
│  /api/ai (chat + segment) · /api/campaign/receipt   │
└────────────────────────┬────────────────────────────┘
                         │ POST /send
┌────────────────────────▼────────────────────────────┐
│           Channel Service (Stub — Port 5001)         │
│  Simulates WhatsApp/SMS/Email/RCS delivery events   │
│  Async callbacks → POST /api/campaign/receipt       │
└─────────────────────────────────────────────────────┘
```

## Quickstart

### 1. Start the backend
```bash
cd backend
npm install
npm run dev      # starts on :5000
```

### 2. Seed sample data (200 customers)
```bash
cd backend
node seed/seedData.js
```

### 3. Start the channel service
```bash
cd channel-service
npm install
npm run dev      # starts on :5001
```

### 4. Start the frontend
```bash
cd frontend
npm install
npm run dev      # starts on :5173
```

Open http://localhost:5173

## Environment Variables

**backend/.env**
```
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
OPENROUTER_API_KEY=your_openrouter_key
```

**channel-service/.env**
```
PORT=5001
CRM_URL=http://localhost:5000
```

## Features

- **Dashboard** — Live stats, campaign performance charts, preference breakdown
- **Customers** — Searchable customer table with loyalty scores, spend, preferences
- **Campaigns** — Real-time campaign analytics with delivery/open/click rates
- **Create Campaign** — AI-generated or manual campaign builder with channel selector
- **AI Assistant** — Chat interface powered by Llama 3 (via OpenRouter)
- **Channel Service** — Separate stub service simulating async delivery callbacks
