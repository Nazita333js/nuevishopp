export const config = {
  runtime: 'edge',
};

export default function handler(request) {
  const url = new URL(request.url);
  const userAgent = request.headers.get('user-agent')?.toLowerCase() || '';
  const pais = request.headers.get('x-vercel-ip-country') || '';
  const referer = request.headers.get('referer') || '';
  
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
    // ✅ CORRECTO: creamos el Response manualmente
    return new Response(null, {
      status: 302,
      headers: { Location: 'https://www.exito.com/' }
    });
  }
  
  return new Response(null, {
    status: 302,
    headers: { Location: '/index.html' }
  });
}
