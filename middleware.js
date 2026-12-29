import { NextResponse } from 'next/server';

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$).*)'],
};

export default function middleware(request) {
  const country = request.headers.get('x-vercel-ip-country');
  
  // Detectar si viene de Google Ads
  const params = request.nextUrl.searchParams;
  const vieneDeGoogleAds = !!(
    params.get('gclid') || 
    params.get('gbraid') || 
    params.get('wbraid')
  );

  // SOLO redirige si está en Colombia Y viene de Google Ads
  if (country === 'CO' && vieneDeGoogleAds) {
    return NextResponse.redirect('https://sitioweb.com.co', 302);
  }

  // En cualquier otro caso: se queda en la página actual
  return NextResponse.next();
}
