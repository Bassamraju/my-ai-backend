const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const API_KEY = (process.env.GEMINI_API_KEY || '').trim();

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'AI Backend is running' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt required hai' });
    }

    if (!API_KEY) {
      return res.status(400).json({ error: 'GEMINI_API_KEY nahi mili' });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Gemini API error aaya'
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Koi jawab nahi mila.';

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: 'Server mein masla aaya', details: err.message });
  }
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Backend chal raha hai: http://localhost:${PORT}`);
  });
}

module.exports = app;