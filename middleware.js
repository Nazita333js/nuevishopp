export async function middleware(request) {
  const { nextUrl, headers, url } = request;
  const userAgent = headers.get('user-agent') || '';
  const referrer = headers.get('referer') || '';

  // 📢 1️⃣ Si viene de Google Ads → redirigir
  const vieneDeAds = nextUrl.searchParams.has('gclid') || 
                     nextUrl.searchParams.get('utm_source') === 'google';
  
  if (vieneDeAds) {
    return Response.redirect('https://PON-TU-ENLACE-AQUÍ.com', 302);
  }

  // 🤖 2️⃣ Si es un bot → dejar pasar al index.html
  const bots = ['bot', 'crawler', 'spider', 'Headless', 'Scraper', 'curl', 'wget'];
  const esBot = bots.some(palabra => userAgent.toLowerCase().includes(palabra.toLowerCase()));
  
  if (esBot) {
    return; // ✅ Deja pasar, se queda en tu index.html
  }

  // 🔗 3️⃣ Si pegaron el enlace directamente o visita normal → dejar pasar
  // No hay que hacer nada, carga tu index.html normalmente
  return;
}
