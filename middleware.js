export const config = {
  matcher: '/'
};

export default async function middleware(request) {
  const { nextUrl, headers } = request;
  
  const userAgent = headers.get('user-agent')?.toLowerCase() || '';
  const pais = headers.get('x-vercel-ip-country') || '';

  // 📢 Detectar si viene de Google Ads
  const vieneDeAds = nextUrl.searchParams.has('gclid') || 
                     nextUrl.searchParams.get('utm_source') === 'google';

  // 🤖 Lista completa de bots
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

  // 🎯 Regla: SOLO redirigir si es de Colombia, viene de Ads y NO es bot
  if (vieneDeAds && pais === 'CO' && !esBot) {
    return Response.redirect('https://PON-TU-ENLACE-AQUI.com', 302);
  }

  // ✅ Todo lo demás → continuar normal
  return new Response(null, {
    status: 200,
    headers: { 'x-middleware-next': '1' }
  });
}
