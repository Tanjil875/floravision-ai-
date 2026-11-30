# FloraVision AI

**AI-Powered Plant Identification & Digital Herbarium**

> Discover nature. Understand plants. Preserve biodiversity.

A premium, full-stack botanical AI application for identifying plants from photographs, exploring a curated plant encyclopedia, saving discoveries to a personal digital herbarium, and mapping where you found them — built as a school technology exhibition demonstration.

---

## 📱 What It Does

| Feature | Description |
|---|---|
| **AI Plant Scanner** | Identify plants using your device camera or by uploading a photograph (JPG, PNG, WEBP). Powered by the PlantNet API. |
| **Plant Encyclopedia** | Detailed botanical profiles for 35+ species — descriptions, characteristics, native regions, uses, growing conditions, conservation status, and more. |
| **Digital Herbarium** | Save identified plants with photos, field notes, locations, and favourites. Persists in your browser's LocalStorage. |
| **Discovery Map** | View your mapped plant discoveries on an interactive map. Uses Google Maps (or OpenStreetMap preview without a key). |
| **User Profile** | Edit your display name and bio, view collection statistics, earn badges, and export your data. |
| **Demo Mode** | Fully functional without any API keys — sample specimens and curated records let you demonstrate every feature. |

---

## 🗂️ Project Structure

```
floravision-ai/
├── README.md                 # This file
├── .env.example              # Copy to .env and add your API keys
├── .gitignore
├── package.json              # Root package (concurrently for dev)
├── client/                   # React + Vite + TypeScript frontend
│   ├── public/
│   │   ├── images/           # Plant photographs + hero images
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # AppContext (library, profile, config, toasts)
│   │   ├── data/             # Species data, seeds, credits
│   │   ├── lib/              # API, geo, image, storage, utils
│   │   ├── pages/            # Route pages
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   └── types.ts
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
└── server/                   # Node.js + Express backend
    ├── src/
    │   ├── config.js         # Environment configuration
    │   ├── index.js          # Express app entry point
    │   ├── data/
    │   │   └── demoSpecies.js # Curated demo specimens
    │   ├── routes/
    │   │   ├── config.js     # /api/config
    │   │   ├── identify.js   # /api/identify (PlantNet)
    │   │   └── plants.js     # /api/enrich (GBIF + Wikipedia)
    │   └── services/
    │       ├── gbif.js       # GBIF species enrichment
    │       ├── plantnet.js   # PlantNet API client
    │       └── wikipedia.js  # Wikipedia summary
    ├── package.json
    └── .env                  # Create from .env.example (never commit)
```

---

## 🚀 Quick Start

### 1. Install dependencies

```powershell
# From the project root
cd D:\floravision-ai
npm run install:all
```

This installs root, client, and server dependencies in one command.

### 2. Configure environment variables

Copy the example file and fill in your keys:

```powershell
copy .env.example .env
```

Then edit `.env`:

```ini
PORT=8787

# PlantNet API (optional — leave empty for Demo Mode)
PLANTNET_API_KEY=your_plantnet_key_here
PLANTNET_PROJECT=all

# Google Maps JavaScript API (optional — falls back to OpenStreetMap)
GOOGLE_MAPS_API_KEY=your_google_maps_key_here
```

### 3. Start the development servers

```powershell
npm run dev
```

This starts both the Express API (port 8787) and the Vite frontend (port 5173) concurrently.

Open your browser to: **http://localhost:5173**

---

## 🔑 API Keys & Configuration

### PlantNet (AI Plant Identification)

1. Create a free account at https://my.plantnet.org
2. Go to **Settings → API** (https://my.plantnet.org/account/settings)
3. Copy your API key
4. Set `PLANTNET_API_KEY` in your `.env` file
5. Restart the server

If no key is configured, the app runs in **Demo Mode** — clearly labelled sample specimens are used instead of live AI identification.

### Google Maps (Discovery Map)

1. Go to https://console.cloud.google.com/google/maps-apis
2. Create a project and enable the **Maps JavaScript API**
3. Create an API key and restrict it:
   - Application restriction: **Websites**
   - Referrers: `http://localhost:5173/*` and your production domain
   - API restriction: **Maps JavaScript API only**
4. Set `GOOGLE_MAPS_API_KEY` in your `.env` file

If no key is configured, the map uses **OpenStreetMap** as a free preview — all marker and location features still work.

---

## 🧪 Demonstration Species

The app includes 6 fully documented exhibition specimens for live demonstrations:

1. **Mangifera indica** — Mango
2. **Azadirachta indica** — Neem
3. **Ocimum tenuiflorum** — Holy Basil
4. **Hibiscus rosa-sinensis** — Hibiscus
5. **Ficus religiosa** — Sacred Fig
6. **Musa paradisiaca** — Banana

Plus 29+ additional species in the explore catalogue (tropical plants, trees, medicinal plants, garden plants, and plants native to India / Northeast India).

---

## 🛠️ Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start client + server concurrently |
| `npm run dev:client` | Start only the Vite frontend |
| `npm run dev:server` | Start only the Express API |
| `npm run build` | Build the client for production |
| `npm start` | Start the production server |

---

## 🎨 Design System

- **Deep Forest Green** (`#173C2C`) — primary dark, headers, navigation
- **Botanical Green** (`#2F704C`) — accents, active states
- **Sage Green** (`#DCE9D8`) — subtle backgrounds, cards
- **Cream White** (`#F7F6EF`) — main background
- **Dark Text** (`#1D3025`) — body text
- Typography: Fraunces (display/headings) + Inter (body/UI)
- Mobile-first responsive design with bottom navigation on small screens

---

## 📄 Data & Privacy

- Your herbarium, profile, and photos are stored **only** in your browser's LocalStorage
- No account is required — nothing is uploaded to a server
- Photographs are sent to your local Express server and then to PlantNet only for identification (when live mode is active); they are not stored by FloraVision
- Location coordinates are saved locally only when you choose to attach them to a saved plant
- Traditional medicinal uses are clearly labelled as traditional — not medical advice

---

## 🔍 Demo Mode vs Live Mode

Nothing breaks when keys are missing — the app tells you which mode it is in instead of pretending.

| Feature | Without keys (default) | With keys |
|---|---|---|
| **Identify** | Demo identification. Pick one of the 6 sample specimens; the result is always labelled **“Demonstration result — not AI.”** Arbitrary uploaded photos are refused with a clear message. | Real PlantNet identification with confidence score, species match and look-alike alternatives. |
| **Discovery Map** | OpenStreetMap preview tiles (Leaflet) — markers, popups and geolocation all work. Labelled **“OpenStreetMap preview”.** | Google Maps JavaScript API with the same markers and controls. |
| **Encyclopedia / Library / Profile** | Fully functional — no keys needed. | Fully functional. |
| **Species enrichment** | GBIF + Wikipedia lookups (public APIs, no key). If offline, the curated record is still shown and extra data is marked unavailable. | Same. |

The banner in the app and the badge on the scanner always state the current mode, so a demo result can never be mistaken for a real AI identification.

---

## 🧰 Troubleshooting

| Problem | Fix |
|---|---|
| `EADDRINUSE :::8787` or Vite picks port 5174 | An old dev server is still running. Close the other terminal, or run `Get-NetTCPConnection -LocalPort 8787,5173 -State Listen` and stop the listed process. |
| “Cannot reach the identification service” | The API isn't running. Use `npm run dev` (both servers) rather than `npm run dev:client` alone. Check `http://localhost:8787/api/health`. |
| PlantNet returns 401/403 | The key is wrong, expired, or has no quota. Check `PLANTNET_API_KEY` in `.env` and restart the server. |
| Google map is blank / “for development purposes only” | The key is missing, the Maps JavaScript API isn't enabled, or the referrer restriction doesn't include `http://localhost:5173/*`. The app falls back to OpenStreetMap when no key is set. |
| Camera doesn't open | Browsers only allow camera access on `localhost` or HTTPS. Grant permission, or use **Upload photo** instead. |
| Photos won't save / “storage is full” | LocalStorage is roughly 5 MB. Delete a few herbarium entries (or export first), then retry. |
| Saved plants disappeared | LocalStorage is per-browser and per-origin. Clearing site data, private windows and switching `localhost` ↔ `127.0.0.1` all create a fresh store. |
| Demo upload rejected | Expected: without a PlantNet key only the six sample specimens can be “identified”. Add a key for arbitrary photos. |

---

## 📄 Credits

Plant photographs are sourced from iNaturalist and Wikimedia Commons with appropriate attribution. See [`CREDITS.md`](./CREDITS.md) for the full photographer / licence table and source links. Every photograph is also credited in the app — on each species page and in the image overlay.

Botanical information is compiled from Kew Plants of the World Online, GBIF, and Wikipedia.

---

## 🎓 School Exhibition Notes

- This is an educational prototype — plant identifications are suggestions, not certified determinations
- Demo Mode allows the full app to be demonstrated without any external API keys
- All features work offline except live PlantNet identification and Google Maps tiles
- Export your herbarium and profile as JSON from the Profile page

---

**FloraVision AI** — Built with React, TypeScript, Tailwind CSS, Lucide React, Node.js, Express, and PlantNet.