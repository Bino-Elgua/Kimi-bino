# Aether Orchestra - Setup & Installation Guide

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+ with npm
- OpenClaw Gateway running on port 18789 (optional for full orchestration)

### 1. Install Dependencies
```bash
cd /mnt/agents/output/app
npm install
```

### 2. Configure OpenClaw (Optional)
Edit `src/store/useOrchestraStore.ts` or use the Settings UI to set:
- Gateway URL: `http://localhost:18789`
- API Key: your OpenClaw key
- Workspace ID: default or custom

### 3. Start Development Server
```bash
npm run dev
```
The app will be available at `http://localhost:5173`

### 4. Build for Production
```bash
npm run build
```
Output goes to `dist/` - deploy this folder to any static host.

### 5. PWA Installation
- Open the app in Chrome/Edge/Safari
- Tap "Add to Home Screen" or look for the install prompt
- The app works offline with cached assets

---

## OpenClaw Gateway Setup (Required for Full Orchestration)

### Install OpenClaw CLI
```bash
pip install openclaw-cli  # or npm install -g openclaw
```

### Configure Gateway
```bash
mkdir -p ~/.openclaw
cp openclaw/config.yaml ~/.openclaw/config.yaml
# Edit config.yaml with your API keys
```

### Copy Agent Prompts
```bash
cp openclaw/SOUL.md ~/.openclaw/agents/SOUL.md
cp -r openclaw/skills ~/.openclaw/skills
```

### Start Gateway
```bash
openclaw gateway start --config ~/.openclaw/config.yaml
# Gateway runs on http://localhost:18789
```

### Verify Connection
```bash
curl http://localhost:18789/v1/health \
  -H "X-API-Key: your-api-key"
```

---

## Optional: Managed Hosting (Supabase/Firebase)

For multi-user deployments with accounts, billing, and hosted OpenClaw instances:

### Supabase Setup
1. Create project at [supabase.com](https://supabase.com)
2. Run schema migration (see `supabase/schema.sql`)
3. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` env vars
4. Enable Row Level Security for user data isolation

### Stripe Integration
1. Set `STRIPE_PUBLISHABLE_KEY` and `STRIPE_SECRET_KEY`
2. Products: Free (local), Pro ($19/mo - 5 agents), Enterprise ($49/mo - unlimited)
3. Webhook endpoint: `/api/stripe/webhook`

---

## Development Notes

### Tech Stack
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **State**: Zustand (persisted to localStorage)
- **Animations**: Framer Motion + GSAP
- **3D**: React Three Fiber + Three.js
- **PWA**: Custom service worker with background sync

### Browser APIs Used
- Service Worker / Cache API (offline)
- WebSocket (real-time agent updates)
- Device Orientation (gyroscope tilt effects)
- Ambient Light Sensor (mood adaptation)
- MediaDevices (voice input)
- Wake Lock (keep screen on during orchestration)
- Web Share / Clipboard (export results)
- View Transitions API (page morphs)
- Badging API (task count on app icon)

### Hardware Integration
- Gyroscope: UI orbs float based on device tilt
- Haptics: Rhythmic pulses for task delegation and completion
- Ambient Light: Adjusts glow intensity
- Microphone: Voice task input with waveform visualization

---

## Troubleshooting

### "Cannot connect to OpenClaw"
- Verify gateway is running: `curl http://localhost:18789/v1/health`
- Check API key in Settings matches config.yaml
- Ensure CORS origins include your app URL

### "3D scene not rendering"
- WebGL must be enabled. Check `chrome://gpu`
- Try reducing particle count in AgentPortal settings

### "PWA install prompt not showing"
- Must serve over HTTPS (or localhost for dev)
- Verify manifest.json is accessible at `/manifest.json`
- Check service worker registered successfully
