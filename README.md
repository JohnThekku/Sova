# Sova — Web-first SOS PWA (Next.js + TypeScript)

This is a minimal, Cursor-friendly starter implementing:
- Next.js (App Router), Tailwind CSS
- PWA (manifest + service worker + icons)
- Zustand state with localStorage persistence
- i18next (English + Arabic) + RTL support
- Leaflet map + HTML5 geolocation
- Web Speech API TTS helper
- Mock API routes for SOS workflow
- Mobile-first UI (375–430px width)

## Quickstart (Cursor / VS Code)

1) **Download & unzip** this project.
2) `npm i`
3) `npm run dev`
4) Open http://localhost:3000 — Chrome will allow PWA install on desktop.
   - For phone install, access via HTTPS (e.g., tunnel with Cloudflare/Ngrok) due to mobile PWA requirements.

## Pages
- `/` Home: big pulsing SOS; short tap toggles SOS; long-press toggles silent.
- `/profile` Encrypted medical profile (set a PIN to encrypt). We use AES-GCM (Web Crypto) locally.
- `/live` Realtime location (watchPosition) on a Leaflet map + mock AI call (Web Speech API).
- `/history` Past incidents (locally stored).
- `/track/[id]` Public view (mock) centered on the incident (if we have a location).

## Notes
- Map tiles: OpenStreetMap standard layer (no API key).
- Service worker is a simple cache-first example for static assets.
- Socket.IO client is **not connected** by default (no server). Add `NEXT_PUBLIC_SOCKET_URL` to connect later.
