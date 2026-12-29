import { sql } from '@vercel/postgres';

export default async function handler(req, res) {
  try {
    const { rows } = await sql`
      SELECT title, url, summary, image_url, created_at
      FROM auto_posts
      ORDER BY created_at DESC
      LIMIT 20;
    `;

    const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:media="http://search.yahoo.com/mrss/"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Grahms Automobile Hub</title>
    <link>https://grahms-auto-blogs.vercel.app</link>
    <atom:link href="https://grahms-auto-blogs.vercel.app/api/rss" rel="self" type="application/rss+xml" />
    <description>Luxury EVs & Executive Mobility: Auto-summarized by Groq AI</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>

    ${rows.map(post => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${post.url}</link>
      <guid isPermaLink="true">${post.url}</guid>
      <pubDate>${new Date(post.created_at).toUTCString()}</pubDate>
      <description><![CDATA[${post.summary}]]></description>
      <content:encoded><![CDATA[<p>${post.summary}</p>]]></content:encoded>
      <media:content url="${post.image_url}" medium="image" width="1200" height="630" />
    </item>
    `).join('')}

  </channel>
</rss>`;

    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate');
    res.status(200).send(rss);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error generating RSS');
  }
}
