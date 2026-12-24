require('dotenv').config();

const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'https://polite-pegasus-a40764.netlify.app';

app.use(cors({
  origin: FRONTEND_ORIGIN.split(',').map((origin) => origin.trim()),
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => {
  res.json({ status: 'online', assistant: 'JARVIS' });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/chat', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OPENAI_API_KEY is not configured on the server.' });
    }

    const messages = req.body && req.body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Send a non-empty messages array.' });
    }

    const safeMessages = messages
      .filter((message) => message && ['user', 'assistant'].includes(message.role) && typeof message.content === 'string')
      .slice(-20);

    if (safeMessages.length === 0) {
      return res.status(400).json({ error: 'No valid chat messages were provided.' });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-6.3-astra',
      instructions: 'You are JARVIS, a helpful, composed, intelligent personal AI assistant. Speak clearly and concisely. Do not claim to control devices or access information unless a tool actually provides that ability.',
      input: safeMessages.map((message) => ({
        role: message.role,
        content: [{ type: 'input_text', text: message.content }]
      }))
    });

    res.json({ reply: response.output_text || 'I could not generate a response. Please try again.' });
  } catch (error) {
    console.error('JARVIS chat error:', error);
    res.status(500).json({ error: 'JARVIS could not process that request. Check the server logs.' });
  }
});

app.listen(PORT, () => {
  console.log(`JARVIS backend listening on port ${PORT}`);
});
