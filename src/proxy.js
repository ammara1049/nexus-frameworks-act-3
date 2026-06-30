import { NextResponse } from 'next/server';

import { auth0 } from '@/lib/auth0';

const SUPPORTED_LOCALES = [
  'es',
  'en',
  'fr',
  'it',
  'de',
];

/*
 * Rutas que siempre requieren autenticación.
 */
const PROTECTED_ROUTES = [
  '/mis-reservas',
];

/*
 * Elimina el idioma inicial de la ruta.
 *
 * Ejemplos:
 * /es/catalogo              -> /catalogo
 * /en/libro/1               -> /libro/1
 * /fr/libro/1/compra        -> /libro/1/compra
 * /de/mis-reservas          -> /mis-reservas
 */
function removeLocaleFromPathname(pathname) {
  const segments = pathname
    .split('/')
    .filter(Boolean);

  if (
    segments.length > 0 &&
    SUPPORTED_LOCALES.includes(segments[0])
  ) {
    segments.shift();
  }

  return `/${segments.join('/')}`;
}

/*
 * Comprueba las rutas protegidas generales.
 */
function isProtectedRoute(pathname) {
  const pathnameWithoutLocale =
    removeLocaleFromPathname(pathname);

  return PROTECTED_ROUTES.some(
    (route) =>
      pathnameWithoutLocale === route ||
      pathnameWithoutLocale.startsWith(
        `${route}/`
      )
  );
}

/*
 * Protege únicamente la página de compra.
 *
 * Coincide con rutas como:
 * /es/libro/1/compra
 * /en/libro/12/compra
 */
function isPurchaseRoute(pathname) {
  const pathnameWithoutLocale =
    removeLocaleFromPathname(pathname);

  return /^\/libro\/[^/]+\/compra\/?$/.test(
    pathnameWithoutLocale
  );
}

export async function proxy(request) {
  /*
   * Auth0 procesa primero la solicitud para gestionar:
   * - login
   * - logout
   * - callback
   * - cookies de sesión
   */
  const authResponse =
    await auth0.middleware(request);

  const { pathname, search } =
    request.nextUrl;

  /*
   * Las rutas internas de Auth0 deben pasar
   * directamente al SDK.
   */
  if (pathname.startsWith('/auth')) {
    return authResponse;
  }

  /*
   * Las APIs verifican la autenticación dentro
   * de cada Route Handler cuando corresponde.
   */
  if (pathname.startsWith('/api')) {
    return authResponse;
  }

  /*
   * Si no es una ruta protegida ni una página
   * de compra, se permite continuar sin sesión.
   */
  if (
    !isProtectedRoute(pathname) &&
    !isPurchaseRoute(pathname)
  ) {
    return authResponse;
  }

  /*
   * Consulta la sesión actual.
   */
  const session =
    await auth0.getSession(request);

  /*
   * Sin sesión, redirige al login y conserva
   * la ruta completa para regresar después.
   */
  if (!session) {
    const loginUrl = new URL(
      '/auth/login',
      request.url
    );

    loginUrl.searchParams.set(
      'returnTo',
      `${pathname}${search}`
    );

    return NextResponse.redirect(loginUrl);
  }

  /*
   * Con sesión válida, permite continuar.
   */
  return authResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|img/).*)',
  ],
};