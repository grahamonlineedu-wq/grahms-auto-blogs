import { sql } from '@vercel/postgres';
import Groq from 'groq-sdk';
import Parser from 'rss-parser';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const parser = new Parser();

export default async function handler(req, res) {
  try {
    const sources = [
      'https://www.motortrend.com/feed/',
      'https://electrek.co/feed/'
    ];

    let latestArticle = null;

    for (const url of sources) {
      try {
        const feed = await parser.parseURL(url);
        if (feed.items && feed.items.length > 0) {
          const item = feed.items[0];
          if (item.title.toLowerCase().includes('ev') || item.title.toLowerCase().includes('tesla') || item.title.toLowerCase().includes('lucid')) {
            latestArticle = {
              title: item.title,
              url: item.link,
              content: item.contentSnippet || item.content || '',
              source: feed.title,
              image: 'https://grahms-auto-blogs.vercel.app/og-cover-auto-1200x630.jpg'
            };
            break;
          }
        }
      } catch (e) {
        console.error(`Failed ${url}:`, e.message);
      }
    }

    if (!latestArticle) {
      return res.status(200).json({ message: 'No new EV articles found' });
    }

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are Grahms Automobile Hub editor. Summarize auto news for luxury EV executives. Premium tone, technical, 2 sentences max. End with #LuxuryEVs #GrahmsAuto #ExecutiveMobility"
        },
        {
          role: "user",
          content: `Summarize: ${latestArticle.title} - ${latestArticle.content}`
        }
      ],
      model: "llama-3.1-70b-versatile",
      temperature: 0.7,
      max_tokens: 150
    });

    const summary = completion.choices[0]?.message?.content || "";

    await sql`
      CREATE TABLE IF NOT EXISTS auto_posts (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        url TEXT UNIQUE NOT NULL,
        source TEXT,
        summary TEXT,
        image_url TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );

      INSERT INTO auto_posts (title, url, source, summary, image_url)
      VALUES (${latestArticle.title}, ${latestArticle.url}, ${latestArticle.source}, ${summary}, ${latestArticle.image})
      ON CONFLICT (url) DO UPDATE SET
        summary = EXCLUDED.summary,
        created_at = NOW();
    `;

    res.status(200).json({
      success: true,
      post: { ...latestArticle, summary }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
}
