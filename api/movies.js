const https = require('https');

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error('Bad JSON from upstream')); }
      });
    }).on('error', reject);
  });
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const zip = (req.query.zip || '').trim();
  if (!/^\d{5}$/.test(zip)) {
    return res.status(400).json({ error: 'Invalid zip code' });
  }

  try {
    const key  = process.env.SERP_KEY;
    const url  = `https://serpapi.com/search.json?engine=google&q=movies+near+${zip}&api_key=${key}&hl=en&gl=us`;
    const data = await fetchJSON(url);
    const movies = data?.knowledge_graph?.movies_playing || [];
    res.json({ movies });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
