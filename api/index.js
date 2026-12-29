module.exports = async function handler(request, response) {
  const url = new URL(request.url);
  const userAgent = request.headers['user-agent']?.toLowerCase() || '';
  const pais = request.headers['x-vercel-ip-country'] || '';
  const referer = request.headers['referer'] || '';
  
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
    'googlebot', 'bingbot', 'yandexbot', 'baiduspider', 'duckduckbot'
  ];
  
  const esBot = listaBots.some(palabra => userAgent.includes(palabra));

  if (tieneParametroAnuncio && vieneDesdeGoogle && pais === 'CO' && !esBot) {
    return response.redirect(302, 'https://www.exito.com/');
  } else {
    return response.redirect(302, '/index.html');
  }
}
