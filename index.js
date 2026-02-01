import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// tambahkan ini untuk mendapatkan __dirname di module ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT;
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

//middleware to serve static files (if needed)
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

// Endpoint for chatbot interaction     
app.post('/api/chat', async (req, res) => {
    const { messages } = req.body;
    try {
        if(!Array.isArray(messages)) throw new Error("Messages should be an array");

        const contents = messages.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.9,
                systemInstruction: 'Jawab dengan singkat dan jelas dan sopan dalam bahasa Indonesia'
            }
        });
        res.status(200).json({ result: response.text });
    }
    catch (error) {
        res.status(500).json({ message: error.message })
    }
});

//