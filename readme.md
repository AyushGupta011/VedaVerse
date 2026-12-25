<div align="center">

# VedaVerse

**Full-stack AI Vedic astrology platform featuring real-time bidirectional voice consultations, Pinecone RAG grounding, queued chat synthesis, interactive Janam Kundli charts, and metered wallet billing.**

![React](https://img.shields.io/badge/React-18.3-141210?style=flat-square&logo=react&logoColor=D4B06C)
![Vite](https://img.shields.io/badge/Vite-7.2-141210?style=flat-square&logo=vite&logoColor=D4B06C)
![Node.js](https://img.shields.io/badge/Express-5.2-141210?style=flat-square&logo=express&logoColor=D4B06C)
![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.11-141210?style=flat-square&logo=fastapi&logoColor=D4B06C)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-141210?style=flat-square&logo=mongodb&logoColor=D4B06C)
![Redis](https://img.shields.io/badge/Redis-BullMQ-141210?style=flat-square&logo=redis&logoColor=D4B06C)
![Gemini](https://img.shields.io/badge/Gemini%204%20Live-RAG%20%2B%20Voice-141210?style=flat-square&logo=google&logoColor=D4B06C)
![Pinecone](https://img.shields.io/badge/Pinecone-Vector%20DB-141210?style=flat-square&logo=pinecone&logoColor=D4B06C)
![Docker](https://img.shields.io/badge/Docker-Compose-141210?style=flat-square&logo=docker&logoColor=D4B06C)

</div>

---

## Overview

**VedaVerse** (`AiAstrotalk`) is a containerized multi-service consultation platform built with a warm dark editorial SaaS interface. Rather than wrapping a single chat prompt, it separates concerns across three runtime services:

- **React + Vite + Web Audio API client** for gapless real-time voice streaming, live transcripts, interactive North Indian Kundli charts, and consultation workflows.
- **Node.js / Express + Socket.IO + BullMQ control plane** for JWT/OAuth/2FA authentication, astrologer directory, MongoDB persistence, async job queuing, Razorpay wallet top-ups, and server-side per-minute billing.
- **Python FastAPI AI microservice** bridging **Gemini 4 Live (`gemini-4-live`)** for full-duplex speech-to-speech calls, **Gemini 2.5 Flash + `gTTS`** for async voice notes in chat, and **Pinecone + `gemini-embedding-2` (768-d)** for classical Vedic knowledge retrieval.

---

## Key Features

### Real-Time Bidirectional AI Voice Calls
- Full-duplex streaming over WebSockets (`16kHz` PCM16 mono capture in `100ms` chunks → `24kHz` PCM16 gapless playback via Web Audio API).
- **Natural barge-in interruption** — speaking over the astrologer immediately clears queued audio buffers.
- **Non-blocking Pinecone RAG tool calling** — mid-call queries (`lookup_astrology_knowledge`) run in a worker threadpool without stalling the audio stream.
- **AI-initiated graceful hang-up (`end_call` tool)** — when the caller wraps up, the astrologer delivers a closing blessing and ends the call automatically after playback drains.
- **Live wallet protection** — low-balance warning and countdown timer at `≤ 60s` remaining, plus automatic hang-up before the next minute bills.
- **Persona-matched voices** — 8 distinct Gemini preset voices automatically paired per astrologer on the backend (no exposed model/debug UI).
- **Live streaming captions & silent mid-call notes** — real-time input/output transcriptions plus a text input for sharing birth details silently during a call.
- **Reactive call studio UI** — concentric astrolabe halo pulsing with real microphone and voice RMS energy, mute control, and end-of-call summary (`endedBy`, duration, cost, turn count).

### Async Consultation Chat with Voice Notes
- Real-time Socket.IO room delivery with automatic reconnect re-join and `1.5s` fallback sync so responses arrive like WhatsApp without refreshing.
- Messages are queued via **BullMQ + Redis**, processed by Python FastAPI (`gemini-2.5-flash` + Pinecone RAG + `gTTS`), persisted in MongoDB (including inline MP3 audio), and pushed back with `Typing...` / `Speaking` / `Online` status indicators.
- Includes inline animated waveform playback, date separator pills, scroll-to-bottom button, quick-reply suggestions, session metering, and post-session ratings/reviews.

### Interactive Janam Kundli & Editorial Workspace
- Interactive **North Indian 12-house Kundli chart**, Navagraha planetary reference strip, saved birth details (date, time, place), and dark-themed PDF/image export (`jsPDF`, `html2canvas`, `html-to-image`).
- Rich warm dark editorial design system (`#0D0C0B` obsidian base, `#C8A25F` champagne gold accents, `Cormorant Garamond` + `Inter` + `JetBrains Mono`) with Framer Motion scroll-linked progress and masked reveal typography.
- **21 seeded AI astrologers** across career, marriage, love, health, finance, education, family, and business with search, multi-filter, and sorting.

### Security, Auth & Billing
- JWT access tokens + HTTP-only refresh token rotation, Google OAuth login, password reset flow, and **TOTP Two-Factor Authentication** (`speakeasy` + QR setup).
- **Razorpay** wallet top-ups, transaction ledger, and server-timestamped per-minute billing (₹0 abort protection for `< 5s` empty calls; deductions capped at available wallet balance).
- `helmet`, CORS configuration, and login rate limiting (`express-rate-limit`).

---

## System Architecture

```mermaid
flowchart LR
    User["React / Vite Frontend\n(Port 5173 · Web Audio API)"]

    subgraph Core["Control Plane · Node.js / Express (Port 5000)"]
        API["REST API + Auth\n(JWT · OAuth · 2FA · Razorpay)"]
        WS["Socket.IO Server\n(Real-time Chat)"]
        Worker["BullMQ Worker\n(Async AI Jobs)"]
    end

    subgraph Data["Data & Queue Layer"]
        Mongo[("MongoDB 6.0\nUsers · Chats · Calls\nAstrologers · Transactions")]
        Redis[("Redis\nBullMQ Queue")]
    end

    subgraph AI["AI Microservice · FastAPI (Port 8000)"]
        LiveBridge["WS /ws/live-call\n(Full-Duplex Proxy)"]
        ChatGen["POST /api/generate\n(Text + gTTS MP3)"]
        RAG["RAG Module\n(Threadpool Tool Call)"]
    end

    subgraph Cloud["External Cloud AI"]
        GemLive["Gemini 4 Live\n(v1beta Speech-to-Speech)"]
        GemFlash["Gemini 2.5 Flash +\ngemini-embedding-2"]
        Pinecone[("Pinecone Serverless\nastrology-knowledge (768-d)")]
    end

    User <-->|"REST + JWT"| API
    User <-->|"Socket.IO"| WS
    User <-->|"WS · PCM16 Audio\n+ Live Transcripts"| LiveBridge

    API --> Mongo
    API --> Redis
    Redis --> Worker
    Worker --> ChatGen
    Worker --> WS
    Worker --> Mongo

    LiveBridge <-->|"Bidirectional Audio\n+ Tool Calls"| GemLive
    LiveBridge --> RAG
    ChatGen --> GemFlash
    ChatGen --> RAG
    RAG --> GemFlash
    RAG --> Pinecone
```

### Live Voice Call Lifecycle

```mermaid
sequenceDiagram
    participant B as Browser (Web Audio)
    participant N as Node API (/api/calls)
    participant M as MongoDB
    participant P as FastAPI (/ws/live-call)
    participant G as Gemini 4 Live
    participant V as Pinecone

    B->>N: POST /api/calls/start (JWT, astrologerId, chatId)
    N->>M: Validate wallet, load DOB/TOB/POB + last 6 messages
    N->>M: Create CallSession (active) + assign voice
    N-->>B: callId, wsUrl, voiceName, wallet, context

    B->>P: WebSocket connect + start handshake
    P->>G: aio.live.connect(gemini-4-live, AUDIO, tools)
    P->>G: Seed history + warm greeting cue
    P-->>B: ready

    par Audio In
        B->>P: 16kHz PCM16 chunks (100ms)
        P->>G: send_realtime_input(audio)
    and Audio Out + Barge-in
        G-->>P: 24kHz PCM16 + transcripts + interrupted
        P-->>B: Gapless playback queue (clears on interrupt)
    and Async RAG Lookup
        G-->>P: tool_call: lookup_astrology_knowledge
        P->>V: Embed & query (asyncio.to_thread)
        V-->>P: Relevant Vedic passages
        P->>G: send_tool_response
    end

    opt AI Graceful Wrap-up
        G-->>P: tool_call: end_call
        P-->>B: call_ending (mutes mic, awaits playback drain)
    end

    B->>N: POST /api/calls/:callId/end (transcripts, endedBy)
    N->>M: Server-timed billing, wallet update, save call record
    N-->>B: duration, totalCost, endedBy, wallet
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 7, Tailwind CSS v4, Framer Motion 12, React Router 7, Socket.IO Client, Axios, Web Audio API (`AudioWorkletNode`), Lucide Icons, `jsPDF` + `html2canvas` |
| **Backend** | Node.js, Express 5, Mongoose 9, Socket.IO 4.8, BullMQ 6, `ioredis`, JWT + HTTP-only Refresh Tokens, Google OAuth, `speakeasy` (TOTP 2FA), Razorpay, Cloudinary, Helmet, `express-rate-limit` |
| **AI Microservice** | Python 3.11, FastAPI, Uvicorn (`standard` + WebSockets), `google-genai >= 3.2` (`gemini-4-live`, `gemini-2.5-flash`, `gemini-embedding-2`), `pinecone-client`, `gTTS` |
| **Infrastructure** | MongoDB 6.0, Redis (Alpine), Pinecone Serverless (AWS `us-east-1`), Docker & Docker Compose |

---

## Project Structure

```text
AiAstrotalk/
├── docker-compose.yml              # Orchestrates frontend, backend, python-ai, redis, mongodb
├── DOCKER.md                       # Additional Docker notes
├── frontend/
│   ├── vite.config.js              # Polling HMR config for Docker bind mounts
│   └── src/
│       ├── App.jsx                 # Routes, MotionConfig, dark toast theme
│       ├── pages/                  # Home, Astrologers, Chat, Kundali, Login, Profile
│       ├── components/
│       │   ├── astrology/          # AstrolabeDial, KundliMiniChart, PlanetaryStrip
│       │   ├── astrologers/        # AstrologerCard, FilterPanel
│       │   ├── chat/               # ChatInterface, LiveVoiceCallModal, MessageBubble,
│       │   │                       # VoiceVisualizer, CosmicThinking
│       │   ├── common/             # Navbar, Footer, MotionPrimitives
│       │   └── dashboard/          # KundaliView (PDF/image export), Wallet (Razorpay)
│       └── utils/                  # api.js, auth.jsx, liveAudio.js, kundaliCalculator.js
├── backend/
│   ├── server.js                   # Express app, Socket.IO server, BullMQ worker boot
│   ├── db/db.js                    # MongoDB connection + idempotent astrologer seeding
│   ├── data/astrologersData.js     # 21 seeded AI astrologer personas
│   ├── models/                     # User, Astrologer, Chat, VideoCall (CallSession), Transaction
│   ├── controllers/                # User, Astrologer, Chat, Call, Kundali, Payment
│   ├── routes/                     # /api/auth, /astrologers, /chat, /api/calls, /api/kundali, /api/payments
│   ├── queues/aiQueue.js           # BullMQ worker calling FastAPI + emitting audio via Socket.IO
│   └── middleware/                 # JWT auth, rate limiter, upload, admin
└── python-ai-service/
    ├── Dockerfile
    ├── requirements.txt            # FastAPI, google-genai>=3.2, Pinecone, gTTS
    └── main.py                     # /api/generate, /ws/live-call, /health, Pinecone seeding
```

---

## Getting Started (Docker Compose)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) running locally
- A **Gemini API Key** (with access to `gemini-4-live`, `gemini-2.5-flash`, and `gemini-embedding-2`)
- A **Pinecone API Key** (serverless index `astrology-knowledge` is auto-created and seeded on startup if missing)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd AiAstrotalk
```

### 2. Configure environment variables

Create `python-ai-service/.env`:
```env
GEMINI_API_KEY=your_gemini_api_key
PINECONE_API_KEY=your_pinecone_api_key
# Optional override (defaults to gemini-4-live)
# GEMINI_LIVE_MODEL=gemini-4-live
```

Create `backend/.env` with your local/service keys:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://root:rootpassword@mongodb:27017/astrotalk?authSource=admin

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_RESET_SECRET=your_reset_secret

# Optional integrations (enable features as needed)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_URL=
EMAIL_USER=
EMAIL_PASS=
FAST2SMS_API_KEY=
```

> `docker-compose.yml` automatically wires internal service networking (`MONGO_URI`, `REDIS_URL`, `PYTHON_AI_URL`, `VITE_API_URL`, and `VITE_PYTHON_AI_WS_URL`) and mounts `python-ai-service/.env` into the AI container. Never commit `.env` files.

### 3. Start all services
```bash
docker compose up -d --build
```

### 4. Verify health

| Service | URL |
| :--- | :--- |
| Frontend (`VedaVerse`) | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Python AI Health | http://localhost:8000/health |
| Redis | `localhost:6379` |
| MongoDB | `localhost:27017` |

`GET http://localhost:8000/health` returns JSON confirming `geminiConfigured`, `ragConfigured`, `liveModel`, and available `voices`. On first boot, `backend` automatically seeds the astrologer directory and `python-ai` creates/seeds the `astrology-knowledge` Pinecone index (`768` dimensions, cosine metric).

> **Tip:** Use **headphones** when testing live voice calls to avoid microphone echo triggering barge-in interruption.

---

## API Reference

### Node.js Backend (`:5000`)

| Group | Method & Path | Description |
| :--- | :--- | :--- |
| **Auth** | `POST /api/auth/signup`, `/login`, `/google-login`, `/refresh-token` | Account registration, login (rate-limited), Google OAuth, token rotation |
| **Profile & Security** | `PUT /api/auth/profile`, `/change-password` | Profile + avatar upload (Cloudinary/Multer), password updates |
| **2FA & Reset** | `GET /api/auth/2fa/setup`, `POST /2fa/verify`, `/2fa/disable`, `/reset-code`, `/verify-code`, `/reset-password` | TOTP 2FA lifecycle and password reset |
| **Astrologers** | `GET /astrologers`, `GET /astrologers/:id`, `PATCH /astrologers/:id/status` | Directory with filtering, detail view, online status |
| **Chat** | `POST /chat/start`, `POST /chat/:chatId/message`, `POST /chat/:chatId/end`, `POST /chat/:chatId/review`, `GET /chat/history`, `GET /chat/:chatId` | Metered chat sessions, async AI replies, ratings & reviews |
| **Voice Calls** | `POST /api/calls/start`, `POST /api/calls/:callId/end`, `GET /api/calls/history` | Start Live call (wallet check + context + voice), end & bill with `endedBy` + transcripts, call history |
| **Kundali** | `GET /api/kundali/my-kundali`, `POST /api/kundali/save-kundali` | Fetch and save user birth chart details |
| **Payments** | `POST /api/payments/create-order`, `/verify`, `GET /transactions`, `/wallet` | Razorpay order flow, wallet balance, transaction history |

### Python AI Service (`:8000`)

| Endpoint | Purpose |
| :--- | :--- |
| `WS /ws/live-call` | Full-duplex audio bridge to `gemini-4-live` (`audio`, `audio_stream_end`, `text`, `end` ↔ `ready`, `audio`, `transcript`, `interrupted`, `turn_complete`, `tool_status`, `call_ending`, `go_away`, `error`) |
| `POST /api/generate` | Async chat response generation (`gemini-2.5-flash` + Pinecone RAG + `gTTS` base64 MP3) |
| `GET /health` | Service readiness check (`geminiConfigured`, `ragConfigured`, `liveModel`, `voices`) |

### Socket.IO Events (Chat)
- Client → Server: `join_chat`
- Server → Client: `receive_message`, `typing`, `chat_ended`

---

## Key Engineering Decisions & Production Roadmap

- **WebSocket proxy vs. browser-direct API keys:** Keeping Gemini and Pinecone connections inside FastAPI keeps API keys off the client and enables server-side non-blocking RAG tool execution.
- **Raw WebSocket vs. WebRTC:** Raw WebSockets eliminate TURN/STUN infrastructure for local development and demos; for flaky mobile networks in production, pairing Gemini Live with WebRTC (e.g., LiveKit or Pipecat) improves jitter resilience.
- **Hardening for public deployment:**
  - Authenticate `/ws/live-call` upgrades with a short-lived signed JWT or migrate clients to **Gemini ephemeral tokens** (`BidiGenerateContentConstrained`).
  - Add `navigator.sendBeacon` / `keepalive` cleanup on `pagehide` so force-closed tabs never leave `active` call sessions in MongoDB.
  - Enable Live API **session resumption** and **context window compression** for calls exceeding ~10–15 minutes.
  - Upgrade async chat voice notes from `gTTS` to Gemini TTS for per-astrologer voice consistency across both chat and live calls.
  - Add automated integration tests and Docker CI checks.

---

## License

Built for educational and portfolio demonstration purposes.
