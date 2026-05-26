import express from 'express';
import OpenAI from 'openai';
import 'dotenv/config';
import { loadAndChunkKnowledge, createKnowledgeBase, queryKnowledgeBase } from './ragHelper.js';

const app = express();
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// This global variable will hold our processed files in RAM while the server runs
let localKnowledgeIndex = [];

app.post('/api/support', async (req, res) => {
    const { question } = req.body;

    if (!question) {
        return res.status(400).json({ error: 'Please provide a question.' });
    }

    try {
        // Step A: Find the most relevant paragraph from your markdown files
        const bestMatch = await queryKnowledgeBase(question, localKnowledgeIndex);

        console.log(`\n[RAG Match Found with score ${bestMatch.similarity.toFixed(4)}]:`);
        console.log(bestMatch.text);

        // Step B: Construct the dynamic system prompt injects ONLY that relevant text
        const dynamicSystemPrompt = `
      You are a strict technical support assistant for Apex PC Solutions. 
      Answer the user's question using ONLY the business context provided below. 
      If the context does not explicitly contain the answer, say exactly: "I cannot find specific technical details for that configuration in our catalog. Please consult management."

      BUSINESS CONTEXT:
      ${bestMatch.text}
    `;

        // Step C: Run the grounded prompt through GPT-4o mini
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: dynamicSystemPrompt },
                { role: 'user', content: question },
            ],
            temperature: 0.1, // Keeps responses highly precise and objective
        });

        res.json({ answer: response.choices[0].message.content });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'RAG Pipeline execution error.' });
    }
});

// Debug route to view the live in-memory index
app.get('/api/debug-index', (req, res) => {
    // To keep the response readable, we map over the array and hide the massive embedding numbers
    const readableIndex = localKnowledgeIndex.map(item => ({
        source: item.source,
        text: item.text,
        embeddingSize: item.embedding ? item.embedding.length : 0
    }));

    res.json(readableIndex);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
    console.log(`Server listening on http://localhost:${PORT}`);

    // Build the index once when the server starts up
    try {
        const rawChunks = loadAndChunkKnowledge();
        localKnowledgeIndex = await createKnowledgeBase(rawChunks);
    } catch (err) {
        console.error("Failed to initialize knowledge base:", err);
    }
});