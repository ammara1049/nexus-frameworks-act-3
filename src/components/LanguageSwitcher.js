'use client';

import { usePathname, useRouter } from 'next/navigation';

import {
  localeNames,
  locales,
} from '@/i18n/config';

export default function LanguageSwitcher({
  currentLocale = 'es',
}) {
  const pathname = usePathname();
  const router = useRouter();

  function handleLanguageChange(event) {
    const newLocale = event.target.value;

    const segments = pathname
      .split('/')
      .filter(Boolean);

    if (
      segments.length > 0 &&
      locales.includes(segments[0])
    ) {
      segments[0] = newLocale;
    } else {
      segments.unshift(newLocale);
    }

    const newPathname = `/${segments.join('/')}`;

    router.push(newPathname);
  }

  return (
    <li className="menu-item">
      <label
        htmlFor="language-selector"
        className="sr-only"
      >
        Seleccionar idioma
      </label>

      <select
        id="language-selector"
        className="language-selector"
        value={currentLocale}
        onChange={handleLanguageChange}
        aria-label="Seleccionar idioma"
      >
        {locales.map((locale) => (
          <option key={locale} value={locale}>
            {localeNames[locale]}
          </option>
        ))}
      </select>
    </li>
  );
}