module.exports = async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const userAgent = req.headers['user-agent']?.toLowerCase() || '';
  const pais = req.headers['x-vercel-ip-country'] || '';
  const referer = req.headers['referer'] || '';
  
  const vieneDesdeGoogle = referer && (
    referer.includes('google.com') || 
    referer.includes('googleads') ||
    referer.includes('doubleclick')
  );

  const tieneParametroAnuncio = url.searchParams.has('gclid') || 
                                url.searchParams.has('gbraid') ||
                                url.searchParams.has('wbraid');

  const listaBots = [
    'bot', 'crawler', 'spider',
    'googlebot', 'googlebot-image', 'googlebot-video', 'mediapartners-google',
    'bingbot', 'yandexbot', 'baiduspider', 'duckduckbot',
    'slurp', 'ia_archiver', 'facebookexternalhit', 'twitterbot', 'linkedinbot',
    'pinterest', 'tumblr', 'redditbot',
    'headless', 'phantomjs', 'puppeteer', 'selenium',
    'scraper', 'scraping', 'curl', 'wget', 'python', 'requests', 'axios',
    'preview', 'thumbnail', 'archive', 'checker', 'monitor', 'uptime',
    'semrush', 'ahrefs', 'moz', 'majestic', 'screaming', 'seospider'
  ];
  
  const esBot = listaBots.some(palabra => userAgent.includes(palabra));

  if (tieneParametroAnuncio && vieneDesdeGoogle && pais === 'CO' && !esBot) {
    res.writeHead(302, { Location: 'https://www.exito.com/' });
    res.end();
  } else {
    res.writeHead(302, { Location: '/index.html' });
    res.end();
  }
};
