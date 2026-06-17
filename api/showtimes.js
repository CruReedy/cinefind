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

  const movie = (req.query.movie || '').trim();
  const zip   = (req.query.zip   || '').trim();

  if (!movie || !/^\d{5}$/.test(zip)) {
    return res.status(400).json({ error: 'Missing movie or zip' });
  }

  try {
    const key  = process.env.SERP_KEY;
    const q    = encodeURIComponent(`${movie} showtimes near ${zip}`);
    const url  = `https://serpapi.com/search.json?engine=google&q=${q}&api_key=${key}&hl=en&gl=us`;
    const data = await fetchJSON(url);
    res.json({ showtimes: data?.showtimes || null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
