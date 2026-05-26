# Local RAG Node Boilerplate

A simple local Retrieval-Augmented Generation (RAG) API built with Node.js, Express, and OpenAI.

This project loads Markdown files, converts them into embeddings, stores them in local memory, and retrieves the most relevant context before generating AI responses.

## Features

- Local RAG pipeline
- Markdown-based knowledge base
- Semantic search using embeddings
- Local in-memory vector storage
- Simple Express API
- Low-token contextual responses

## Project Structure

```text
├── knowledge/
│   ├── compatibility_motherboards.md
│   ├── compatibility_storage.md
│   └── shop_services.md
├── .env
├── package.json
├── ragHelper.js
├── server.js
└── README.md
```

## Prerequisites

- Node.js v18 or higher
- OpenAI API key

Required models:

- `text-embedding-3-small`
- `gpt-4o-mini`

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/local-rag-node-boilerplate.git
cd local-rag-node-boilerplate
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create Environment Variables

Create a `.env` file:

```env
OPENAI_API_KEY=your_openai_api_key
PORT=3000
```

### 4. Start the Server

```bash
node server.js
```

## Example Startup Output

```text
Server listening on http://localhost:3000

Generating embeddings for 3 text chunks...

Knowledge base loaded successfully!
```

## API Reference

### POST `/api/support`

Ask a question using the local RAG pipeline.

### Request Body

```json
{
  "question": "Can I use a Gen4 NVMe SSD on a B365 motherboard?"
}
```

### Example Response

```json
{
  "answer": "Yes, but the SSD will run at PCIe Gen3 speeds because the B365 chipset does not support Gen4 bandwidth."
}
```

## Debug Endpoint

### GET `/api/debug-index`

View the current in-memory vector index.

```bash
curl http://localhost:3000/api/debug-index
```

## How It Works

1. Markdown files are loaded from `/knowledge`
2. Content is split into text chunks
3. OpenAI embeddings are generated
4. Embeddings are stored in local memory
5. User questions are matched using cosine similarity
6. The best matching chunk is sent to the LLM as context

## Customization

### Add More Knowledge

Add more `.md` files to:

```text
/knowledge
```

Restart the server to rebuild the index.

### Modify AI Behavior

Edit the system prompt inside:

```text
server.js
```

## Tech Stack

- Node.js
- Express
- OpenAI API
- Local vector search

## License

This project is licensed under the MIT License.