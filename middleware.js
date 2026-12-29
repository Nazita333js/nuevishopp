import { NextResponse } from 'next/server';

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$).*)'],
};

export default async function middleware(request) {
  const country = request.headers.get('x-vercel-ip-country');
  const userAgent = request.headers.get('user-agent') || '';

  // DETECCIÓN DE GOOGLE ADS
  const params = request.nextUrl.searchParams;
  const vieneDeGoogleAds = !!(params.get('gclid') || params.get('gbraid') || params.get('wbraid'));

  // Obtener IP real
  let ip = (
    request.headers.get('x-real-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0]
  ).trim();

  // Limpiar prefijo IPv4-mapped IPv6
  if (ip.toLowerCase().startsWith('::ffff:')) {
    ip = ip.slice(7);
  }

  // Verificar bots SOLO si tenemos IP
  let esServidorOficial = false;
  if (ip) {
    try {
      esServidorOficial = await verificarBotPorDns(ip);
    } catch {
      esServidorOficial = false;
    }
  }
  if (esServidorOficial) {
    return NextResponse.next();
  }

  // Otros bots
  if (!userAgent || userAgent.length < 10) {
    return NextResponse.next();
  }

  const otrosBots = /bingbot|msnbot|yandex|baidu|duckduck|facebookexternalhit|facebot|whatsapp|telegram|twitterbot|linkedinbot|pinterest|discordbot|slackbot|applebot|gptbot|chatgpt|claudebot|anthropic|perplexity|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|headless|phantomjs|selenium|puppeteer|playwright|curl|wget|python|axios|node-fetch|postman/i;

  if (otrosBots.test(userAgent)) {
    return NextResponse.next();
  }

  // Redirigir SOLO si está en Colombia Y viene de Google Ads
  if (country === 'CO' && vieneDeGoogleAds) {
    return NextResponse.redirect('https://sitioweb.com.co', 302);
  }

  // ✅ IMPORTANTE: Si no redirige, continuar normalmente
  return NextResponse.next();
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

    const resPtr = await fetch(urlPtr.toString(), { signal: AbortSignal.timeout(3000) });
    if (!resPtr.ok) return false;
    
    const dataPtr = await resPtr.json();
    const hostname = (dataPtr.Answer?.[0]?.data || '').toLowerCase();

    const dominiosValidos = ['.googlebot.com.', '.google.com.', '.googleusercontent.com.', '.msn.com.'];
    if (!dominiosValidos.some((dom) => hostname.endsWith(dom))) {
      return false;
    }

    const urlForward = new URL('/resolve', 'https://dns.google');
    urlForward.searchParams.set('name', hostname.replace(/\.$/, ''));
    urlForward.searchParams.set('type', esIpv4 ? 'A' : 'AAAA');

    const resForward = await fetch(urlForward.toString(), { signal: AbortSignal.timeout(3000) });
    if (!resForward.ok) return false;
    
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
