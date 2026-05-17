# Layout Agent

A chat-based design layout agent. Describe changes to an Instagram design in plain English — the agent transforms the layout JSON in real time and shows a live wireframe preview.

**Example instructions:**
- "Convert this design to 9:16"
- "Move the headline to the top"
- "Make the headline smaller"
- "Move the offer badge higher"
- "Keep the product large"
- "Change the headline color to red"
- "Make the discount badge bigger"
- "Center the product"

---

## Prerequisites

- Node.js v18 or newer
- An [Anthropic API key](https://console.anthropic.com/)

---

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/layout-agent.git
cd layout-agent
```

### 2. Configure the server

```bash
cd server
cp .env.example .env
```

Open `server/.env` and add your key:

```
ANTHROPIC_API_KEY=sk-ant-...
PORT=3001
```

Install server dependencies:

```bash
npm install
```

### 3. Install client dependencies

```bash
cd ../client
npm install
```

---

## Running in development

You need two terminals.

**Terminal 1 — start the server:**

```bash
cd server
npm run dev
```

Server runs on `http://localhost:3001`.

**Terminal 2 — start the client:**

```bash
cd client
npm run dev
```

App opens at `http://localhost:5173`.

The Vite dev server proxies all `/api` requests to the Express server, so no CORS configuration is needed.

---

## Project structure

```
layout-agent/
├── client/                          # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── App.jsx              # Root layout
│   │   │   ├── ChatWindow.jsx       # Scrollable message list
│   │   │   ├── MessageBubble.jsx    # Single chat message
│   │   │   ├── ChatInput.jsx        # Input + suggestion chips
│   │   │   ├── WireframePreview.jsx # Live layout preview
│   │   │   ├── LayerPanel.jsx       # Layer list with coords
│   │   │   └── JsonViewer.jsx       # Collapsible JSON viewer
│   │   ├── data/
│   │   │   └── initialLayout.json   # Starting design JSON
│   │   ├── hooks/
│   │   │   └── useLayoutAgent.js    # All chat + layout state
│   │   └── utils/
│   │       └── api.js               # Axios wrapper
│   └── vite.config.js               # Dev proxy config
│
├── server/                          # Node.js + Express backend
│   ├── routes/
│   │   └── chat.js                  # POST /api/chat
│   ├── services/
│   │   ├── llmService.js            # Anthropic SDK wrapper
│   │   └── layoutTransforms.js      # Deterministic math helpers
│   ├── prompts/
│   │   └── systemPrompt.js          # Full system prompt builder
│   ├── utils/
│   │   └── jsonValidator.js         # LLM output validation
│   └── index.js                     # Express entry point
│
├── README.md
├── APPROACH.md
└── .gitignore
```

---

## Tech stack

| Layer | Tool |
|-------|------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| Backend | Node.js + Express |
| LLM | Claude (Anthropic SDK) |
| State | React useState / custom hook |
| HTTP | Axios |

---

## Building for production

```bash
# Build the client
cd client && npm run build

# Serve the dist/ folder via Express (or any static host)
# Update server/index.js to serve client/dist as static files
```

---

## Troubleshooting

**"LLM returned invalid JSON"** — The model occasionally wraps JSON in code fences. The `llmService.js` strips them automatically. If it persists, check your API key and rate limits.

**CORS errors** — Make sure you're running the Vite dev server (port 5173) which proxies to the Express server (port 3001). Don't open `index.html` directly.

**Port already in use** — Change `PORT=3001` in `server/.env` and update `vite.config.js` proxy target to match.
