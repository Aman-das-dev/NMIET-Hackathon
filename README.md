# Aegis - Next-Gen Emergency & Disaster Response Platform

Aegis is a high-fidelity, real-time crisis management and tactical disaster response application designed for first responders, defense, and civilian authorities.

## 🚀 Key Features

### 1. **Tactical GIS Maps (Leaflet & CartoDB Dark Matter)**
- Customized map overlays with CartoDB Dark Matter tile layer for premium styling.
- Live seismic tracking and response coordinator locations.
- Live flood zone mapping using circular overlays with area-dependent severity colors.
- Interactive information popups on coordinates.

### 2. **AI Voice SOS System & Chat Assistant (Web Speech API)**
- Voice-enabled AI Chat assistant supporting multiple languages (English, Hindi, Urdu, Bengali, Tamil, Telugu).
- Live voice SOS emergency audio capture with synchronous on-device voice-to-text dictation using the Web Speech API.
- Fully offline capable browser dictation.

### 3. **Smart Relief Kit Management (QR Codes)**
- Complete relief kit tracking interface (Medical, Food, Shelter, Communication).
- Dynamic QR code generation for kits using `qrcode.react`.
- Modal overlay revealing secure scanned JSON payload containing status, contents list, coordinates, and battery health.

---

## 🛠️ Tech Stack & Architecture

- **Core**: React 18 (TypeScript), Vite
- **Styling**: Tailwind CSS, Vanilla CSS, Lucide Icons
- **GIS Mapping**: Leaflet
- **QR Engine**: qrcode.react
- **Voice Engine**: Web Speech API (`webkitSpeechRecognition` / `SpeechRecognition`)

---

## 💻 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation & Run

1. Clone the repository:
   ```bash
   git clone https://github.com/Aman-das-dev/NMIET-Hackathon.git
   cd NMIET-Hackathon
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server locally:
   ```bash
   npm run dev
   ```

4. Build production distribution:
   ```bash
   npm run build
   ```

---

## 🔒 Security & Environment
- Environment configuration parameters and secret API keys (if applicable) are managed via a `.env` file which is excluded from public source control (defined in `.gitignore`).
- Browser speech recognition uses local APIs to maintain maximum privacy and response speeds.
