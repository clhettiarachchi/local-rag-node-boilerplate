import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';
import 'dotenv/config';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const KNOWLEDGE_DIR = './knowledge';

// Simple mathematical function to calculate how similar two vectors are
function cosineSimilarity(vecA, vecB) {
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const normA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const normB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    return dotProduct / (normA * normB);
}

// 1. Read markdown files and split them into paragraph chunks
export function loadAndChunkKnowledge() {
    const chunks = [];
    const files = fs.readdirSync(KNOWLEDGE_DIR);

    files.forEach(file => {
        if (path.extname(file) === '.md') {
            const filePath = path.join(KNOWLEDGE_DIR, file);
            const content = fs.readFileSync(filePath, 'utf-8');

            // Split by double newlines to isolate paragraphs/sections
            const paragraphs = content.split(/\n\s*\n/);

            paragraphs.forEach(para => {
                const cleaned = para.trim();
                if (cleaned.length > 10) { // Ignore empty lines or stray characters
                    chunks.push({ source: file, text: cleaned });
                }
            });
        }
    });
    return chunks;
}

// 2. Convert text chunks into mathematical vector embeddings
export async function createKnowledgeBase(chunks) {
    console.log(`Generating embeddings for ${chunks.length} text chunks...`);

    const embeddedChunks = await Promise.all(chunks.map(async (chunk) => {
        const response = await openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: chunk.text,
        });

        return {
            ...chunk,
            embedding: response.data[0].embedding
        };
    }));

    console.log("Knowledge base successfully loaded into local memory!");
    return embeddedChunks;
}

// 3. Search memory for the most relevant chunk based on a user's question
export async function queryKnowledgeBase(question, embeddedChunks) {
    // Convert user question to a vector
    const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: question,
    });
    const questionVector = response.data[0].embedding;

    // Score every single chunk based on similarity
    const scoredChunks = embeddedChunks.map(chunk => ({
        text: chunk.text,
        similarity: cosineSimilarity(questionVector, chunk.embedding)
    }));

    // Sort by highest score first and return the best match
    scoredChunks.sort((a, b) => b.similarity - a.similarity);
    return scoredChunks[0];
}