import Link from 'next/link';
import Image from 'next/image';

import AuthControls from './AuthControls';
import LanguageSwitcher from './LanguageSwitcher';

const defaultLabels = {
  brand: 'Librería Nexus',
  home: 'Inicio',
  catalog: 'Catálogo',
  coworking: 'Coworking',
  about: 'Sobre nosotros',
  myReservations: 'Mis reservas',
  login: 'Iniciar sesión',
  logout: 'Cerrar sesión',
};

export default function Header({
  locale = 'es',
  labels = defaultLabels,
}) {
  const text = {
    ...defaultLabels,
    ...labels,
  };

  const localizedPath = (path = '') => {
    if (!path || path === '/') {
      return `/${locale}`;
    }

    return `/${locale}${path}`;
  };

  return (
    <header className="site-header">
      <div className="container header-content">
        <Link
          href={localizedPath('/')}
          className="logo"
        >
          <Image
            src="/img/book.svg"
            alt={text.brand}
            width={32}
            height={32}
          />

          <span>{text.brand}</span>
        </Link>

        <nav
          className="menu"
          aria-label="Navegación principal"
        >
          <ul className="menu-nav">
            <li className="menu-item">
              <Link
                href={localizedPath('/')}
                className="nav-link"
              >
                {text.home}
              </Link>
            </li>

            <li className="menu-item">
              <Link
                href={localizedPath('/catalogo')}
                className="nav-link"
              >
                {text.catalog}
              </Link>
            </li>

            <li className="menu-item">
              <Link
                href={localizedPath('/coworking')}
                className="nav-link"
              >
                {text.coworking}
              </Link>
            </li>

            <li className="menu-item">
              <Link
                href={localizedPath(
                  '/sobre-nosotros'
                )}
                className="nav-link"
              >
                {text.about}
              </Link>
            </li>

            <li className="menu-item">
              <Link
                href={localizedPath(
                  '/mis-reservas'
                )}
                className="nav-link"
              >
                {text.myReservations}
              </Link>
            </li>

            <LanguageSwitcher
              currentLocale={locale}
            />

            <AuthControls
              loginLabel={text.login}
              logoutLabel={text.logout}
            />
          </ul>
        </nav>
      </div>
    </header>
  );
}