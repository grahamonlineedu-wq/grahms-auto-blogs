require('dotenv').config();
const { Pool } = require('pg');
const Groq = require('groq-sdk');

// 1. Initialize Neon PostgreSQL Connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// 2. Initialize Groq AI SDK
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Example function to generate auto-blog text and save to Neon DB
async function generateAndSavePost() {
  try {
    // Call Groq API
    const completion = await groq.chat.completions.create({
      messages: [{ role: "user", content: "Write a short blog post intro about Lucid Air EV." }],
      model: "llama-3.3-70b-versatile"
    });

    const blogContent = completion.choices[0]?.message?.content;
    console.log("Generated Content:", blogContent);

    // Save to Neon Postgres
    const queryText = 'INSERT INTO posts(title, content) VALUES($1, $2) RETURNING *';
    const res = await pool.query(queryText, ['Lucid Air Overview', blogContent]);
    console.log("Saved to Neon Database:", res.rows[0]);

  } catch (err) {
    console.error("Error:", err);
  }
}

generateAndSavePost();

