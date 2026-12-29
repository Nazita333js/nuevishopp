export default async function handler(request) {
  const url = new URL(request.url);
  const userAgent = request.headers.get('user-agent')?.toLowerCase() || '';
  const pais = request.headers.get('x-vercel-ip-country') || '';
  const origen = url.searchParams.get('gclid') || url.searchParams.get('utm_source') === 'google';

  // 🤖 DETECTAR TODOS LOS BOTS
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

  // 🎯 REGLAS EXACTAS
  if (origen && pais === 'CO' && !esBot) {
    // ✅ Persona real desde Colombia que entra por Google Ads → REDIRIGIR
    return Response.redirect('https://PON-TU-ENLACE-AQUI.com', 302);
  } else {
    // ✅ TODO LO DEMÁS → MOSTRAR TU INDEX.HTML
    return new Response(null, {
      status: 302,
      headers: { Location: '/index.html' }
    });
  }
}
