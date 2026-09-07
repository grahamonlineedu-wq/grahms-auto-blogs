const fs = require('fs');

const posts = [
  {
    title: "Lucid Air Sapphire Range Test",
    link: "https://grahmsautoblogs.com/lucid-air",
    description: "Deep dive into 1,200 HP electric performance.",
    pubDate: new Date().toUTCString()
  }
];

const rssXml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>Grahm's Auto-Blogs</title>
  <link>https://grahmsautoblogs.com</link>
  <description>Modern Vehicle Tech & Affiliates</description>
  ${posts.map(post => `
    <item>
      <title>${post.title}</title>
      <link>${post.link}</link>
      <description>${post.description}</description>
      <pubDate>${post.pubDate}</pubDate>
    </item>`).join('')}
</channel>
</rss>`;

fs.writeFileSync('rss.xml', rssXml);
console.log('rss.xml generated!');

