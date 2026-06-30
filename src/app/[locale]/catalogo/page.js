import CatalogClient from '@/app/catalogo/CatalogClient';

import { getPublications } from '@/lib/data/publications';
import { getDictionary } from '@/i18n/dictionaries';

import {
  isValidLocale,
  locales,
} from '@/i18n/config';

export const dynamic = 'force-static';
export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({
    locale,
  }));
}

export default async function CatalogPage({
  params,
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return null;
  }

  const dictionary = await getDictionary(locale);

  const publications = await getPublications({
    locale,
  });

  return (
    <main className="book-page">
      <section className="container__catalog">
        <div className="container">
          <div className="catalog__title">
            <div className="title__titles">
              <h1>
                {dictionary.common.catalog}
              </h1>
            </div>
          </div>

          <CatalogClient
            publications={publications}
            locale={locale}
          />
        </div>
      </section>
    </main>
  );
}