# 🔍 Insightful: AI Customer Feedback Analysis Platform

A production-ready web application that transforms raw, unstructured customer feedback into structured, actionable insights using **Generative AI** and **RAG (Retrieval-Augmented Generation)**.

![Insightful Dashboard](https://via.placeholder.com/800x400?text=Insightful+Dashboard)

---

## ✨ Features

### 📥 Feedback Ingestion & Auto-Categorization
- Paste 20-50 raw customer reviews at once
- AI automatically analyzes each review for:
  - **Summary**: Concise 1-2 sentence summary
  - **Sentiment**: Positive, Negative, or Neutral
  - **Category**: Bug Report, Feature Request, Praise, or Other
- Stores structured data in MongoDB with vector embeddings in Pinecone

### 📊 BI-Style Dashboard
- **Sentiment Distribution**: Animated pie chart
- **Category Breakdown**: Horizontal bar chart
- **Emerging Themes**: AI-detected top 3 trending themes
- **Quick Stats**: Total feedback, positive rate, bug count, feature requests

### 🔍 Semantic Search with RAG
- Natural language questions like:
  - *"What are the main complaints about the UI?"*
  - *"Why are users canceling subscriptions?"*
- **RAG Flow**:
  1. Embeds user query
  2. Retrieves top 5 similar feedback from Pinecone
  3. Generates grounded response using only retrieved context
  4. Returns bullet-point insights with source citations

### 🎯 Action Item Generation
- For Bug Reports and Feature Requests
- Generates Jira-style tickets with:
  - Title, Description, User Impact
- One-click copy to clipboard

### ⚔️ Competitive Analysis
- Paste competitor reviews
- AI compares against your feedback themes
- Outputs: Competitor Strengths, Weaknesses, Opportunities

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite, Tailwind CSS |
| **Charts** | Recharts |
| **Backend** | Node.js, Express |
| **Database** | MongoDB Atlas |
| **Vector DB** | Pinecone |
| **AI Model** | Google Gemini (via Google AI Studio) |

---

## 📁 Project Structure

```
customer-dashboard/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   └── feedbackController.js # API request handlers
│   ├── models/
│   │   └── Feedback.js           # MongoDB schema
│   ├── routes/
│   │   └── feedbackRoutes.js     # Express routes
│   ├── services/
│   │   ├── geminiService.js      # Google Gemini AI integration
│   │   └── pineconeService.js    # Pinecone vector operations
│   ├── .env.example              # Environment template
│   ├── package.json
│   └── server.js                 # Express server entry
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   ├── pages/                # Page components
│   │   ├── services/
│   │   │   └── api.js            # API client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css             # Tailwind + custom styles
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── sample-data/
│   └── sample-reviews.json       # Test data
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB Atlas account
- Pinecone account
- Google AI Studio API key

### 1. Clone & Install

```bash
# Clone the repository
cd "customer dashboard"

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies  
cd ../frontend
npm install
```

### 2. Configure Pinecone

1. Go to [Pinecone Console](https://app.pinecone.io/)
2. Create a new index with these settings:
   - **Name**: `insightful-feedback`
   - **Dimensions**: `768` (Gemini embedding size)
   - **Metric**: `cosine`
   - **Cloud**: Choose your preferred provider

### 3. Get Google Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Click "Get API Key" 
3. Create a new API key
4. Copy the key for the next step

### 4. Configure Environment Variables

**Backend (`backend/.env`)**:
```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/insightful?retryWrites=true&w=majority

# Google Gemini
GEMINI_API_KEY=your_gemini_api_key_here

# Pinecone
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX=insightful-feedback

# Server
PORT=5000
NODE_ENV=development
```

**Frontend (`frontend/.env`)** (optional):
```env
VITE_API_URL=http://localhost:5000
```

### 5. Start the Application

**Terminal 1 - Backend**:
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
```

### 6. Open the App

Navigate to: **http://localhost:5173**

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/feedback/ingest` | Bulk ingest customer feedback |
| `GET` | `/api/feedback` | List all feedback (with pagination) |
| `DELETE` | `/api/feedback/:id` | Delete specific feedback |
| `POST` | `/api/search` | Semantic search with RAG |
| `POST` | `/api/action-item` | Generate action item |
| `POST` | `/api/competitor-analysis` | Compare with competitor |
| `GET` | `/api/themes` | Get emerging themes |
| `GET` | `/api/health` | Health check |

### Example: Ingest Feedback

```bash
curl -X POST http://localhost:5000/api/feedback/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "feedback": "Love the new features!\n\nThe app crashes on export.\n\nPlease add dark mode."
  }'
```

### Example: Semantic Search

```bash
curl -X POST http://localhost:5000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What are users saying about bugs?"
  }'
```

---

## 🤖 AI/RAG Implementation Notes

### Prompting Strategy

1. **Classification Tasks** (sentiment, category):
   - Temperature: `0.1` (low for consistency)
   - System prompts enforce JSON-only output
   - Validation before database storage

2. **Synthesis Tasks** (themes, competitor analysis):
   - Temperature: `0.5` (higher for creativity)
   - Structured output with examples

3. **RAG Responses**:
   - Context is limited to retrieved documents only
   - Explicit instruction: *"Answer strictly based on provided context"*
   - Temperature: `0.3` (balanced)

### Embedding Model
- Model: `text-embedding-004`
- Dimensions: 768
- Used for both document indexing and query embedding

### Vector Search
- Top-K: 5 (retrieving 5 most similar documents)
- Metric: Cosine similarity
- Metadata stored: MongoDB document ID, sentiment, category

---

## 🎨 UI Components

| Component | Purpose |
|-----------|---------|
| `FeedbackCard` | Display individual feedback with badges |
| `SentimentChart` | Pie chart for sentiment distribution |
| `CategoryChart` | Bar chart for category breakdown |
| `EmergingThemesCard` | Top 3 AI-detected themes |
| `InsightModal` | RAG search results display |
| `ActionItemModal` | Jira-style action item display |
| `SearchBar` | Natural language query input |
| `Navbar` | Main navigation |

---

## 🧪 Testing with Sample Data

1. Open the app at http://localhost:5173
2. Go to **Feedback** page
3. Click **"Load Sample Data"** button
4. Click **"Analyze & Ingest"**
5. Wait for processing (30-60 seconds for 10 reviews)
6. Explore the dashboard and search features!

---

## 🔧 Troubleshooting

### "MongoDB connection failed"
- Check your `MONGODB_URI` format
- Ensure your IP is whitelisted in MongoDB Atlas
- Verify username/password

### "Pinecone query failed"
- Confirm index name matches `PINECONE_INDEX`
- Ensure index has 768 dimensions
- Check API key is valid

### "Gemini API error"
- Verify API key in Google AI Studio
- Check quota limits
- Ensure you have billing enabled (if required)

### "CORS errors"
- Backend must be running on port 5000
- Frontend proxy is configured in `vite.config.js`

---

## 📄 License

MIT License - Feel free to use this for your own projects!

---

## 🙏 Acknowledgments

- **Google Gemini** for powerful AI capabilities
- **Pinecone** for vector search infrastructure
- **MongoDB Atlas** for reliable database hosting
- **Tailwind CSS** for beautiful styling
