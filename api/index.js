export default async function handler(request) {
  const url = new URL(request.url);
  const userAgent = request.headers.get('user-agent')?.toLowerCase() || '';
  const pais = request.headers.get('x-vercel-ip-country') || '';
  
  // ✅ Mejor detección de anuncios
  const vieneDeAds = url.searchParams.has('gclid') || 
                     url.searchParams.has('gbraid') ||
                     url.searchParams.get('utm_source') === 'google' ||
                     url.searchParams.get('utm_medium') === 'cpc';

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

  // 👇 Si quieres quitar el filtro de país, elimina "&& pais === 'CO'"
  if (vieneDeAds && pais === 'CO' && !esBot) {
    return Response.redirect('https://TU-ENLACE-REAL-AQUI.com', 302);
  } else {
    return new Response(null, {
      status: 302,
      headers: { Location: '/index.html' }
    });
  }
}
