// assets/js/crosspost.js
const axios = require('axios');

async function publishToSocials(article) {
  // Webhook URL from Make.com, n8n, or Zapier
  const WEBHOOK_URL = 'https://hook.eu1.make.com/YOUR_WEBHOOK_ID';

  try {
    const response = await axios.post(WEBHOOK_URL, {
      title: article.title,
      url: `https://grahmsautoblogs.com/posts/${article.slug}`,
      excerpt: article.excerpt,
      image: article.coverImage
    });
    console.log('Social cross-post triggered successfully!');
  } catch (error) {
    console.error('Cross-post failed:', error.message);
  }
}

// Example Trigger Usage
publishToSocials({
  title: 'Lucid Air Sapphire Range Test 2026',
  slug: 'lucid-air-sapphire-test',
  excerpt: 'A deep dive into 1,200 HP and 34" curved glass cockpit architecture.',
  coverImage: 'https://images.unsplash.com/photo-1617788138017-80ad40651399'
});

