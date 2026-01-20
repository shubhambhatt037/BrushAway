# 🎨 BrushAway

> Remove unwanted objects from images with AI — Fast. Simple. Private.

BrushAway is a web application that lets you remove unwanted objects or people from images by simply brushing over them. Powered by Google's Gemini AI for intelligent background reconstruction.

## ✨ Features

- **Intuitive Brush Tool** — Paint over what you want to remove
- **AI-Powered Removal** — Gemini reconstructs the background naturally
- **Privacy-First** — No images stored on servers
- **Instant Results** — Get your cleaned image in seconds

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- [Gemini API Key](https://aistudio.google.com/app/apikey)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd BrushAway

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### Running the App

```bash
# Terminal 1: Start the backend
cd server
npm run dev

# Terminal 2: Start the frontend
cd ..
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🏗️ Architecture

```
BrushAway/
├── src/                    # React frontend
│   ├── components/         # UI components
│   │   ├── CanvasEditor    # Konva.js brush canvas
│   │   ├── ImageUpload     # Drag-drop upload
│   │   ├── Toolbar         # Brush controls
│   │   └── ResultViewer    # Before/after display
│   ├── App.jsx             # Main app flow
│   └── index.css           # Design system
├── server/                 # Express backend
│   ├── index.js            # Server entry
│   └── routes/
│       └── removeObject.js # Gemini API integration
└── public/                 # Static assets
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite |
| Canvas | Konva.js (react-konva) |
| Styling | Vanilla CSS with design tokens |
| Backend | Node.js + Express |
| AI | Google Gemini (gemini-3-pro-image-preview) |

## 📝 User Flow

1. **Upload** — Drop or select an image
2. **Brush** — Paint over unwanted objects (red overlay)
3. **Remove** — Click button to process with AI
4. **Download** — Save your cleaned image

## 🔒 Privacy

- Images are processed in-memory only
- No files saved to disk or cloud
- Images discarded immediately after processing

## 📄 License

MIT
