# 🤖 AI ChatBot — RAG Application

A production-ready **Retrieval-Augmented Generation (RAG)** chatbot built with **Spring Boot**, **React**, and **Google Gemini AI**. Feed it any web page URL, and it will scrape, chunk, embed, and store the content — then answer your questions using that knowledge as context.

---

## ✨ Features

- **URL Ingestion** — Paste any web URL to scrape, chunk, and embed its content into a vector database.
- **RAG-Powered Chat** — Ask questions and receive answers grounded in the ingested documents.
- **Google Gemini Integration** — Uses `gemini-3.5-flash` for chat generation and `gemini-embedding-001` for text embeddings.
- **PGVector Storage** — Stores 3072-dimensional embeddings in PostgreSQL with the `pgvector` extension.
- **Fully Dockerized** — One command (`docker compose up`) spins up the entire stack: database, backend, and frontend.
- **Modern React UI** — Sleek, responsive chat interface built with Vite + React.

---

## 🏗️ Architecture

```
┌───────────────────────────────────────────────────────────┐
│                        Browser (:80)                      │
│                     React SPA (Nginx)                     │
└────────────────────────┬──────────────────────────────────┘
                         │  /api/* (reverse proxy)
                         ▼
┌───────────────────────────────────────────────────────────┐
│                   Spring Boot (:8080)                     │
│                                                           │
│  ┌─────────────────┐    ┌──────────────────────────────┐  │
│  │ IngestionService│    │        ChatService            │  │
│  │  • Jsoup scrape │    │  • QuestionAnswerAdvisor      │  │
│  │  • TokenSplitter│    │  • Gemini 3.5 Flash (LLM)    │  │
│  │  • Embed + Store│    │  • Vector similarity search   │  │
│  └────────┬────────┘    └──────────────┬───────────────┘  │
│           │                            │                  │
│           ▼                            ▼                  │
│  ┌────────────────────────────────────────────────────┐   │
│  │              PGVector (PostgreSQL :5432)            │   │
│  │           vector_store (3072 dimensions)            │   │
│  └────────────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer        | Technology                                                  |
|--------------|-------------------------------------------------------------|
| **Frontend** | React 18, Vite, Nginx (reverse proxy)                       |
| **Backend**  | Spring Boot 4.1, Spring AI 2.0, Java 21                     |
| **AI Model** | Google Gemini 3.5 Flash (chat), Gemini Embedding 001 (embed) |
| **Database** | PostgreSQL 16 + pgvector extension                          |
| **Infra**    | Docker, Docker Compose                                      |

---

## 📁 Project Structure

```
Ai_ChatBot/
├── docker-compose.yml          # Orchestrates all 3 services
├── Dockerfile                  # Multi-stage build for Spring Boot backend
├── .env.example                # Template for environment variables
├── pom.xml                     # Maven dependencies (Spring AI, PGVector, Jsoup)
├── mvnw / mvnw.cmd             # Maven wrapper scripts
│
├── src/main/
│   ├── java/com/example/Ai_ChatBot/
│   │   ├── AiChatBotApplication.java       # Spring Boot entry point
│   │   ├── config/
│   │   │   └── CorsConfig.java             # CORS configuration for /api/**
│   │   ├── controller/
│   │   │   ├── ChatController.java         # POST /api/rag/chat
│   │   │   └── IngestionController.java    # POST /api/rag/ingest/url
│   │   ├── dto/
│   │   │   ├── ChatRequest.java            # { "message": "..." }
│   │   │   ├── ChatResponse.java           # { "answer": "..." }
│   │   │   └── UrlIngestionRequest.java    # { "url": "..." }
│   │   └── service/
│   │       ├── ChatService.java            # RAG chat with QuestionAnswerAdvisor
│   │       └── IngestionService.java       # Scrape → Chunk → Embed → Store
│   └── resources/
│       └── application.yaml                # Spring AI + PGVector configuration
│
└── frontend/
    ├── Dockerfile              # Multi-stage build: Node → Nginx
    ├── nginx.conf              # Reverse proxy config (/api/ → backend:8080)
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx             # Main chat UI component
        ├── App.css             # Component styles
        ├── index.css           # Global styles
        └── main.jsx            # React entry point
```

---

## 🚀 Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) & [Docker Compose](https://docs.docker.com/compose/install/) (v2+)
- A [Google Gemini API Key](https://aistudio.google.com/apikey)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/Ai_ChatBot.git
cd Ai_ChatBot
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
# Google Gemini API Key (required)
GEMINI_API_KEY=your-gemini-api-key-here

# PostgreSQL Database Configuration
POSTGRES_DB=chatbot
POSTGRES_USER=chatbot
POSTGRES_PASSWORD=changeme
```

### 3. Build and run with Docker Compose

```bash
docker compose up --build
```

This will:
1. Start **PostgreSQL 16** with the `pgvector` extension
2. Build and start the **Spring Boot backend** (compiles Java inside Docker — no local JDK required)
3. Build and start the **React frontend** served via **Nginx**

### 4. Open the app

Navigate to **[http://localhost](http://localhost)** in your browser.

---

## 📡 API Reference

All endpoints are served under `/api/rag` and are accessible through the Nginx reverse proxy on port `80`.

### Ingest a URL

Scrapes a web page, chunks the text, generates embeddings, and stores them in PGVector.

```
POST /api/rag/ingest/url
Content-Type: application/json

{
  "url": "https://example.com/some-page"
}
```

**Success Response** `200 OK`:
```json
{
  "status": "success",
  "message": "URL ingested successfully: https://example.com/some-page"
}
```

**Error Response** `500`:
```json
{
  "error": "Failed to ingest URL: ..."
}
```

---

### Chat (with RAG context)

Sends a question to Gemini, augmented with relevant context retrieved from the vector store.

```
POST /api/rag/chat
Content-Type: application/json

{
  "message": "What is the admission process?"
}
```

**Success Response** `200 OK`:
```json
{
  "answer": "Based on the provided context, the admission process involves..."
}
```

---

## 🔧 Configuration

All backend configuration lives in [`application.yaml`](src/main/resources/application.yaml):

| Property | Description | Default |
|----------|-------------|---------|
| `spring.ai.google.genai.chat.model` | Gemini model for chat generation | `gemini-3.5-flash` |
| `spring.ai.google.genai.embedding.text.model` | Gemini model for embeddings | `gemini-embedding-001` |
| `spring.ai.vectorstore.pgvector.dimensions` | Vector dimensions (must match embedding model) | `3072` |
| `spring.ai.vectorstore.pgvector.index-type` | PGVector index type | `NONE` |
| `spring.ai.vectorstore.pgvector.initialize-schema` | Auto-create vector table on startup | `true` |

> **Note:** The `index-type` is set to `NONE` because PostgreSQL HNSW indexes have a maximum limit of 2000 dimensions, while `gemini-embedding-001` produces 3072-dimensional vectors. For production workloads with large datasets, consider reducing dimensions to 768 or 1536 and using HNSW indexing for faster similarity search.

---

## 🐳 Docker Services

| Service      | Image                        | Port      | Description                              |
|--------------|------------------------------|-----------|------------------------------------------|
| `db`         | `pgvector/pgvector:pg16`     | `5432`    | PostgreSQL with pgvector extension       |
| `backend`    | Built from `./Dockerfile`    | `8080`*   | Spring Boot API server                   |
| `frontend`   | Built from `./frontend/`     | `80`      | React app served by Nginx reverse proxy  |

*\*Backend port 8080 is internal to the Docker network and not exposed to the host. All traffic goes through Nginx on port 80.*

---

## 🔄 Common Commands

```bash
# Start all services
docker compose up --build

# Start in detached mode
docker compose up --build -d

# View backend logs
docker compose logs backend -f

# Restart only the backend (after code changes)
docker compose build --no-cache backend && docker compose up -d backend

# Stop all services
docker compose down

# Stop and wipe the database volume (full reset)
docker compose down -v
```

---

## ⚠️ Troubleshooting

### "column cannot have more than 2000 dimensions for hnsw index"

This happens when the embedding model produces vectors with more than 2000 dimensions (e.g., `gemini-embedding-001` → 3072 dims) and PGVector tries to create an HNSW index. The fix is already applied: `index-type: NONE` in `application.yaml`. If you still see it, reset the database:

```bash
docker compose down -v
docker compose up --build
```

### "This model models/gemini-2.5-flash is no longer available"

The `gemini-2.5-flash` model was deprecated. The project uses `gemini-3.5-flash` instead. Ensure your `application.yaml` has:

```yaml
chat:
  model: gemini-3.5-flash
```

### 500 errors on `/api/rag/chat` or `/api/rag/ingest/url`

1. Check the backend logs: `docker compose logs backend -f`
2. Verify your `GEMINI_API_KEY` is valid in the `.env` file
3. Ensure the database is healthy: `docker compose ps`

### Frontend shows "Failed to fetch" or `ERR_CONNECTION_REFUSED`

Make sure all three containers are running:

```bash
docker compose ps
```

The frontend reaches the backend through Docker's internal network via Nginx reverse proxy — it does **not** connect to `localhost:8080` directly.

---

## 📝 How It Works

### Ingestion Pipeline

1. **Scrape** — The user submits a URL. `JsoupDocumentReader` downloads and parses the HTML content.
2. **Chunk** — `TokenTextSplitter` breaks the document into smaller, overlapping chunks optimized for embedding.
3. **Embed** — Each chunk is sent to `gemini-embedding-001`, which returns a 3072-dimensional vector.
4. **Store** — The embedded chunks are persisted in the `vector_store` table via Spring AI's `VectorStore` abstraction.

### Chat Pipeline

1. **Query** — The user sends a question through the chat interface.
2. **Retrieve** — `QuestionAnswerAdvisor` embeds the question and performs a similarity search against PGVector to find relevant document chunks.
3. **Augment** — The retrieved chunks are injected into the prompt as context for the LLM.
4. **Generate** — `gemini-3.5-flash` generates an answer grounded in the retrieved context.

---

## 📄 License

This project is for educational and personal use.
