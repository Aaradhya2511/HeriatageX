# 🏛️ HeritageX — Explore India's Cultural Heritage

**Discover. Explore. Experience India's Heritage.**

HeritageX is an interactive digital heritage platform designed to preserve, explore and promote India's rich cultural legacy through modern technology.

It brings together interactive maps, 3D monument reconstructions, AI-powered assistance, historical information, virtual tourism and a state-wise cultural marketplace into one unified platform.

Our mission is to make India's history, architecture, traditions and cultural diversity accessible, engaging and educational for everyone.

---

## 🌟 Key Features

### 🗺️ Interactive India Map
- Explore India's States and Union Territories.
- Interactive state selection and geographical exploration.
- Discover monuments, historical places and cultural information.
- State-wise heritage exploration.

### 🏛️ 3D Monument Exploration
- Interactive Three.js-based 3D monument models.
- Explore historical architecture from multiple camera angles.
- Solid 3D, Wireframe and Massing visualization modes.
- Interactive camera controls and zoom functionality.
- Monument-specific historical information and architectural details.

**Note:** Procedurally generated 3D models are illustrative architectural reconstructions, not LiDAR or photogrammetry scans.

### 🤖 AI Heritage Assistant
- AI-powered conversational assistance.
- Learn about Indian history, monuments and traditions.
- Interactive heritage-related questions and answers.
- Simplified explanations for educational exploration.

### 🧳 Virtual Tourism
- Explore destinations across India.
- Discover historical and cultural attractions.
- Plan personalized trips and itineraries.
- Explore tourism information and travel experiences.

### 🛍️ Cultural Marketplace
- Discover traditional Indian handicrafts and cultural products.
- State-wise product exploration.
- Browse products inspired by India's regional traditions.
- Shopping cart and wishlist functionality.

### 🎓 Educational Experience
- Learn about India's cultural and historical heritage.
- Explore monument information and historical stories.
- Interactive quizzes and educational content.

### 🌐 User Experience
- Responsive user interface.
- User authentication and profile management.
- Light and dark themes.
- Interactive navigation and search.
- Multilingual experience.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | CSS |
| 3D Visualization | Three.js |
| Maps | Leaflet |
| AI Integration | Google Gemini API |
| Backend | Node.js, Express |
| Database | Firebase Cloud Firestore |
| Authentication | Firebase Authentication |
| Development Tools | VS Code, Git, GitHub |

---

## 🏗️ Project Architecture

HeritageX combines frontend visualization, backend services, AI integration and cloud-based data management.

```text
HeritageX/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── components/three/
│   ├── services/
│   ├── hooks/
│   ├── utils/
│   └── assets/
│
├── public/
│
├── server.ts
├── package.json
├── vite.config.ts
└── README.md
```

*Directory structure is illustrative; actual project folders may differ.*

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A Firebase project
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/HeritageX.git
```

### 2. Navigate to the Project

```bash
cd HeritageX
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root and configure the required credentials according to the project's existing environment-variable names.

Typical configuration may include:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_GEMINI_API_KEY=your_gemini_api_key
```

**Security:** Never commit API keys, Firebase service account credentials or other secrets to GitHub. Keep sensitive server-side credentials on the backend.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

*Check `package.json` for the actual available scripts and required backend startup commands.*

---

## 🔥 Firebase Integration

HeritageX uses Firebase services for application data and user management.

- Firebase Authentication
- Cloud Firestore
- User profiles
- Cart and wishlist persistence
- Saved trips and user-related data

---

## 🎯 Project Objectives

1. Digitally preserve and promote India's cultural heritage.
2. Make historical exploration interactive and accessible.
3. Provide immersive 3D architectural experiences.
4. Use AI to simplify historical learning.
5. Encourage cultural tourism and education.
6. Support traditional artisans and regional products.

---

## 🔮 Future Enhancements

- More detailed and historically accurate 3D reconstructions.
- Enhanced virtual monument experiences.
- More regional languages.
- Improved AI-based historical research assistance.
- Richer cultural marketplace.
- More interactive educational experiences.
- Improved tourism planning and personalization.
- Additional accessibility features.

---

## 🤝 Contributing

Contributions, suggestions and ideas are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your implementation.
5. Submit a Pull Request.

---

## ⚠️ Disclaimer

HeritageX is an educational and digital heritage exploration project. Procedural 3D models are illustrative reconstructions and should not be interpreted as verified archaeological scans or exact historical measurements.

Historical content and reconstructions should be evaluated against reliable references.

---

## 👨‍💻 Project

**Project Name:** HeritageX  
**Category:** Digital Heritage | EdTech | Tourism | AI  
**Focus:** Indian Cultural Heritage Preservation and Exploration

---

**Made with ❤️ to celebrate India's incredible heritage.**

*Explore the past. Experience the present. Preserve the future.*
