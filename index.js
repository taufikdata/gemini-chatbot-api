import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from "@google/genai";
import path from 'path';
import fs from 'fs'; // Kita cek manual apakah filenya ada

const app = express();
const publicPath = path.join(process.cwd(), 'public');

// --- PENGATURAN MANUAL KHUSUS LINUX ---
app.use(cors());
app.use(express.json());

// 1. Log setiap request
app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.url}`);
    next();
});

// 2. RUTE PAKSA UNTUK HALAMAN DEPAN (Home)
app.get('/', (req, res) => {
    const indexPath = path.join(publicPath, 'index.html');
    
    // Cek apakah file benar-benar ada sebelum dikirim
    if (fs.existsSync(indexPath)) {
        console.log(`[SUCCESS] File ditemukan, mengirim: ${indexPath}`);
        res.sendFile(indexPath);
    } else {
        console.error(`[FATAL ERROR] File TIDAK ditemukan di: ${indexPath}`);
        res.status(404).send(`
            <h1>Error: File index.html Hilang!</h1>
            <p>Server mencari di: <code>${indexPath}</code></p>
            <p>Pastikan file ada di folder <strong>public</strong>.</p>
        `);
    }
});

// 3. Tetap aktifkan static folder untuk style.css dan script.js
app.use(express.static(publicPath));

// --- SETUP AI ---
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = "gemini-2.5-flash";

app.post('/api/chat', async (req, res) => {
    try {
        const { conversation } = req.body;
        const lastMessage = conversation[conversation.length - 1].content;
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: `Instruksi: Jawablah pertanyaan ini tanpa menggunakan format Markdown (seperti tanda bintang * atau pagar #). Gunakan HURUF KAPITAL untuk judul atau penekanan. Gunakan tanda strip (-) untuk daftar poin agar tetap rapi.

Pertanyaan User: ${lastMessage}`
        });
        res.json({ result: response.text }); 
    } catch (error) {
        console.error("[AI ERROR]", error);
        res.status(500).json({ result: "Server error." });
    }
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server SIAP di http://localhost:${PORT}`);
    console.log(`Lokasi folder public: ${publicPath}`);
});