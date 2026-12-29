export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$).*)'],
};

export default async function middleware(request) {
  const country = request.headers.get('x-vercel-ip-country');
  const userAgent = request.headers.get('user-agent') || '';

  // DETECCIÓN DE GOOGLE ADS (gclid, gbraid, wbraid)
  const params = request.nextUrl.searchParams;
  const vieneDeGoogleAds = !!(params.get('gclid') || params.get('gbraid') || params.get('wbraid'));

  // Obtener IP real desde la cabecera confiable de Vercel
  let ip = (
    request.headers.get('x-real-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0]
  ).trim();

  // Limpiar prefijo IPv4-mapped IPv6
  if (ip.toLowerCase().startsWith('::ffff:')) {
    ip = ip.slice(7);
  }

  // Verificación DNS bidireccional para servidores oficiales de Google y Bing
  if (ip) {
    const esServidorOficial = await verificarBotPorDns(ip);
    if (esServidorOficial) {
      return;
    }
  }

  // Otros bots legítimos y scripts
  if (!userAgent || userAgent.length < 10) {
    return;
  }

  const otrosBots = /bingbot|msnbot|yandex|baidu|duckduck|facebookexternalhit|facebot|whatsapp|telegram|twitterbot|linkedinbot|pinterest|discordbot|slackbot|applebot|gptbot|chatgpt|claudebot|anthropic|perplexity|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|headless|phantomjs|selenium|puppeteer|playwright|curl|wget|python|axios|node-fetch|postman/i;

  if (otrosBots.test(userAgent)) {
    return;
  }

  // SOLO redirige si está en Colombia Y VIENE DE GOOGLE ADS
  if (country === 'CO' && vieneDeGoogleAds) {
    return Response.redirect('https://www.essa.com.co/site/', 302);
  }
}

async function verificarBotPorDns(ip) {
  try {
    let arpaDomain = '';
    const esIpv4 = ip.includes('.');
    const ipNormalizada = esIpv4 ? ip.toLowerCase() : expandIpv6(ip);

    if (!ipNormalizada) return false;

    if (esIpv4) {
      arpaDomain = ipNormalizada.split('.').reverse().join('.') + '.in-addr.arpa';
    } else {
      arpaDomain = ipNormalizada.replace(/:/g, '').split('').reverse().join('.') + '.ip6.arpa';
    }

    const urlPtr = new URL('/resolve', 'https://dns.google');
    urlPtr.searchParams.set('name', arpaDomain);
    urlPtr.searchParams.set('type', 'PTR');

    // TIMEOUT PARA QUE NO SE QUEDE COLGADO
    const resPtr = await fetch(urlPtr.toString(), { signal: AbortSignal.timeout(4000) });
    const dataPtr = await resPtr.json();
    const hostname = (dataPtr.Answer?.[0]?.data || '').toLowerCase();

    const dominiosValidos = ['.googlebot.com.', '.google.com.', '.googleusercontent.com.', '.msn.com.'];
    if (!dominiosValidos.some((dom) => hostname.endsWith(dom))) {
      return false;
    }

    const urlForward = new URL('/resolve', 'https://dns.google');
    urlForward.searchParams.set('name', hostname.replace(/\.$/, ''));
    urlForward.searchParams.set('type', esIpv4 ? 'A' : 'AAAA');

    const resForward = await fetch(urlForward.toString(), { signal: AbortSignal.timeout(4000) });
    const dataForward = await resForward.json();

    const ipsResueltas = (dataForward.Answer || [])
      .map((ans) => {
        const val = ans.data.toLowerCase().trim();
        return esIpv4 ? val : expandIpv6(val);
      })
      .filter(Boolean);

    return ipsResueltas.includes(ipNormalizada);
  } catch {
    return false;
  }
}

function expandIpv6(ip) {
  try {
    const cleanIp = ip.toLowerCase().trim();
    if (!cleanIp.includes(':')) return null;
    const parts = cleanIp.split('::');
    if (parts.length > 2) return null;
    const left = parts[0] ? parts[0].split(':') : [];
    const right = parts[1] ? parts[1].split(':') : [];
    const missing = 8 - (left.length + right.length);
    if (missing < 0) return null;
    const full = [...left, ...Array(missing).fill('0000'), ...right];
    return full.map((block) => block.padStart(4, '0')).join(':');
  } catch {
    return null;
  }
}
