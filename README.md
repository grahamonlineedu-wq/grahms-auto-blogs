# Grahms Automobile Hub 🏎️⚡

**Luxury EVs & Executive Mobility Reviews**  
Automated by Groq AI + Neon Postgres + Vercel Cron

> Daily summaries of Tesla, Lucid Air, Porsche Taycan, and next-gen automotive tech for executives and luxury EV enthusiasts.

### **Live Site**
🔗 https://grahms-auto-blogs.vercel.app  
📡 RSS Feed: https://grahms-auto-blogs.vercel.app/api/rss  
📌 Pinterest: [@GrahmsAuto](https://pinterest.com)

---

### **What This Does**

Grahms Automobile Hub is a self-updating automotive blog focused on luxury electric vehicles. Every day at 8am UTC:

1. **Fetches** latest EV news from MotorTrend, Electrek, Car and Driver
2. **Summarizes** with Groq Llama-3.1-70B in premium executive tone  
3. **Stores** posts in Neon Postgres for SEO + history
4. **Generates** dynamic RSS at `/api/rss` with Rich Pin metadata
5. **Auto-pins** to Pinterest Business via RSS feed integration
6. **Tracks** saves/clicks via Pinterest Analytics for content feedback

No manual posting. No WordPress. Pure automation.

### **Tech Stack**

| Layer | Tech | Purpose |
| --- | --- | --- |
| **Hosting** | Vercel | Serverless functions + CDN + Cron |
| **Database** | Neon Postgres | Store Groq summaries + post history |
| **AI** | Groq SDK + Llama-3.1-70B | 2-sentence luxury EV summaries |
| **RSS** | Custom `/api/rss.js` | Pinterest-compatible Rich Pins |
| **Cron** | Vercel Cron Jobs | Runs `/api/fetch-auto-news` daily 8am UTC |
| **SEO** | Open Graph + Twitter Cards | Rich previews on social + Pinterest |

### **Project Structure**
grahms-auto-blogs/
├── api/
│   ├── fetch-auto-news.js    ← Groq + RSS parser + Neon
│   └── rss.js                ← Dynamic RSS from Postgres
├── public/
│   ├── index.html            ← Auto-only branding + OG tags
│   ├── og-cover-auto-1200x630.jpg
│   └── logo-192x192.png
├── package.json
├── vercel.json               ← Cron + headers
└── .env.local                ← GROQ_API_KEY + DATABASE_URL

### **Setup Locally**
```bash
git clone https://github.com/yourusername/grahms-auto-blogs.git
cd grahms-auto-blogs
npm install
vercel dev
GROQ_API_KEY=gsk_your_key_here
DATABASE_URL=postgres://neon_connection_string
