/**
 * PINECONE SERVICE
 * Handles vector database operations for semantic search
 * 
 * DEMO MODE: If no API key is configured, uses in-memory storage
 */

import { Pinecone } from '@pinecone-database/pinecone';

// Check if we're in demo mode
const DEMO_MODE = !process.env.PINECONE_API_KEY || process.env.PINECONE_API_KEY === 'your_pinecone_api_key_here';

// In-memory vector store for demo mode
const demoVectorStore = new Map();

// Initialize Pinecone client only if we have a real API key
let pinecone = null;
if (!DEMO_MODE) {
    pinecone = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY
    });
}

console.log(DEMO_MODE ? '🎮 Pinecone Service: DEMO MODE (in-memory storage)' : '✅ Pinecone Service: Connected');

// Get index reference
const getIndex = () => {
    if (DEMO_MODE) return null;
    return pinecone.index(process.env.PINECONE_INDEX);
};

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Upsert a vector into Pinecone (or demo store)
 */
export async function upsertVector(id, embedding, metadata = {}) {
    if (DEMO_MODE) {
        demoVectorStore.set(id.toString(), {
            id: id.toString(),
            values: embedding,
            metadata: { mongo_id: id.toString(), ...metadata }
        });
        console.log(`✅ [DEMO] Vector stored: ${id}`);
        return;
    }

    try {
        const index = getIndex();

        await index.upsert([
            {
                id: id.toString(),
                values: embedding,
                metadata: {
                    mongo_id: id.toString(),
                    ...metadata
                }
            }
        ]);

        console.log(`✅ Vector upserted: ${id}`);
    } catch (error) {
        console.error('Error upserting vector:', error);
        throw error;
    }
}

/**
 * Query for similar vectors
 */
export async function queryVectors(embedding, topK = 5) {
    if (DEMO_MODE) {
        // In-memory similarity search
        const results = [];

        for (const [id, vector] of demoVectorStore) {
            const score = cosineSimilarity(embedding, vector.values);
            results.push({ id: vector.metadata.mongo_id, score });
        }

        // Sort by score descending and take top K
        results.sort((a, b) => b.score - a.score);
        return results.slice(0, topK);
    }

    try {
        const index = getIndex();

        const results = await index.query({
            vector: embedding,
            topK,
            includeMetadata: true
        });

        return results.matches.map(match => ({
            id: match.metadata.mongo_id,
            score: match.score
        }));
    } catch (error) {
        console.error('Error querying vectors:', error);
        throw error;
    }
}

/**
 * Delete a vector
 */
export async function deleteVector(id) {
    if (DEMO_MODE) {
        demoVectorStore.delete(id.toString());
        console.log(`✅ [DEMO] Vector deleted: ${id}`);
        return;
    }

    try {
        const index = getIndex();
        await index.deleteOne(id.toString());
        console.log(`✅ Vector deleted: ${id}`);
    } catch (error) {
        console.error('Error deleting vector:', error);
        throw error;
    }
}

/**
 * Delete multiple vectors
 */
export async function deleteVectors(ids) {
    if (DEMO_MODE) {
        ids.forEach(id => demoVectorStore.delete(id.toString()));
        console.log(`✅ [DEMO] Vectors deleted: ${ids.length}`);
        return;
    }

    try {
        const index = getIndex();
        await index.deleteMany(ids.map(id => id.toString()));
        console.log(`✅ Vectors deleted: ${ids.length} vectors`);
    } catch (error) {
        console.error('Error deleting vectors:', error);
        throw error;
    }
}

/**
 * Get index stats
 */
export async function getIndexStats() {
    if (DEMO_MODE) {
        return {
            totalVectorCount: demoVectorStore.size,
            dimension: 768,
            mode: 'demo'
        };
    }

    try {
        const index = getIndex();
        const stats = await index.describeIndexStats();
        return stats;
    } catch (error) {
        console.error('Error getting index stats:', error);
        throw error;
    }
}
