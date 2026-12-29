require('dotenv').config();
const express = require('express');
const path = require('path');
const { Pool } = require('pg');
const Groq = require('groq-sdk');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.post('/api/articles/create', async (req, res) => {
  const { topic } = req.body;

  if (!topic) {
    return res.status(400).json({ error: 'Article topic is required.' });
  }

  try {
    console.log(`\n[1/3] Generating content for: "${topic}"...`);

    const groqResponse = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are an expert technical blog writer. Write concise HTML-formatted articles.' },
        { role: 'user', content: `Write a short blog post about: ${topic}` }
      ],
      model: 'groq/compound-mini',
      max_completion_tokens: 1024
    });

    const content = groqResponse.choices[0]?.message?.content || '';
    console.log('[2/3] Generation complete. Storing in Neon DB...');

    const queryText = `
      INSERT INTO articles (title, content, created_at)
      VALUES ($1, $2, NOW())
      RETURNING *;
    `;
    const dbResult = await pool.query(queryText, [topic, content]);
    console.log(`[3/3] Success! Saved Article ID #${dbResult.rows[0].id}`);

    res.status(201).json({
      success: true,
      article: dbResult.rows[0]
    });

  } catch (error) {
    console.error('\n❌ Backend Error:', error.message || error);
    res.status(500).json({ 
      error: error.message || 'Failed to create article.' 
    });
  }
});

app.get('/api/articles', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM articles ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Fetch Error:', err);
    res.status(500).json({ error: 'Failed to fetch articles.' });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

pool.query(`
  CREATE TABLE IF NOT EXISTS articles (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`).then(() => console.log('Database table verified.'))
  .catch(err => console.error('Database connection warning:', err.message));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
