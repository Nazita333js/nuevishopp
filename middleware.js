export const config = {
  matcher: '/'
};

export default async function middleware(request) {
  const { nextUrl, headers } = request;
  
  const userAgent = headers.get('user-agent')?.toLowerCase() || '';
  const pais = headers.get('x-vercel-ip-country') || '';

  // 📢 VIENE DE GOOGLE ADS
  const vieneDeAds = nextUrl.searchParams.has('gclid') || 
                     nextUrl.searchParams.get('utm_source') === 'google';

  // 🤖 LISTA COMPLETA DE BOTS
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

  // ======================================
  // 🎯 LA REGLA PRINCIPAL:
  // SOLO REDIRIGIR SI:
  // ✅ VIENE DE GOOGLE ADS
  // ✅ ES DE COLOMBIA
  // ✅ NO ES NINGÚN BOT
  // ======================================
  if (vieneDeAds && pais === 'CO' && !esBot) {
    return Response.redirect('https://lovable.dev/projects/578ef080-30b1-4ec6-8b87-a7fa122c7476', 302);
  }

  // ======================================
  // ✅ TODO LO DEMÁS SE QUEDA EN EL INDEX:
  //    - Cualquier bot (incluso si trae gclid)
  //    - Personas de otros países (incluso si trae gclid)
  //    - Visitas normales sin anuncios
  // ======================================
  return new Response(null, { status: 200 });
}
