import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'https://polite-pegasus-a40764.netlify.app';

app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json({ limit: '32kb' }));

app.get('/', (_req, res) => res.json({ status: 'online', assistant: 'JARVIS', provider: 'Groq' }));
app.get('/health', (_req, res) => res.json({ status: 'ok', provider: 'Groq', configured: Boolean(GROQ_API_KEY) }));

app.post('/api/chat', async (req, res) => {
  try {
    if (!GROQ_API_KEY) {
      return res.status(503).json({ error: 'The JARVIS server is missing its GROQ_API_KEY environment variable.' });
    }

    const incoming = req.body?.messages;
    if (!Array.isArray(incoming) || incoming.length === 0 || incoming.length > 12) {
      return res.status(400).json({ error: 'Send between 1 and 12 conversation messages.' });
    }

    const safeMessages = incoming.map((message) => {
      const role = message?.role === 'assistant' ? 'assistant' : 'user';
      const content = typeof message?.content === 'string' ? message.content.slice(0, 4000) : '';
      return { role, content };
    }).filter((message) => message.content.trim());

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'The last message must be a user message.' });
    }

    const messages = [
      {
        role: 'system',
        content: 'You are JARVIS, a capable, composed, precise personal AI assistant inspired by a futuristic cinematic assistant. Address the user respectfully, be concise but useful, and never claim to control devices or access information you do not have. Be transparent when uncertain.'
      },
      ...safeMessages
    ];

    const apiResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        max_completion_tokens: 800
      })
    });

    const data = await apiResponse.json().catch(() => ({}));
    if (!apiResponse.ok) {
      const message = data?.error?.message || data?.message || `Groq returned HTTP ${apiResponse.status}.`;
      console.error('Groq API error:', { status: apiResponse.status, message, code: data?.error?.code || data?.error?.type || null });
      return res.status(apiResponse.status).json({ error: `Groq API error (${apiResponse.status}): ${message}` });
    }

    const answer = data?.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) {
      console.error('Groq returned no message content:', JSON.stringify(data).slice(0, 2000));
      return res.status(502).json({ error: 'Groq returned an empty response. Please try again.' });
    }

    return res.json({ reply: answer.trim() });
  } catch (error) {
    console.error('JARVIS server error:', error?.message || error);
    return res.status(500).json({ error: 'JARVIS encountered a server error. Check the Render logs for details.' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`JARVIS Groq backend listening on port ${PORT}`);
});

