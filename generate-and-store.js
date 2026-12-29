require('dotenv').config();
const { Pool } = require('pg');
const Groq = require('groq-sdk');
const https = require('https');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

function sendTelegramUpdate(title, slug, summary) {
  return new Promise((resolve) => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHANNEL_ID;

    if (!token || !chatId) {
      console.warn("⚠️ Telegram credentials missing in .env, skipping broadcast.");
      return resolve(false);
    }

    const postUrl = `https://grahms-auto-blogs.vercel.app/post/${slug}`;
    const message = `<b>🚗 New on Grahm's Auto-Blogs!</b>\n\n` +
                    `<b>${title}</b>\n\n` +
                    `${summary}\n\n` +
                    `👉 <a href="${postUrl}">Read Full Article</a>`;

    const payload = JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
      disable_web_page_preview: false
    });

    const options = {
      hostname: 'api.telegram.org',
      port: 443,
      path: `/bot${token}/sendMessage`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.ok) {
            console.log("✅ Update posted to Telegram Channel successfully!");
            resolve(true);
          } else {
            console.error("❌ Telegram API Error:", response.description);
            resolve(false);
          }
        } catch (err) {
          console.error("❌ Telegram Parsing Error:", err.message);
          resolve(false);
        }
      });
    });

    req.on('error', (err) => {
      console.error("❌ Telegram Network Error:", err.message);
      resolve(false);
    });

    req.write(payload);
    req.end();
  });
}

async function createAndPublishAutoBlog(topic) {
  try {
    console.log(`⏳ [1/3] Generating article for: "${topic}" via Groq AI...`);

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are an elite auto journalist writing modular HTML articles for Grahm's Auto-Blogs." },
        { role: "user", content: `Write an affiliate blog post about ${topic}. Include a concise introduction, key features, and a short summary excerpt.` }
      ],
      model: "openai/gpt-oss-20b"
    });

    const generatedContent = completion.choices[0]?.message?.content || "";
    const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    console.log(`⏳ [2/3] Saving article to Neon PostgreSQL database...`);
    const res = await pool.query(
      'INSERT INTO posts (title, slug, content) VALUES ($1, $2, $3) RETURNING *',
      [topic, slug, generatedContent]
    );
    console.log("✅ Saved to DB! Row ID:", res.rows[0].id);

    console.log(`⏳ [3/3] Broadcasting update to Telegram Channel...`);
    const excerpt = generatedContent.replace(/<[^>]*>/g, '').slice(0, 150) + "...";
    await sendTelegramUpdate(topic, slug, excerpt);

    console.log("🎉 Complete pipeline executed successfully!");
  } catch (err) {
    console.error("❌ Pipeline failure:", err.message);
  } finally {
    await pool.end();
  }
}

createAndPublishAutoBlog("2027 Aston Martin Vanquish V12 Review");
